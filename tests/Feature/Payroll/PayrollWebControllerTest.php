<?php

declare(strict_types=1);

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Domain\Payroll\Models\Payslip;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

uses(RefreshDatabase::class);

beforeEach(function () {
    app()[PermissionRegistrar::class]->forgetCachedPermissions();

    Permission::findOrCreate('payroll.view', 'web');
    Permission::findOrCreate('payroll.run', 'web');
    Permission::findOrCreate('payroll.manage', 'web');
    Permission::findOrCreate('payslip.view_any', 'web');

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
        'employee_number' => 'EMP-001',
        'full_name' => 'Budi Santoso',
        'email_work' => 'budi@peoplehub.local',
        'gender' => Gender::MALE,
        'birth_date' => '1985-05-15',
        'national_id' => '3171011505850001',
        'join_date' => '2020-01-01',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'ptkp_status' => 'TK/0',
    ]);

    $this->salary = EmployeeSalary::create([
        'employee_id' => $this->employee->id,
        'basic_salary' => 8000000,
        'fixed_allowance' => 1000000,
    ]);

    $this->adminUser = User::factory()->create([
        'employee_id' => $this->employee->id,
    ]);
    $payrollRole = Role::findOrCreate('payroll_officer', 'web');
    $payrollRole->syncPermissions(['payroll.view', 'payroll.run', 'payroll.manage', 'payslip.view_any']);
    $this->adminUser->assignRole($payrollRole);

    // Regular employee user without admin permissions
    $this->regularEmp = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->dept->id,
        'position_id' => $this->pos->id,
        'employee_number' => 'EMP-002',
        'full_name' => 'Siti Staff',
        'email_work' => 'siti@peoplehub.local',
        'gender' => Gender::FEMALE,
        'birth_date' => '1992-08-20',
        'national_id' => '3271012008920002',
        'join_date' => '2021-06-01',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'ptkp_status' => 'TK/0',
    ]);

    $this->regularUser = User::factory()->create([
        'employee_id' => $this->regularEmp->id,
    ]);
});

test('admin can access payroll index and view periods', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Gaji Oktober 2026',
        'start_date' => '2026-10-01',
        'end_date' => '2026-10-31',
        'payment_date' => '2026-10-28',
        'status' => PayrollPeriodStatus::APPROVED,
    ]);

    $response = $this->actingAs($this->adminUser)->get(route('payroll.index'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Payroll/Index')
            ->has('periods.data', 1)
            ->where('canManagePayroll', true)
        );
});

test('admin can create new payroll period', function () {
    $response = $this->actingAs($this->adminUser)->post(route('payroll.store'), [
        'company_id' => $this->company->id,
        'name' => 'Penggajian Desember 2026',
        'start_date' => '2026-12-01',
        'end_date' => '2026-12-31',
        'payment_date' => '2026-12-28',
    ]);

    $this->assertDatabaseHas('payroll_periods', [
        'name' => 'Penggajian Desember 2026',
        'status' => 'draft',
    ]);

    $period = PayrollPeriod::where('name', 'Penggajian Desember 2026')->first();
    $response->assertRedirect(route('payroll.show', $period));
});

test('admin can trigger calculation and approval for a period', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Penggajian Baru',
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
        'payment_date' => '2026-11-28',
        'status' => PayrollPeriodStatus::DRAFT,
    ]);

    // 1. Calculate
    $calcResponse = $this->actingAs($this->adminUser)->post(route('payroll.calculate', $period));
    $calcResponse->assertRedirect(route('payroll.show', $period));
    expect($period->fresh()->status)->toBe(PayrollPeriodStatus::CALCULATED);

    // 2. Approve
    $appResponse = $this->actingAs($this->adminUser)->post(route('payroll.approve', $period));
    $appResponse->assertRedirect(route('payroll.show', $period));
    expect($period->fresh()->status)->toBe(PayrollPeriodStatus::APPROVED);
});

test('regular employee can view their published payslip', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Penggajian November 2026',
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
        'payment_date' => '2026-11-28',
        'status' => PayrollPeriodStatus::APPROVED,
    ]);

    $payslip = Payslip::create([
        'payroll_period_id' => $period->id,
        'employee_id' => $this->regularEmp->id,
        'basic_salary' => 6000000,
        'fixed_allowance' => 1000000,
        'gross_income' => 7000000,
        'take_home_pay' => 6600000,
        'status' => PayslipStatus::PUBLISHED,
    ]);

    $response = $this->actingAs($this->regularUser)->get(route('payroll.payslip', $payslip->uuid));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Payroll/Payslip')
            ->where('payslip.employee.full_name', 'Siti Staff')
            ->where('payslip.take_home_pay', 6600000)
        );
});

test('regular employee cannot view draft payslip or another employee payslip', function () {
    $period = PayrollPeriod::create([
        'company_id' => $this->company->id,
        'name' => 'Penggajian November 2026',
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
        'payment_date' => '2026-11-28',
        'status' => PayrollPeriodStatus::CALCULATED,
    ]);

    // Budi's draft payslip
    $budiDraft = Payslip::create([
        'payroll_period_id' => $period->id,
        'employee_id' => $this->employee->id,
        'basic_salary' => 8000000,
        'gross_income' => 9000000,
        'take_home_pay' => 8500000,
        'status' => PayslipStatus::DRAFT,
    ]);

    // Siti tries to view Budi's payslip -> 403 Forbidden
    $response = $this->actingAs($this->regularUser)->get(route('payroll.payslip', $budiDraft->uuid));
    $response->assertForbidden();
});
