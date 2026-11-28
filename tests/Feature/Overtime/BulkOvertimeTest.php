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
use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeProjectStatus;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\BulkOvertimeOrder;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Models\OvertimeProject;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Models\User;
use Carbon\CarbonImmutable;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT PeopleHub Solusi',
        'legal_name' => 'PT PeopleHub Solusi Nusantara',
        'npwp' => '01.234.567.8-222.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'HQ-JKT',
        'name' => 'Head Office Jakarta',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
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
        'code' => 'GR-MID',
        'name' => 'Mid Staff',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'SWE',
        'name' => 'Software Engineer',
        'is_active' => true,
    ]);

    Role::firstOrCreate(['name' => 'super_admin']);
    Role::firstOrCreate(['name' => 'hr_admin']);
    Role::firstOrCreate(['name' => 'employee']);

    $this->managerEmp = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'MGR-2026-001',
        'full_name' => 'Arya Manager',
        'gender' => Gender::MALE,
        'birth_date' => '1988-03-10',
        'national_id' => '3171011003880001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'join_date' => CarbonImmutable::now()->subYears(4),
    ]);

    $this->managerUser = User::factory()->create([
        'employee_id' => $this->managerEmp->id,
        'name' => 'Arya Manager',
        'email' => 'arya.manager@peoplehub.local',
    ]);
    $this->managerUser->assignRole('hr_admin');

    // 2 Staff Karyawan
    $this->emp1 = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-2026-011',
        'full_name' => 'Budi Santoso',
        'gender' => Gender::MALE,
        'birth_date' => '1993-06-15',
        'national_id' => '3171011506930002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'join_date' => CarbonImmutable::now()->subYears(2),
    ]);
    EmployeeSalary::create([
        'employee_id' => $this->emp1->id,
        'basic_salary' => 8000000,
        'fixed_allowance' => 2000000,
    ]);

    $this->emp2 = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-2026-012',
        'full_name' => 'Citra Dewi',
        'gender' => Gender::FEMALE,
        'birth_date' => '1995-09-20',
        'national_id' => '3171012009950003',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'join_date' => CarbonImmutable::now()->subYear(),
    ]);
    EmployeeSalary::create([
        'employee_id' => $this->emp2->id,
        'basic_salary' => 7000000,
        'fixed_allowance' => 1500000,
    ]);
});

it('allows authenticated user to view bulk overtime index', function () {
    $response = $this->actingAs($this->managerUser)->get(route('overtime.bulk.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Overtime/Bulk/Index'));
});

it('allows authenticated user to view bulk overtime create page', function () {
    $response = $this->actingAs($this->managerUser)->get(route('overtime.bulk.create'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Overtime/Bulk/Create'));
});

it('can create a new overtime project with budget hours', function () {
    $payload = [
        'code' => 'PRJ-MIGRATION-2026',
        'name' => 'Database Engine Modernization',
        'description' => 'Migrasi arsitektur database core enterprise',
        'department_id' => $this->department->id,
        'budget_hours' => 100,
        'budget_amount' => 15000000,
        'start_date' => CarbonImmutable::now()->toDateString(),
        'end_date' => CarbonImmutable::now()->addDays(30)->toDateString(),
    ];

    $response = $this->actingAs($this->managerUser)->post(route('overtime.bulk.projects.store'), $payload);
    $response->assertSessionHasNoErrors();

    $project = OvertimeProject::where('code', 'PRJ-MIGRATION-2026')->first();
    expect($project)->not->toBeNull();
    expect((float) $project->budget_hours)->toBe(100.0);
    expect($project->status)->toBe(OvertimeProjectStatus::ACTIVE);
});

it('prevents creating project with duplicate code', function () {
    OvertimeProject::create([
        'company_id' => $this->company->id,
        'code' => 'PRJ-DUPLICATE',
        'name' => 'Existing Project',
        'budget_hours' => 50,
        'start_date' => CarbonImmutable::now()->toDateString(),
        'end_date' => CarbonImmutable::now()->addDays(10)->toDateString(),
    ]);

    $payload = [
        'code' => 'PRJ-DUPLICATE',
        'name' => 'New Duplicate',
        'budget_hours' => 60,
        'start_date' => CarbonImmutable::now()->toDateString(),
        'end_date' => CarbonImmutable::now()->addDays(10)->toDateString(),
    ];

    $response = $this->actingAs($this->managerUser)->post(route('overtime.bulk.projects.store'), $payload);
    $response->assertSessionHasErrors('code');
});

it('allows manager or HR to publish a bulk overtime order and generates individual approved overtimes', function () {
    $payload = [
        'title' => 'Sprint Release Preparation',
        'reason' => 'Persiapan deployment rilis sistem kuartal 4',
        'department_id' => $this->department->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '21:00',
        'is_holiday' => false,
        'compensation_type' => OvertimeCompensationType::PAID->value,
        'employee_ids' => [$this->emp1->id, $this->emp2->id],
        'notes' => 'Makan malam disiapkan di pantry.',
    ];

    $response = $this->actingAs($this->managerUser)->post(route('overtime.bulk.store'), $payload);
    $response->assertSessionHasNoErrors();

    $order = BulkOvertimeOrder::where('title', 'Sprint Release Preparation')->first();
    expect($order)->not->toBeNull();
    expect($order->total_employees)->toBe(2);
    expect((float) $order->total_hours)->toBe(6.0); // 3 jam x 2 karyawan
    expect($order->status)->toBe(BulkOvertimeStatus::PUBLISHED);

    // Verifikasi overtimes individual otomatis dibuat dan berstatus APPROVED
    $emp1Overtime = Overtime::where('employee_id', $this->emp1->id)
        ->where('bulk_overtime_order_id', $order->id)
        ->first();
    expect($emp1Overtime)->not->toBeNull();
    expect($emp1Overtime->status)->toBe(OvertimeStatus::APPROVED);
    expect($emp1Overtime->duration_minutes)->toBe(180);
    expect((float) $emp1Overtime->multiplier_hours)->toBe(5.5); // 1 jam x 1.5 + 2 jam x 2 = 5.5
    expect((float) $emp1Overtime->calculated_amount)->toBeGreaterThan(0);

    $response->assertRedirect(route('overtime.bulk.show', $order->uuid));
});

it('calculates holiday multiplier accurately for bulk overtime orders', function () {
    $payload = [
        'title' => 'Weekend Data Migration',
        'reason' => 'Migrasi data pelanggan pada hari libur',
        'department_id' => $this->department->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '09:00',
        'end_time' => '17:00', // 8 jam libur x 2.0 = 16.0 multiplier
        'is_holiday' => true,
        'compensation_type' => OvertimeCompensationType::PAID->value,
        'employee_ids' => [$this->emp1->id],
    ];

    $response = $this->actingAs($this->managerUser)->post(route('overtime.bulk.store'), $payload);
    $response->assertSessionHasNoErrors();

    $order = BulkOvertimeOrder::where('title', 'Weekend Data Migration')->first();
    $overtime = Overtime::where('bulk_overtime_order_id', $order->id)->first();

    expect((float) $overtime->multiplier_hours)->toBe(16.0);
});

it('tracks used hours and amount on the linked overtime project', function () {
    $project = OvertimeProject::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'code' => 'PRJ-TEST-BUDGET',
        'name' => 'Project Budget Test',
        'budget_hours' => 50,
        'budget_amount' => 10000000,
        'used_hours' => 0,
        'used_amount' => 0,
        'start_date' => CarbonImmutable::now()->toDateString(),
        'end_date' => CarbonImmutable::now()->addDays(30)->toDateString(),
    ]);

    $payload = [
        'title' => 'Project Overtime Task',
        'reason' => 'Tugas lembur terikat proyek khusus',
        'department_id' => $this->department->id,
        'project_id' => $project->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '20:00', // 2 jam x 2 karyawan = 4 jam
        'compensation_type' => OvertimeCompensationType::PAID->value,
        'employee_ids' => [$this->emp1->id, $this->emp2->id],
    ];

    $this->actingAs($this->managerUser)->post(route('overtime.bulk.store'), $payload);

    $project->refresh();
    expect((float) $project->used_hours)->toBe(4.0);
    expect((float) $project->used_amount)->toBeGreaterThan(0);
    expect($project->remaining_hours)->toBe(46.0);
    expect($project->hours_utilization_pct)->toBe(8.0);
});

it('validates that employee_ids are required when creating bulk overtime order', function () {
    $payload = [
        'title' => 'No Employees Task',
        'reason' => 'Test tanpa karyawan',
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '20:00',
        'compensation_type' => OvertimeCompensationType::PAID->value,
        'employee_ids' => [],
    ];

    $response = $this->actingAs($this->managerUser)->post(route('overtime.bulk.store'), $payload);
    $response->assertSessionHasErrors('employee_ids');
});

it('allows viewing bulk overtime order details', function () {
    $order = BulkOvertimeOrder::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'created_by' => $this->managerUser->id,
        'order_number' => '001/SPL-MASSAL/ENG/PH/XI/2026',
        'title' => 'Detail View Test',
        'reason' => 'Testing show page',
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '21:00',
        'duration_minutes' => 180,
        'total_employees' => 1,
        'total_hours' => 3.0,
        'status' => BulkOvertimeStatus::PUBLISHED,
    ]);

    $response = $this->actingAs($this->managerUser)->get(route('overtime.bulk.show', $order->uuid));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Overtime/Bulk/Show'));
});

it('allows viewing bulk overtime order print document', function () {
    $order = BulkOvertimeOrder::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'created_by' => $this->managerUser->id,
        'order_number' => '002/SPL-MASSAL/ENG/PH/XI/2026',
        'title' => 'Print View Test',
        'reason' => 'Testing print page',
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '21:00',
        'duration_minutes' => 180,
        'total_employees' => 1,
        'total_hours' => 3.0,
        'status' => BulkOvertimeStatus::PUBLISHED,
    ]);

    $response = $this->actingAs($this->managerUser)->get(route('overtime.bulk.print', $order->uuid));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Overtime/Bulk/Print'));
});

it('allows cancelling a bulk overtime order and cancels linked individual overtimes', function () {
    $order = BulkOvertimeOrder::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'created_by' => $this->managerUser->id,
        'order_number' => '003/SPL-MASSAL/ENG/PH/XI/2026',
        'title' => 'Cancellation Test',
        'reason' => 'Testing cancel',
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '21:00',
        'duration_minutes' => 180,
        'total_employees' => 1,
        'total_hours' => 3.0,
        'status' => BulkOvertimeStatus::PUBLISHED,
    ]);

    $overtime = Overtime::create([
        'employee_id' => $this->emp1->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '18:00',
        'end_time' => '21:00',
        'duration_minutes' => 180,
        'reason' => 'Testing cancellation',
        'status' => OvertimeStatus::APPROVED,
        'bulk_overtime_order_id' => $order->id,
    ]);

    $response = $this->actingAs($this->managerUser)->post(route('overtime.bulk.cancel', $order->uuid));
    $response->assertSessionHasNoErrors();

    $order->refresh();
    $overtime->refresh();

    expect($order->status)->toBe(BulkOvertimeStatus::CANCELLED);
    expect($overtime->status)->toBe(OvertimeStatus::CANCELLED);
});

it('allows viewing overtime budget analytics dashboard with correct utilization', function () {
    OvertimeProject::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'code' => 'PRJ-ANALYTICS-1',
        'name' => 'Analytics Project 1',
        'budget_hours' => 100,
        'used_hours' => 85, // 85% utilization (near_budget warning)
        'start_date' => CarbonImmutable::now()->toDateString(),
        'end_date' => CarbonImmutable::now()->addDays(30)->toDateString(),
    ]);

    $response = $this->actingAs($this->managerUser)->get(route('overtime.bulk.analytics'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Overtime/Bulk/Analytics')
        ->where('analytics.near_budget_count', 1)
        ->where('analytics.over_budget_count', 0)
    );
});

it('forbids regular employees from managing bulk overtime orders and projects', function () {
    $staffUser = User::factory()->create([
        'employee_id' => $this->emp1->id,
        'email' => 'staff.bulk@peoplehub.local',
    ]);
    $staffUser->assignRole('employee');

    $this->actingAs($staffUser)->get(route('overtime.bulk.index'))->assertForbidden();
    $this->actingAs($staffUser)->get(route('overtime.bulk.create'))->assertForbidden();
    $this->actingAs($staffUser)->post(route('overtime.bulk.store'), [])->assertForbidden();
    $this->actingAs($staffUser)->post(route('overtime.bulk.projects.store'), [])->assertForbidden();
    $this->actingAs($staffUser)->get(route('overtime.bulk.analytics'))->assertForbidden();
});
