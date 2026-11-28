<?php

declare(strict_types=1);

namespace Tests\Feature\Overtime;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Domain\Overtime\Actions\ApproveOvertimeAction;
use App\Domain\Overtime\Actions\RejectOvertimeAction;
use App\Domain\Overtime\Actions\SubmitOvertimeAction;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Overtime Test',
        'legal_name' => 'PT Overtime Test Indonesia',
        'npwp' => '01.234.567.8-444.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-OT',
        'name' => 'SCBD Jakarta',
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

    $this->gradeMgr = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-02',
        'name' => 'Manager',
        'level' => 2,
    ]);

    $this->gradeStaff = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-04',
        'name' => 'Staff',
        'level' => 4,
    ]);

    $this->posMgr = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeMgr->id,
        'code' => 'POS-MGR',
        'name' => 'Tech Manager',
        'is_active' => true,
    ]);

    $this->posStaff = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeStaff->id,
        'code' => 'POS-ENG',
        'name' => 'Software Engineer',
        'is_active' => true,
    ]);

    // Manager
    $this->manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posMgr->id,
        'employee_number' => 'EMP-OT-MGR',
        'full_name' => 'Manager Dimas',
        'gender' => Gender::MALE,
        'birth_date' => '1987-03-10',
        'national_id' => '3171011003870001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2021-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->managerUser = User::factory()->create([
        'employee_id' => $this->manager->id,
    ]);

    // Staff reporting to Manager
    $this->staff = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posStaff->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-OT-STF',
        'full_name' => 'Engineer Bagus',
        'gender' => Gender::MALE,
        'birth_date' => '1995-10-15',
        'national_id' => '3171011510950002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->staffUser = User::factory()->create([
        'employee_id' => $this->staff->id,
    ]);

    $this->submitAction = new SubmitOvertimeAction;
    $this->approveAction = new ApproveOvertimeAction;
    $this->rejectAction = new RejectOvertimeAction;
});

test('submitting overtime calculates duration and multiplier accurately', function () {
    // 3 hours on workday: 18:00 to 21:00 -> duration 180 min, multiplier 5.5 hours
    $date = CarbonImmutable::parse('2026-11-23'); // Monday
    $overtime = $this->submitAction->execute(
        employee: $this->staff,
        date: $date,
        startTime: '18:00',
        endTime: '21:00',
        reason: 'Deploy hotfix v2.1 ke server produksi',
        compensationType: OvertimeCompensationType::PAID,
        isHoliday: false,
        hourlyRate: 50000.0
    );

    expect($overtime->duration_minutes)->toBe(180)
        ->and((float) $overtime->multiplier_hours)->toBe(5.50)
        ->and((float) $overtime->hourly_rate)->toBe(50000.00)
        ->and((float) $overtime->calculated_amount)->toBe(275000.00)
        ->and($overtime->status)->toBe(OvertimeStatus::PENDING);
});

test('submitting overtime with invalid hours throws validation exception', function () {
    $date = CarbonImmutable::parse('2026-11-23');

    // End before start
    expect(fn () => $this->submitAction->execute(
        employee: $this->staff,
        date: $date,
        startTime: '20:00',
        endTime: '18:00',
        reason: 'Invalid time'
    ))->toThrow(ValidationException::class);

    // Duration less than 30 minutes
    expect(fn () => $this->submitAction->execute(
        employee: $this->staff,
        date: $date,
        startTime: '18:00',
        endTime: '18:15',
        reason: 'Too short'
    ))->toThrow(ValidationException::class);
});

test('submitting overlapping overtime on same date throws validation exception', function () {
    $date = CarbonImmutable::parse('2026-11-23');

    $this->submitAction->execute(
        employee: $this->staff,
        date: $date,
        startTime: '18:00',
        endTime: '20:00',
        reason: 'Batch 1'
    );

    // Overlapping 19:00 to 21:00
    expect(fn () => $this->submitAction->execute(
        employee: $this->staff,
        date: $date,
        startTime: '19:00',
        endTime: '21:00',
        reason: 'Batch 2'
    ))->toThrow(ValidationException::class);
});

test('manager can approve and reject subordinate overtime request', function () {
    $date = CarbonImmutable::parse('2026-11-23');

    // 1. Submit
    $overtime = $this->submitAction->execute(
        employee: $this->staff,
        date: $date,
        startTime: '18:00',
        endTime: '20:00',
        reason: 'Maintenance database'
    );

    // 2. Manager approves
    $approved = $this->approveAction->execute($overtime, $this->managerUser);
    expect($approved->status)->toBe(OvertimeStatus::APPROVED)
        ->and($approved->approved_by)->toBe($this->managerUser->id)
        ->and($approved->approved_at)->not->toBeNull();

    // 3. New request to test rejection
    $overtime2 = $this->submitAction->execute(
        employee: $this->staff,
        date: CarbonImmutable::parse('2026-11-24'),
        startTime: '18:00',
        endTime: '20:00',
        reason: 'Lembur opsional'
    );

    $rejected = $this->rejectAction->execute($overtime2, $this->managerUser, 'Belum diperlukan saat ini');
    expect($rejected->status)->toBe(OvertimeStatus::REJECTED)
        ->and($rejected->rejection_reason)->toBe('Belum diperlukan saat ini');
});
