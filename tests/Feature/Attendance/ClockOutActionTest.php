<?php

declare(strict_types=1);

use App\Domain\Attendance\Actions\ClockInAction;
use App\Domain\Attendance\Actions\ClockOutAction;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT PeopleHub Test',
        'legal_name' => 'PT PeopleHub Test Indonesia',
        'npwp' => '01.234.567.8-999.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-HO',
        'name' => 'Kantor Pusat SCBD',
        'latitude' => -6.2255880,
        'longitude' => 106.8081230,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'IT',
        'name' => 'IT',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-01',
        'name' => 'Staff',
        'level' => 4,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'DEV',
        'name' => 'Developer',
        'is_active' => true,
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-OUT-001',
        'full_name' => 'Clockout Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1993-01-01',
        'national_id' => '3171010101930003',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    // Shift: 08:30 - 17:30 (9 hours total, 60m break -> 480 min work)
    $this->shift = Shift::create([
        'company_id' => $this->company->id,
        'code' => 'SH-OUT',
        'name' => 'Shift Normal',
        'start_time' => '08:30:00',
        'end_time' => '17:30:00',
        'is_overnight' => false,
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'early_leave_tolerance_min' => 0,
        'is_active' => true,
    ]);

    $this->clockInAction = new ClockInAction;
    $this->clockOutAction = new ClockOutAction;
});

test('clock out without clock in throws validation exception', function () {
    expect(fn () => $this->clockOutAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockOutTime: CarbonImmutable::parse('2026-11-20 17:30:00')
    ))->toThrow(ValidationException::class);
});

test('clock out calculates work minutes and early leave accurately', function () {
    // Clock in at 08:30
    $this->clockInAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:30:00')
    );

    // Clock out at 17:30 (9 hours = 540 min, minus 60 min break = 480 min work)
    $attendance = $this->clockOutAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockOutTime: CarbonImmutable::parse('2026-11-20 17:30:00')
    );

    expect($attendance->clock_out_at)->not->toBeNull()
        ->and($attendance->work_minutes)->toBe(480)
        ->and($attendance->early_leave_minutes)->toBe(0);
});

test('clock out early calculates early leave minutes', function () {
    // Clock in at 08:30
    $this->clockInAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:30:00')
    );

    // Clock out at 16:30 (1 hour before 17:30 shift end -> 60 min early leave)
    $attendance = $this->clockOutAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockOutTime: CarbonImmutable::parse('2026-11-20 16:30:00')
    );

    expect($attendance->early_leave_minutes)->toBe(60);
});

test('duplicate clock out throws validation exception', function () {
    $this->clockInAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:30:00')
    );

    $this->clockOutAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockOutTime: CarbonImmutable::parse('2026-11-20 17:30:00')
    );

    // Second clock out
    expect(fn () => $this->clockOutAction->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockOutTime: CarbonImmutable::parse('2026-11-20 17:35:00')
    ))->toThrow(ValidationException::class);
});
