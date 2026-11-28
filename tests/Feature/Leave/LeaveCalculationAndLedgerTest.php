<?php

declare(strict_types=1);

namespace Tests\Feature\Leave;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Actions\AllocateAnnualLeaveAction;
use App\Domain\Leave\Actions\SubmitLeaveRequestAction;
use App\Domain\Leave\Enums\LeaveLedgerType;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Leave Test',
        'legal_name' => 'PT Leave Test Indonesia',
        'npwp' => '01.234.567.8-111.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-01',
        'name' => 'Head Office',
        'latitude' => -6.2255880,
        'longitude' => 106.8081230,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'TECH',
        'name' => 'Technology',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-03',
        'name' => 'Senior',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'POS-SE',
        'name' => 'Senior Engineer',
        'is_active' => true,
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-LV-001',
        'full_name' => 'Leave Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1992-05-10',
        'national_id' => '3171011005920002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->user = User::factory()->create([
        'employee_id' => $this->employee->id,
    ]);

    $this->annualType = LeaveType::create([
        'company_id' => $this->company->id,
        'code' => 'ANNUAL',
        'name' => 'Cuti Tahunan',
        'days_allowed' => 12,
        'is_paid' => true,
        'requires_attachment' => false,
        'deducts_annual_balance' => true,
        'is_active' => true,
    ]);

    $this->sickType = LeaveType::create([
        'company_id' => $this->company->id,
        'code' => 'SICK',
        'name' => 'Izin Sakit',
        'days_allowed' => 14,
        'is_paid' => true,
        'requires_attachment' => true,
        'deducts_annual_balance' => false,
        'is_active' => true,
    ]);

    $this->allocateAction = new AllocateAnnualLeaveAction;
    $this->submitAction = new SubmitLeaveRequestAction;
});

test('allocating annual leave creates balance and records credit in ledger', function () {
    $balance = $this->allocateAction->execute(
        employee: $this->employee,
        year: 2026,
        days: 12.0
    );

    expect((float) $balance->allocated_days)->toBe(12.0)
        ->and((float) $balance->used_days)->toBe(0.0)
        ->and((float) $balance->remaining_days)->toBe(12.0);

    $this->assertDatabaseHas('leave_ledgers', [
        'employee_id' => $this->employee->id,
        'leave_type_id' => $this->annualType->id,
        'type' => LeaveLedgerType::CREDIT->value,
        'days' => 12.0,
    ]);
});

test('submitting leave excludes weekend days accurately', function () {
    // 2026-11-20 is Friday, 2026-11-23 is Monday. Friday + Monday = 2 working days (Sat & Sun excluded).
    $startDate = CarbonImmutable::parse('2026-11-20');
    $endDate = CarbonImmutable::parse('2026-11-23');

    $days = $this->submitAction->calculateDays($startDate, $endDate, $this->annualType);
    expect($days)->toBe(2);
});

test('submitting annual leave without sufficient balance throws validation exception', function () {
    // Only 2 days allocated
    $this->allocateAction->execute($this->employee, 2026, 2.0);

    // Requesting 5 days: Monday to Friday
    $startDate = CarbonImmutable::parse('2026-12-07');
    $endDate = CarbonImmutable::parse('2026-12-11');

    expect(fn () => $this->submitAction->execute(
        employee: $this->employee,
        leaveType: $this->annualType,
        startDate: $startDate,
        endDate: $endDate,
        reason: 'Liburan akhir tahun'
    ))->toThrow(ValidationException::class);
});

test('submitting sick leave without attachment throws validation exception', function () {
    $startDate = CarbonImmutable::parse('2026-11-23');
    $endDate = CarbonImmutable::parse('2026-11-24');

    expect(fn () => $this->submitAction->execute(
        employee: $this->employee,
        leaveType: $this->sickType,
        startDate: $startDate,
        endDate: $endDate,
        reason: 'Demam tinggi',
        attachmentPath: null
    ))->toThrow(ValidationException::class);
});

test('submitting overlapping leave throws validation exception', function () {
    $this->allocateAction->execute($this->employee, 2026, 12.0);

    $startDate = CarbonImmutable::parse('2026-12-07');
    $endDate = CarbonImmutable::parse('2026-12-09');

    // First request: Dec 7 to Dec 9
    $this->submitAction->execute(
        employee: $this->employee,
        leaveType: $this->annualType,
        startDate: $startDate,
        endDate: $endDate,
        reason: 'Cuti tahap 1'
    );

    // Second request overlaps: Dec 8 to Dec 10
    expect(fn () => $this->submitAction->execute(
        employee: $this->employee,
        leaveType: $this->annualType,
        startDate: CarbonImmutable::parse('2026-12-08'),
        endDate: CarbonImmutable::parse('2026-12-10'),
        reason: 'Cuti bertabrakan'
    ))->toThrow(ValidationException::class);
});
