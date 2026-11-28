<?php

declare(strict_types=1);

use App\Domain\Attendance\Actions\ClockInAction;
use App\Domain\Attendance\Enums\AttendanceStatus;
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
        'employee_number' => 'EMP-LATE-001',
        'full_name' => 'Late Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1993-01-01',
        'national_id' => '3171010101930002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    // Shift: 08:30 with 15 mins late tolerance (limit: 08:45:00)
    $this->shift = Shift::create([
        'company_id' => $this->company->id,
        'code' => 'SH-0830',
        'name' => 'Shift 08:30',
        'start_time' => '08:30:00',
        'end_time' => '17:30:00',
        'is_overnight' => false,
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'is_active' => true,
    ]);

    $this->action = new ClockInAction;
});

test('clock in before shift start is marked as present with 0 late minutes', function () {
    $attendance = $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:20:00')
    );

    expect($attendance->status)->toBe(AttendanceStatus::PRESENT)
        ->and($attendance->late_minutes)->toBe(0);
});

test('clock in during tolerance window is marked as present with 0 late minutes', function () {
    // 08:40 is after 08:30 but within 15 min tolerance (up to 08:45)
    $attendance = $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:40:00')
    );

    expect($attendance->status)->toBe(AttendanceStatus::PRESENT)
        ->and($attendance->late_minutes)->toBe(0);
});

test('clock in after tolerance window is marked as late with correct late minutes', function () {
    // 09:05 is after 08:45 tolerance limit -> late by 35 minutes from 08:30
    $attendance = $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        clockInTime: CarbonImmutable::parse('2026-11-20 09:05:00')
    );

    expect($attendance->status)->toBe(AttendanceStatus::LATE)
        ->and($attendance->late_minutes)->toBe(35);
});
