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
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    // Setup roles
    Role::firstOrCreate(['name' => 'super_admin']);
    Role::firstOrCreate(['name' => 'hr_admin']);
    Role::firstOrCreate(['name' => 'employee']);

    $this->company = Company::create([
        'name' => 'PT Web Test',
        'legal_name' => 'PT Web Test Mandiri',
        'npwp' => '01.234.567.8-123.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-W',
        'name' => 'Jakarta Web',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'IT-W',
        'name' => 'Information Technology',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-W',
        'name' => 'Staff',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'DEV-W',
        'name' => 'Software Developer',
        'is_active' => true,
    ]);

    $this->adminUser = User::create([
        'name' => 'Admin HR',
        'email' => 'admin.web@example.com',
        'password' => 'secret123',
    ]);
    $this->adminUser->assignRole('hr_admin');

    $this->regularUser = User::create([
        'name' => 'Regular Employee',
        'email' => 'regular.web@example.com',
        'password' => 'secret123',
    ]);
    $this->regularUser->assignRole('employee');

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-WEB-001',
        'full_name' => 'Web Tester',
        'gender' => Gender::MALE,
        'birth_date' => '1992-05-20',
        'national_id' => '3171012005920009',
        'tax_id' => '01.999.888.7-001.000',
        'bank_name' => 'BCA',
        'bank_account_no' => '1122334455',
        'bank_account_name' => 'Web Tester',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
});

test('employees index requires authentication and renders inertia page', function () {
    $this->get(route('employees.index'))
        ->assertRedirect(route('login'));

    $response = $this->actingAs($this->adminUser)->get(route('employees.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Employees/Index')
        ->has('employees.data', 1)
        ->has('branches')
        ->has('departments')
    );
});

test('employees create renders inertia page with master datasets', function () {
    $response = $this->actingAs($this->adminUser)->get(route('employees.create'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Employees/Create')
        ->has('companies')
        ->has('branches')
        ->has('departments')
        ->has('positions')
    );
});

test('employees store creates new employee and logs activity', function () {
    $payload = [
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-NEW-777',
        'full_name' => 'New Guy',
        'gender' => 'male',
        'birth_date' => '1995-12-12',
        'national_id' => '3271011212950007',
        'ptkp_status' => 'TK/0',
        'employment_status' => 'permanent',
        'join_date' => '2023-01-15',
        'status' => 'active',
        'families' => [
            [
                'name' => 'Wife Name',
                'relationship' => 'spouse',
                'is_dependent' => true,
                'is_emergency_contact' => true,
                'phone' => '+628111999888',
            ],
        ],
    ];

    $response = $this->actingAs($this->adminUser)->post(route('employees.store'), $payload);

    $created = Employee::where('employee_number', 'EMP-NEW-777')->first();
    expect($created)->not->toBeNull()
        ->and($created->full_name)->toBe('New Guy')
        ->and($created->families->count())->toBe(1);

    $response->assertRedirect(route('employees.show', $created));

    // Verify activity log was recorded
    $log = Activity::where('log_name', 'employee')->latest('id')->first();
    expect($log)->not->toBeNull()
        ->and($log->causer_id)->toBe($this->adminUser->id);
});

test('employees show renders details with masked national id and hides plaintext pii', function () {
    $response = $this->actingAs($this->adminUser)->get(route('employees.show', $this->employee));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Employees/Show')
        ->has('employee.id')
        ->where('employee.masked_national_id', '3171********0009')
        ->where('employee.has_tax_id', true)
        ->missing('employee.national_id')
        ->missing('employee.tax_id')
        ->missing('employee.bank_account_no')
        ->where('canRevealPii', true)
    );
});

test('regular employee is forbidden 403 from directory management and viewing other employees', function () {
    $this->actingAs($this->regularUser)->get(route('employees.index'))->assertForbidden();
    $this->actingAs($this->regularUser)->get(route('employees.create'))->assertForbidden();
    $this->actingAs($this->regularUser)->post(route('employees.store'), [])->assertForbidden();
    $this->actingAs($this->regularUser)->get(route('employees.show', $this->employee))->assertForbidden();
    $this->actingAs($this->regularUser)->get(route('employees.edit', $this->employee))->assertForbidden();
    $this->actingAs($this->regularUser)->put(route('employees.update', $this->employee), [])->assertForbidden();
    $this->actingAs($this->regularUser)->delete(route('employees.destroy', $this->employee))->assertForbidden();
});

test('reveal pii endpoint returns decrypted data for hr admin and records audit log', function () {
    $response = $this->actingAs($this->adminUser)->post(route('employees.reveal-pii', $this->employee));
    $response->assertOk();
    $response->assertJson([
        'national_id' => '3171012005920009',
        'tax_id' => '01.999.888.7-001.000',
        'bank_account_no' => '1122334455',
    ]);

    // Verify UU PDP audit trail
    $auditLog = Activity::where('log_name', 'employee_pii')->latest('id')->first();
    expect($auditLog)->not->toBeNull()
        ->and($auditLog->causer_id)->toBe($this->adminUser->id);
});

test('reveal pii endpoint is forbidden 403 for unauthorized regular employee', function () {
    $response = $this->actingAs($this->regularUser)->post(route('employees.reveal-pii', $this->employee));
    $response->assertForbidden();
});

test('employees update updates attributes and redirects', function () {
    $payload = [
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => $this->employee->employee_number,
        'full_name' => 'Web Tester Updated',
        'gender' => 'male',
        'birth_date' => '1992-05-20',
        'ptkp_status' => 'K/1',
        'employment_status' => 'permanent',
        'join_date' => '2022-01-01',
        'status' => 'active',
    ];

    $response = $this->actingAs($this->adminUser)->put(route('employees.update', $this->employee), $payload);
    $response->assertRedirect(route('employees.show', $this->employee));

    $this->employee->refresh();
    expect($this->employee->full_name)->toBe('Web Tester Updated')
        ->and($this->employee->ptkp_status)->toBe('K/1');
});

test('employees destroy soft deletes the employee', function () {
    $response = $this->actingAs($this->adminUser)->delete(route('employees.destroy', $this->employee));
    $response->assertRedirect(route('employees.index'));

    expect(Employee::find($this->employee->id))->toBeNull()
        ->and(Employee::withTrashed()->find($this->employee->id))->not->toBeNull();
});
