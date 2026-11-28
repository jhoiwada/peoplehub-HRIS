<?php

declare(strict_types=1);

use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Domain\Payroll\Models\Payslip;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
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
        'name' => 'Developer',
        'code' => 'DEV',
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->dept->id,
        'position_id' => $this->pos->id,
        'employee_number' => 'EMP-DASH-01',
        'full_name' => 'Aditya Pratama',
        'email_work' => 'aditya@peoplehub.local',
        'gender' => Gender::MALE,
        'birth_date' => '1992-04-10',
        'national_id' => '3171011004920001',
        'join_date' => '2021-01-01',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'ptkp_status' => 'TK/0',
    ]);

    $this->user = User::factory()->create([
        'employee_id' => $this->employee->id,
    ]);

    $leaveType = LeaveType::create([
        'company_id' => $this->company->id,
        'code' => 'ANNUAL',
        'name' => 'Cuti Tahunan',
        'days_allowed' => 12,
        'is_paid' => true,
        'requires_attachment' => false,
        'deducts_annual_balance' => true,
        'is_active' => true,
    ]);

    // Give leave balance
    LeaveBalance::create([
        'employee_id' => $this->employee->id,
        'leave_type_id' => $leaveType->id,
        'year' => (int) now()->year,
        'allocated_days' => 12,
        'used_days' => 2,
        'remaining_days' => 10,
    ]);
});

test('unauthenticated user is redirected to login', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('regular employee can view dashboard with ESS metrics and personal data', function () {
    // Record today's attendance
    Attendance::create([
        'employee_id' => $this->employee->id,
        'date' => today(),
        'clock_in_at' => now()->setTime(8, 5, 0),
        'clock_in_lat' => -6.2088,
        'clock_in_lng' => 106.8456,
        'status' => AttendanceStatus::PRESENT,
    ]);

    // Create a published payslip
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Gaji Oktober 2026',
        'start_date' => '2026-10-01',
        'end_date' => '2026-10-31',
        'payment_date' => '2026-10-28',
        'status' => PayrollPeriodStatus::APPROVED,
    ]);

    $payslip = Payslip::create([
        'payroll_period_id' => $period->id,
        'employee_id' => $this->employee->id,
        'basic_salary' => 8000000,
        'gross_income' => 9000000,
        'take_home_pay' => 8500000,
        'status' => PayslipStatus::PUBLISHED,
    ]);

    $response = $this->actingAs($this->user)->get(route('dashboard'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->where('canViewManagement', false)
            ->where('userRole', 'Karyawan')
            ->where('ess.employee_name', 'Aditya Pratama')
            ->where('ess.attendance_today.has_clocked_in', true)
            ->where('ess.leave_balance.remaining', 10)
            ->where('ess.latest_payslip.take_home_pay', 8500000)
        );
});

test('manager and HR admin can view command center management analytics and approval inbox', function () {
    $superRole = Role::findOrCreate('super_admin', 'web');
    $this->user->assignRole($superRole);

    $response = $this->actingAs($this->user)->get(route('dashboard'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->where('canViewManagement', true)
            ->where('userRole', 'Super Admin')
            ->has('management.total_employees')
            ->has('management.today_stats')
        );
});
