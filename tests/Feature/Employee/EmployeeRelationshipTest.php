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
        'code' => 'BR-01',
        'name' => 'Jakarta Branch',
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
        'code' => 'GR-01',
        'name' => 'Manager',
        'level' => 1,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'MGR',
        'name' => 'Engineering Manager',
        'is_active' => true,
    ]);
});

test('employee belongs to company, branch, department, and position', function () {
    $employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-REL-001',
        'full_name' => 'Relation Test User',
        'gender' => Gender::MALE,
        'birth_date' => '1990-01-01',
        'national_id' => '3171010101900001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    expect($employee->company->name)->toBe('PT PeopleHub Test')
        ->and($employee->branch->code)->toBe('BR-01')
        ->and($employee->department->code)->toBe('ENG')
        ->and($employee->position->code)->toBe('MGR')
        ->and($this->company->employees->count())->toBe(1);
});

test('employee has manager and subordinates reporting line', function () {
    $manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-MGR-001',
        'full_name' => 'Manager Bob',
        'gender' => Gender::MALE,
        'birth_date' => '1985-05-10',
        'national_id' => '3171011005850001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2021-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $subordinate = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'manager_id' => $manager->id,
        'employee_number' => 'EMP-SUB-001',
        'full_name' => 'Subordinate Alice',
        'gender' => Gender::FEMALE,
        'birth_date' => '1994-08-15',
        'national_id' => '3171011508940002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-06-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    expect($subordinate->manager->id)->toBe($manager->id)
        ->and($manager->subordinates->count())->toBe(1)
        ->and($manager->subordinates->first()->full_name)->toBe('Subordinate Alice');
});

test('employee links to user account bi-directionally', function () {
    $employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-USR-001',
        'full_name' => 'User Employee',
        'gender' => Gender::MALE,
        'birth_date' => '1991-03-25',
        'national_id' => '3171012503910003',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $user = User::create([
        'employee_id' => $employee->id,
        'name' => 'User Employee',
        'email' => 'user.employee@example.com',
        'password' => 'secret123',
    ]);

    expect($user->employee->id)->toBe($employee->id)
        ->and($employee->user->id)->toBe($user->id);
});

test('employee supports soft delete and restore', function () {
    $employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-DEL-001',
        'full_name' => 'To Be Deleted',
        'gender' => Gender::MALE,
        'birth_date' => '1992-04-12',
        'national_id' => '3171011204920004',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $id = $employee->id;
    $employee->delete();

    expect(Employee::find($id))->toBeNull()
        ->and(Employee::withTrashed()->find($id))->not->toBeNull();
});
