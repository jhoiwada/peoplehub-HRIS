<?php

declare(strict_types=1);

namespace Tests\Feature\Leave;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Actions\AllocateAnnualLeaveAction;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Web Leave',
        'legal_name' => 'PT Web Leave Indonesia',
        'npwp' => '01.234.567.8-333.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-HO',
        'name' => 'SCBD Head Office',
        'latitude' => -6.2255880,
        'longitude' => 106.8081230,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'ENG',
        'name' => 'Engineering',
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
        'code' => 'POS-DEV',
        'name' => 'Lead Engineer',
        'is_active' => true,
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-WEB-LV',
        'full_name' => 'Web Leave Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1990-01-01',
        'national_id' => '3171010101900005',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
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

    $allocateAction = new AllocateAnnualLeaveAction;
    $allocateAction->execute($this->employee, CarbonImmutable::now()->year, 12.0);
});

test('leave index requires authentication', function () {
    $this->get(route('leave.index'))
        ->assertRedirect(route('login'));
});

test('leave index renders inertia component with balances and personal requests', function () {
    $this->actingAs($this->user)
        ->get(route('leave.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Leave/Index')
            ->has('balances')
            ->has('personalRequests')
            ->has('pendingApprovals')
            ->where('employee.full_name', 'Web Leave Tester')
        );
});

test('leave create renders inertia form with active leave types', function () {
    $this->actingAs($this->user)
        ->get(route('leave.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Leave/Create')
            ->has('leaveTypes')
            ->has('annualBalance')
        );
});

test('leave store submits new leave request and redirects', function () {
    $start = CarbonImmutable::now()->next(CarbonImmutable::MONDAY);
    $startDate = $start->toDateString();
    $endDate = $start->addDays(1)->toDateString();

    $response = $this->actingAs($this->user)
        ->post(route('leave.store'), [
            'leave_type_id' => $this->annualType->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'reason' => 'Keperluan keluarga penting di luar kota',
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('leave.index'));

    $this->assertDatabaseHas('leave_requests', [
        'employee_id' => $this->employee->id,
        'total_days' => 2,
        'status' => 'pending',
    ]);
});

test('leave show renders details and approval timeline', function () {
    $request = LeaveRequest::create([
        'employee_id' => $this->employee->id,
        'leave_type_id' => $this->annualType->id,
        'start_date' => CarbonImmutable::now()->next(CarbonImmutable::MONDAY)->toDateString(),
        'end_date' => CarbonImmutable::now()->next(CarbonImmutable::WEDNESDAY)->toDateString(),
        'total_days' => 3,
        'reason' => 'Urusan keluarga',
        'status' => 'pending',
    ]);

    $this->actingAs($this->user)
        ->get(route('leave.show', $request->uuid))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Leave/Show')
            ->has('leaveRequest')
            ->where('leaveRequest.total_days', 3)
            ->where('leaveRequest.status', 'pending')
        );
});

test('hr admin can approve leave request via web endpoint', function () {
    Permission::findOrCreate('leave.approve', 'web');
    $hrUser = User::factory()->create();
    $hrUser->givePermissionTo('leave.approve');

    $request = LeaveRequest::create([
        'employee_id' => $this->employee->id,
        'leave_type_id' => $this->annualType->id,
        'start_date' => CarbonImmutable::now()->next(CarbonImmutable::MONDAY)->toDateString(),
        'end_date' => CarbonImmutable::now()->next(CarbonImmutable::TUESDAY)->toDateString(),
        'total_days' => 2,
        'reason' => 'Cuti tahunan',
        'status' => 'pending',
    ]);

    $response = $this->actingAs($hrUser)
        ->post(route('leave.approve', $request->uuid), [
            'comments' => 'Disetujui HR',
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    expect($request->fresh()->status->value)->toBe('approved');
});

test('hr admin can reject leave request with reason via web endpoint', function () {
    Permission::findOrCreate('leave.approve', 'web');
    $hrUser = User::factory()->create();
    $hrUser->givePermissionTo('leave.approve');

    $request = LeaveRequest::create([
        'employee_id' => $this->employee->id,
        'leave_type_id' => $this->annualType->id,
        'start_date' => CarbonImmutable::now()->next(CarbonImmutable::MONDAY)->toDateString(),
        'end_date' => CarbonImmutable::now()->next(CarbonImmutable::TUESDAY)->toDateString(),
        'total_days' => 2,
        'reason' => 'Cuti liburan',
        'status' => 'pending',
    ]);

    $response = $this->actingAs($hrUser)
        ->post(route('leave.reject', $request->uuid), [
            'reason' => 'Kebutuhan tim sedang krusial minggu ini',
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    expect($request->fresh()->status->value)->toBe('rejected')
        ->and($request->fresh()->rejection_reason)->toBe('Kebutuhan tim sedang krusial minggu ini');
});
