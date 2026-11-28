<?php

declare(strict_types=1);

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
use Spatie\Permission\Models\Role;

beforeEach(function () {
    Role::firstOrCreate(['name' => 'super_admin']);
    Role::firstOrCreate(['name' => 'hr_admin']);
    Role::firstOrCreate(['name' => 'employee']);

    $this->company = Company::create([
        'name' => 'PT Org Test',
        'legal_name' => 'PT Org Test Tbk',
        'npwp' => '01.111.222.3-444.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'HO-01',
        'name' => 'Kantor Pusat',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
        'geofence_radius_m' => 150,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->dept = Department::create([
        'company_id' => $this->company->id,
        'code' => 'TECH',
        'name' => 'Engineering',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'G4',
        'name' => 'Senior',
        'level' => 4,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->dept->id,
        'grade_id' => $this->grade->id,
        'code' => 'ENG-1',
        'name' => 'Engineer',
        'is_active' => true,
    ]);

    $this->hrUser = User::factory()->create();
    $this->hrUser->assignRole('hr_admin');

    $this->employeeUser = User::factory()->create();
    $this->employeeUser->assignRole('employee');

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->dept->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-ORG-01',
        'full_name' => 'Bima Sakti',
        'email_work' => $this->employeeUser->email,
        'phone' => '08123456789',
        'gender' => Gender::MALE,
        'birth_date' => '1995-05-15',
        'national_id' => '3171011505950011',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2024-01-10',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->employeeUser->update(['employee_id' => $this->employee->id]);
});

test('authenticated employee can view organization chart without PII exposure', function () {
    $response = $this->actingAs($this->employeeUser)->get(route('organization.chart'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Organization/Chart')
            ->has('employees', 1)
            ->where('employees.0.full_name', 'Bima Sakti')
            ->missing('employees.0.national_id')
            ->missing('employees.0.tax_id')
            ->missing('employees.0.bank_account_no')
        );
});

test('regular employee is forbidden 403 from organization master management', function () {
    $this->actingAs($this->employeeUser)
        ->get(route('organization.master.index'))
        ->assertForbidden();

    $this->actingAs($this->employeeUser)
        ->post(route('organization.master.branches.store'), [
            'code' => 'SBY-1',
            'name' => 'Surabaya',
            'geofence_radius_m' => 100,
            'timezone' => 'Asia/Jakarta',
        ])
        ->assertForbidden();
});

test('hr admin can create update and safely delete branches departments and positions', function () {
    $this->actingAs($this->hrUser)
        ->get(route('organization.master.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Organization/Master'));

    // Create empty branch & update & delete
    $this->actingAs($this->hrUser)
        ->post(route('organization.master.branches.store'), [
            'code' => 'BDG-01',
            'name' => 'Bandung Hub',
            'latitude' => -6.9175,
            'longitude' => 107.6191,
            'geofence_radius_m' => 200,
            'timezone' => 'Asia/Jakarta',
        ])
        ->assertSessionHasNoErrors();

    $bdg = Branch::where('code', 'BDG-01')->firstOrFail();

    $this->actingAs($this->hrUser)
        ->patch(route('organization.master.branches.update', $bdg->uuid), [
            'code' => 'BDG-01',
            'name' => 'Bandung Main Hub',
            'latitude' => -6.9175,
            'longitude' => 107.6191,
            'geofence_radius_m' => 250,
            'timezone' => 'Asia/Jakarta',
        ])
        ->assertSessionHasNoErrors();

    expect($bdg->fresh()->name)->toBe('Bandung Main Hub');

    // Cannot delete HO-01 because it holds active employee
    $this->actingAs($this->hrUser)
        ->delete(route('organization.master.branches.destroy', $this->branch->uuid))
        ->assertSessionHasErrors('delete');

    // Can delete empty BDG-01
    $this->actingAs($this->hrUser)
        ->delete(route('organization.master.branches.destroy', $bdg->uuid))
        ->assertSessionHasNoErrors();

    expect(Branch::where('code', 'BDG-01')->exists())->toBeFalse();

    // Prevent department cycle
    $sub = Department::create([
        'company_id' => $this->company->id,
        'parent_id' => $this->dept->id,
        'code' => 'TECH-FE',
        'name' => 'Frontend',
        'is_active' => true,
    ]);

    $this->actingAs($this->hrUser)
        ->patch(route('organization.master.departments.update', $this->dept->uuid), [
            'code' => 'TECH',
            'name' => 'Engineering',
            'parent_id' => $sub->id,
        ])
        ->assertSessionHasErrors('parent_id');
});
