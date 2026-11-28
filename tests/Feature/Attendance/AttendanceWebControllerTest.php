<?php

declare(strict_types=1);

namespace Tests\Feature\Attendance;

use App\Domain\Attendance\Models\Attendance;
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
use App\Models\User;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;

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
        'employee_number' => 'EMP-WEB-001',
        'full_name' => 'Web Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1995-01-01',
        'national_id' => '3171010101950001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->user = User::factory()->create([
        'employee_id' => $this->employee->id,
    ]);

    $this->shift = Shift::create([
        'company_id' => $this->company->id,
        'code' => 'SH-WEB',
        'name' => 'Shift Reguler',
        'start_time' => '08:30:00',
        'end_time' => '17:30:00',
        'is_overnight' => false,
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'early_leave_tolerance_min' => 0,
        'is_active' => true,
    ]);
});

test('attendance index requires authentication', function () {
    $this->get(route('attendance.index'))
        ->assertRedirect(route('login'));
});

test('attendance index renders inertia page with employee and shift datasets', function () {
    $this->actingAs($this->user)
        ->get(route('attendance.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Attendance/Index')
            ->has('employee')
            ->has('shift')
            ->has('monthlyStats')
            ->has('recentAttendances')
            ->where('employee.full_name', 'Web Tester')
        );
});

test('clock in succeeds when employee is within branch geofence radius', function () {
    $response = $this->actingAs($this->user)
        ->post(route('attendance.clock-in'), [
            'latitude' => -6.2255880,
            'longitude' => 106.8081230,
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $this->assertDatabaseHas('attendances', [
        'employee_id' => $this->employee->id,
    ]);

    $attendance = Attendance::where('employee_id', $this->employee->id)->first();
    expect($attendance)->not->toBeNull()
        ->and($attendance->clock_in_at)->not->toBeNull()
        ->and($attendance->clock_in_distance_m)->toBeLessThanOrEqual(100);
});

test('clock in fails when employee is outside branch geofence radius', function () {
    // Monas coordinate: 6+ km away
    $response = $this->actingAs($this->user)
        ->post(route('attendance.clock-in'), [
            'latitude' => -6.1753924,
            'longitude' => 106.8271528,
        ]);

    $response->assertSessionHasErrors(['location']);
});

test('clock out succeeds and updates work duration', function () {
    // Create attendance clock in
    Attendance::create([
        'employee_id' => $this->employee->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'shift_id' => $this->shift->id,
        'clock_in_at' => CarbonImmutable::now()->subHours(8),
        'clock_in_lat' => -6.2255880,
        'clock_in_lng' => 106.8081230,
        'status' => 'present',
    ]);

    $response = $this->actingAs($this->user)
        ->post(route('attendance.clock-out'), [
            'latitude' => -6.2255880,
            'longitude' => 106.8081230,
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $attendance = Attendance::where('employee_id', $this->employee->id)->first();
    expect($attendance->clock_out_at)->not->toBeNull()
        ->and($attendance->work_minutes)->toBeGreaterThan(0);
});
