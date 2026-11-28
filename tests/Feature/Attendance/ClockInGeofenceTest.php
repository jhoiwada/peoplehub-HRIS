<?php

declare(strict_types=1);

use App\Domain\Attendance\Actions\ClockInAction;
use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\WorkSchedule;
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

    // Head Office in SCBD Jakarta with 100m geofence radius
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
        'code' => 'OPS',
        'name' => 'Operations',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-01',
        'name' => 'Officer',
        'level' => 4,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'POS-OP',
        'name' => 'Operations Officer',
        'is_active' => true,
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-ATT-001',
        'full_name' => 'John Presensi',
        'gender' => Gender::MALE,
        'birth_date' => '1993-01-01',
        'national_id' => '3171010101930001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->shift = Shift::create([
        'company_id' => $this->company->id,
        'code' => 'SH-TEST',
        'name' => 'Regular Shift',
        'start_time' => '08:30:00',
        'end_time' => '17:30:00',
        'is_overnight' => false,
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'is_active' => true,
    ]);

    $this->action = new ClockInAction;
});

test('clock in succeeds when inside geofence radius', function () {
    // Exact location inside office (at branch coordinates)
    $attendance = $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        null,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:25:00')
    );

    expect($attendance->id)->toBeGreaterThan(0)
        ->and($attendance->status)->toBe(AttendanceStatus::PRESENT)
        ->and($attendance->clock_in_distance_m)->toBe(0)
        ->and($attendance->clock_in_at)->not->toBeNull();
});

test('clock in throws validation exception when outside geofence radius', function () {
    // Coordinate far away (Monas Jakarta: ~5.9 km away)
    $monasLat = -6.1753924;
    $monasLng = 106.8271528;

    expect(fn () => $this->action->execute(
        $this->employee,
        $monasLat,
        $monasLng,
        null,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:25:00')
    ))->toThrow(ValidationException::class);
});

test('duplicate clock in on same day throws validation exception', function () {
    $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        null,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:25:00')
    );

    // Second clock in attempt
    expect(fn () => $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        null,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:28:00')
    ))->toThrow(ValidationException::class);
});

test('clock in on scheduled off day throws validation exception', function () {
    WorkSchedule::create([
        'employee_id' => $this->employee->id,
        'date' => '2026-11-20',
        'is_off' => true,
    ]);

    expect(fn () => $this->action->execute(
        $this->employee,
        (float) $this->branch->latitude,
        (float) $this->branch->longitude,
        null,
        clockInTime: CarbonImmutable::parse('2026-11-20 08:25:00')
    ))->toThrow(ValidationException::class);
});
