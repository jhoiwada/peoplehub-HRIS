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
use App\Domain\Reimbursement\Actions\SubmitReimbursementRequestAction;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

    $this->financeUser = User::factory()->create();
    $hrRole = Role::findOrCreate('hr_admin', 'web');
    $this->financeUser->assignRole($hrRole);

    $this->medType = ReimbursementType::create([
        'company_id' => $this->company->id,
        'code' => 'MED',
        'name' => 'Klaim Rawat Jalan & Medis',
        'max_amount_per_claim' => 1000000,
        'requires_receipt' => true,
        'is_active' => true,
    ]);
});

test('reimbursement index requires authentication', function () {
    $response = $this->get(route('reimbursement.index'));
    $response->assertRedirect(route('login'));
});

test('reimbursement index renders inertia component with claims and stats', function () {
    $response = $this->actingAs($this->staffUser)->get(route('reimbursement.index'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Reimbursement/Index')
            ->has('myClaims')
            ->has('stats')
        );
});

test('employee can submit new reimbursement claim via web endpoint', function () {
    $receipt = UploadedFile::fake()->image('nota.png');

    $response = $this->actingAs($this->staffUser)->post(route('reimbursement.store'), [
        'reimbursement_type_id' => $this->medType->id,
        'claim_date' => now()->format('Y-m-d'),
        'amount' => 200000,
        'description' => 'Beli kacamata minus baru',
        'receipt' => $receipt,
    ]);

    $this->assertDatabaseHas('reimbursement_requests', [
        'employee_id' => $this->staff->id,
        'amount' => 200000,
        'status' => 'pending',
    ]);

    $claim = $this->staff->reimbursementRequests()->first();
    $response->assertRedirect(route('reimbursement.show', $claim->uuid));
});

test('manager can approve employee claim via web endpoint', function () {
    $receipt = UploadedFile::fake()->image('nota.png');
    $claim = app(SubmitReimbursementRequestAction::class)->execute(
        $this->staff,
        $this->medType->id,
        now()->format('Y-m-d'),
        150000,
        'Klaim obat',
        $receipt
    );

    $response = $this->actingAs($this->managerUser)->post(route('reimbursement.approve', $claim->uuid));

    $response->assertRedirect(route('reimbursement.show', $claim->uuid));
    expect($claim->fresh()->status)->toBe(ReimbursementStatus::APPROVED_BY_MANAGER);
});

test('finance can reject claim with reason via web endpoint', function () {
    $receipt = UploadedFile::fake()->image('nota.png');
    $claim = app(SubmitReimbursementRequestAction::class)->execute(
        $this->staff,
        $this->medType->id,
        now()->format('Y-m-d'),
        150000,
        'Klaim obat',
        $receipt
    );

    $response = $this->actingAs($this->financeUser)->post(route('reimbursement.reject', $claim->uuid), [
        'rejection_reason' => 'Nota tidak terbaca / blur',
    ]);

    $response->assertRedirect(route('reimbursement.show', $claim->uuid));
    expect($claim->fresh()->status)->toBe(ReimbursementStatus::REJECTED)
        ->and($claim->fresh()->rejection_reason)->toBe('Nota tidak terbaca / blur');
});
