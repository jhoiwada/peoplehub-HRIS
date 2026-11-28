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
use App\Domain\Overtime\Models\Overtime;
use App\Models\User;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Overtime Web Test',
        'legal_name' => 'PT Overtime Web Test Indonesia',
        'npwp' => '01.234.567.8-555.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-WEB-OT',
        'name' => 'SCBD Office',
        'latitude' => -6.2255880,
        'longitude' => 106.8081230,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'IT',
        'name' => 'Information Technology',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-03',
        'name' => 'Staff',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'POS-DEV',
        'name' => 'Developer',
        'is_active' => true,
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-WEB-OT',
        'full_name' => 'Overtime Web Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1992-06-20',
        'national_id' => '3171012006920005',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->user = User::factory()->create([
        'employee_id' => $this->employee->id,
    ]);
});

test('overtime index requires authentication', function () {
    $this->get(route('overtime.index'))
        ->assertRedirect(route('login'));
});

test('overtime index renders inertia component with personal overtimes and monthly stats', function () {
    $this->actingAs($this->user)
        ->get(route('overtime.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Overtime/Index')
            ->has('personalOvertimes')
            ->has('monthlyStats')
            ->has('pendingApprovals')
            ->where('employee.full_name', 'Overtime Web Tester')
        );
});

test('overtime create renders inertia form', function () {
    $this->actingAs($this->user)
        ->get(route('overtime.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Overtime/Create')
        );
});

test('overtime store submits new SPL and redirects', function () {
    $response = $this->actingAs($this->user)
        ->post(route('overtime.store'), [
            'date' => CarbonImmutable::now()->toDateString(),
            'start_time' => '18:00',
            'end_time' => '21:00',
            'reason' => 'Penyelesaian fitur absensi geofencing',
            'compensation_type' => 'paid',
            'is_holiday' => false,
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('overtime.index'));

    $this->assertDatabaseHas('overtimes', [
        'employee_id' => $this->employee->id,
        'duration_minutes' => 180,
        'status' => 'pending',
    ]);
});

test('overtime show renders details', function () {
    $overtime = Overtime::create([
        'employee_id' => $this->employee->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '20:00',
        'duration_minutes' => 120,
        'multiplier_hours' => 3.5,
        'hourly_rate' => 50000,
        'calculated_amount' => 175000,
        'compensation_type' => 'paid',
        'reason' => 'Bugfixing sprint',
        'status' => 'pending',
    ]);

    $this->actingAs($this->user)
        ->get(route('overtime.show', $overtime->uuid))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Overtime/Show')
            ->has('overtime')
            ->where('overtime.duration_minutes', 120)
            ->where('overtime.status', 'pending')
        );
});

test('hr admin can approve overtime request via web endpoint', function () {
    Permission::findOrCreate('attendance.manage', 'web');
    $hrUser = User::factory()->create();
    $hrUser->givePermissionTo('attendance.manage');

    $overtime = Overtime::create([
        'employee_id' => $this->employee->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '20:00',
        'duration_minutes' => 120,
        'multiplier_hours' => 3.5,
        'reason' => 'Sprint finalization',
        'status' => 'pending',
    ]);

    $response = $this->actingAs($hrUser)
        ->post(route('overtime.approve', $overtime->uuid));

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    expect($overtime->fresh()->status->value)->toBe('approved');
});

test('hr admin can reject overtime request with reason via web endpoint', function () {
    Permission::findOrCreate('attendance.manage', 'web');
    $hrUser = User::factory()->create();
    $hrUser->givePermissionTo('attendance.manage');

    $overtime = Overtime::create([
        'employee_id' => $this->employee->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '20:00',
        'duration_minutes' => 120,
        'multiplier_hours' => 3.5,
        'reason' => 'Testing overtime',
        'status' => 'pending',
    ]);

    $response = $this->actingAs($hrUser)
        ->post(route('overtime.reject', $overtime->uuid), [
            'reason' => 'Tidak disetujui anggaran lembur',
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    expect($overtime->fresh()->status->value)->toBe('rejected')
        ->and($overtime->fresh()->rejection_reason)->toBe('Tidak disetujui anggaran lembur');
});
