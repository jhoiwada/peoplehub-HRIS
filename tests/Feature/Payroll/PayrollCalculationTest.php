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
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Payroll\Actions\ApprovePayrollPeriodAction;
use App\Domain\Payroll\Actions\CalculatePayrollPeriodAction;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\PermissionRegistrar;

uses(RefreshDatabase::class);

beforeEach(function () {
    app()[PermissionRegistrar::class]->forgetCachedPermissions();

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

    $this->pos = Position::create([
        'company_id' => $this->company->id,
        'name' => 'Senior Developer',
        'code' => 'SDEV',
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->dept->id,
        'position_id' => $this->pos->id,
        'employee_number' => 'EMP-TEST-01',
        'full_name' => 'Rian Kurniawan',
        'email_work' => 'rian@peoplehub.local',
        'gender' => Gender::MALE,
        'birth_date' => '1990-01-01',
        'national_id' => '3171010101900001',
        'join_date' => '2022-01-01',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'ptkp_status' => 'TK/0',
    ]);

    $this->salary = EmployeeSalary::create([
        'employee_id' => $this->employee->id,
        'basic_salary' => 10000000,
        'fixed_allowance' => 2000000,
        'transport_allowance' => 500000,
        'meal_allowance' => 500000,
        'bpjs_health_active' => true,
        'bpjs_tk_active' => true,
    ]);

    $this->user = User::factory()->create([
        'employee_id' => $this->employee->id,
    ]);
});

test('calculate payroll period action computes gross, BPJS, PPh 21 TER and Take Home Pay', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Penggajian November 2026',
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
        'payment_date' => '2026-11-28',
        'status' => PayrollPeriodStatus::DRAFT,
    ]);

    // Overtime of Rp 500,000 paid
    Overtime::create([
        'uuid' => (string) Str::uuid(),
        'employee_id' => $this->employee->id,
        'date' => '2026-11-10',
        'start_time' => '17:00:00',
        'end_time' => '19:00:00',
        'duration_minutes' => 120,
        'hourly_rate' => 69364.16,
        'calculated_amount' => 500000,
        'compensation_type' => OvertimeCompensationType::PAID,
        'status' => OvertimeStatus::APPROVED,
        'reason' => 'Sprint finalization',
    ]);

    $action = app(CalculatePayrollPeriodAction::class);
    $calculated = $action->execute($period, $this->user);

    expect($calculated->status)->toBe(PayrollPeriodStatus::CALCULATED)
        ->and($calculated->payslips)->toHaveCount(1);

    $payslip = $calculated->payslips->first();

    // Gross: Basic 10jt + Fixed 2jt + Variable 1jt + Overtime 500k = 13,500,000
    expect((float) $payslip->gross_income)->toBe(13500000.0)
        ->and((float) $payslip->basic_salary)->toBe(10000000.0)
        ->and((float) $payslip->overtime_amount)->toBe(500000.0);

    // TER Category for TK/0 is A. For 13,500,000, TER A rate is 5%
    expect($payslip->ter_category)->toBe('A')
        ->and((float) $payslip->ter_rate)->toBe(5.0)
        ->and((float) $payslip->pph21_amount)->toBe(675000.0); // 5% of 13.5M

    // BPJS Employee: Health (1% of 12M capped = 120,000) + JHT (2% of 12M = 240,000) + JP (1% of 10,042,300 capped = 100,423) = 460,423
    expect((float) $payslip->bpjs_health_employee)->toBe(120000.0)
        ->and((float) $payslip->bpjs_jht_employee)->toBe(240000.0)
        ->and((float) $payslip->bpjs_jp_employee)->toBe(100423.0);

    // Take Home Pay: 13,500,000 - (675,000 + 460,423) = 12,364,577
    expect((float) $payslip->take_home_pay)->toBe(12364577.0);

    // Check period aggregates
    expect((float) $calculated->total_gross)->toBe(13500000.0)
        ->and((float) $calculated->total_tax)->toBe(675000.0)
        ->and((float) $calculated->total_take_home_pay)->toBe(12364577.0);
});

test('approving a period locks it and publishes all payslips', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Penggajian November 2026',
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
        'payment_date' => '2026-11-28',
        'status' => PayrollPeriodStatus::DRAFT,
    ]);

    app(CalculatePayrollPeriodAction::class)->execute($period, $this->user);

    $approveAction = app(ApprovePayrollPeriodAction::class);
    $approvedPeriod = $approveAction->execute($period, $this->user);

    expect($approvedPeriod->status)->toBe(PayrollPeriodStatus::APPROVED)
        ->and($approvedPeriod->approved_by)->toBe($this->user->id)
        ->and($approvedPeriod->approved_at)->not->toBeNull()
        ->and($approvedPeriod->isLocked())->toBeTrue();

    expect($approvedPeriod->payslips->first()->status)->toBe(PayslipStatus::PUBLISHED);
});

test('locked payroll period cannot be recalculated', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Penggajian Terkunci',
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
        'payment_date' => '2026-11-28',
        'status' => PayrollPeriodStatus::APPROVED,
    ]);

    expect(fn () => app(CalculatePayrollPeriodAction::class)->execute($period, $this->user))
        ->toThrow(ValidationException::class);
});
