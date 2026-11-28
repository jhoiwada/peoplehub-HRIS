<?php

declare(strict_types=1);

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Reimbursement\Actions\ApproveReimbursementAction;
use App\Domain\Reimbursement\Actions\MarkReimbursementPaidAction;
use App\Domain\Reimbursement\Actions\RejectReimbursementAction;
use App\Domain\Reimbursement\Actions\SubmitReimbursementRequestAction;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

uses(RefreshDatabase::class);

beforeEach(function () {
    app()[PermissionRegistrar::class]->forgetCachedPermissions();
    Storage::fake('public');

    $this->company = Company::create([
        'name' => 'PT PeopleHub Solusi',
        'legal_name' => 'PT PeopleHub Solusi Nusantara',
        'tax_id' => '01.234.567.8-000.000',
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'name' => 'Head Office',
        'code' => 'HQ',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
        'radius_meters' => 100,
    ]);

    $this->dept = Department::create([
        'company_id' => $this->company->id,
        'name' => 'Engineering',
        'code' => 'ENG',
    ]);

    $this->posMgr = Position::create([
        'company_id' => $this->company->id,
        'name' => 'Engineering Manager',
        'code' => 'EMGR',
    ]);

    $this->posStaff = Position::create([
        'company_id' => $this->company->id,
        'name' => 'Software Engineer',
        'code' => 'SWE',
    ]);

    // Manager
    $this->manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->dept->id,
        'position_id' => $this->posMgr->id,
        'employee_number' => 'EMP-MGR-01',
        'full_name' => 'Dimas Manager',
        'gender' => Gender::MALE,
        'birth_date' => '1986-02-15',
        'national_id' => '3171011502860001',
        'join_date' => '2020-01-01',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->managerUser = User::factory()->create(['employee_id' => $this->manager->id]);

    // Staff reporting to Manager
    $this->staff = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->dept->id,
        'position_id' => $this->posStaff->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-STF-01',
        'full_name' => 'Bambang Staff',
        'gender' => Gender::MALE,
        'birth_date' => '1995-07-20',
        'national_id' => '3171012007950002',
        'join_date' => '2022-01-01',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->staffUser = User::factory()->create(['employee_id' => $this->staff->id]);

    // Finance / HR Admin
    $this->financeUser = User::factory()->create();
    $hrRole = Role::findOrCreate('hr_admin', 'web');
    $this->financeUser->assignRole($hrRole);

    // Master Type
    $this->medType = ReimbursementType::create([
        'company_id' => $this->company->id,
        'code' => 'MED',
        'name' => 'Klaim Rawat Jalan & Medis',
        'max_amount_per_claim' => 1000000,
        'requires_receipt' => true,
        'is_active' => true,
    ]);
});

test('submitting reimbursement request creates record and uploads receipt', function () {
    $receipt = UploadedFile::fake()->image('nota_apotek.jpg');

    $action = app(SubmitReimbursementRequestAction::class);
    $claim = $action->execute(
        $this->staff,
        $this->medType->id,
        now()->format('Y-m-d'),
        350000,
        'Pembelian resep vitamin dan antibiotik',
        $receipt
    );

    expect($claim->status)->toBe(ReimbursementStatus::PENDING)
        ->and((float) $claim->amount)->toBe(350000.0)
        ->and($claim->receipt_original_name)->toBe('nota_apotek.jpg');

    Storage::disk('public')->assertExists($claim->receipt_path);
});

test('submitting claim above max limit throws validation exception', function () {
    $receipt = UploadedFile::fake()->image('nota.jpg');

    $action = app(SubmitReimbursementRequestAction::class);

    // Limit is 1,000,000. Trying 1,500,000
    expect(fn () => $action->execute(
        $this->staff,
        $this->medType->id,
        now()->format('Y-m-d'),
        1500000,
        'Klaim kacamata melebihi plafon',
        $receipt
    ))->toThrow(ValidationException::class);
});

test('multi-tier approval workflow operates from manager to finance to paid', function () {
    $receipt = UploadedFile::fake()->image('nota.jpg');
    $claim = app(SubmitReimbursementRequestAction::class)->execute(
        $this->staff,
        $this->medType->id,
        now()->format('Y-m-d'),
        250000,
        'Medical claim',
        $receipt
    );

    // 1. Manager Approves
    $approveAction = app(ApproveReimbursementAction::class);
    $afterManager = $approveAction->execute($claim, $this->managerUser);

    expect($afterManager->status)->toBe(ReimbursementStatus::APPROVED_BY_MANAGER)
        ->and($afterManager->approved_by_manager_id)->toBe($this->managerUser->id);

    // 2. Finance/HR Approves Final
    $afterFinance = $approveAction->execute($afterManager, $this->financeUser);

    expect($afterFinance->status)->toBe(ReimbursementStatus::APPROVED)
        ->and($afterFinance->approved_by_finance_id)->toBe($this->financeUser->id);

    // 3. Mark as Paid / Disbursed
    $paidClaim = app(MarkReimbursementPaidAction::class)->execute($afterFinance, $this->financeUser);

    expect($paidClaim->status)->toBe(ReimbursementStatus::PAID)
        ->and($paidClaim->paid_at)->not->toBeNull();
});

test('rejecting reimbursement request records reason', function () {
    $receipt = UploadedFile::fake()->image('nota.jpg');
    $claim = app(SubmitReimbursementRequestAction::class)->execute(
        $this->staff,
        $this->medType->id,
        now()->format('Y-m-d'),
        100000,
        'Transport claim',
        $receipt
    );

    $rejected = app(RejectReimbursementAction::class)->execute($claim, $this->managerUser, 'Struk tidak mencantumkan stempel basah');

    expect($rejected->status)->toBe(ReimbursementStatus::REJECTED)
        ->and($rejected->rejection_reason)->toBe('Struk tidak mencantumkan stempel basah');
});
