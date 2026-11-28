<?php

declare(strict_types=1);

use App\Domain\Employee\Enums\DocumentType;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\FamilyRelationship;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Enums\HistoryType;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\EmployeeDocument;
use App\Domain\Employee\Models\EmployeeFamily;
use App\Domain\Employee\Models\EmployeeHistory;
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
        'code' => 'HRD',
        'name' => 'Human Resources',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-01',
        'name' => 'Staff',
        'level' => 1,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'STF',
        'name' => 'HR Staff',
        'is_active' => true,
    ]);

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-FAM-001',
        'full_name' => 'Family Test Employee',
        'gender' => Gender::MALE,
        'birth_date' => '1987-11-22',
        'national_id' => '3171012211870001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2021-08-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
});

test('employee can have family members for ptkp and emergency contact', function () {
    $spouse = EmployeeFamily::create([
        'employee_id' => $this->employee->id,
        'name' => 'Maria Kristina',
        'relationship' => FamilyRelationship::SPOUSE,
        'birth_date' => '1989-03-14',
        'is_dependent' => true,
        'is_emergency_contact' => true,
        'phone' => '+62811223344',
    ]);

    $child = EmployeeFamily::create([
        'employee_id' => $this->employee->id,
        'name' => 'Daniel Kristino',
        'relationship' => FamilyRelationship::CHILD,
        'birth_date' => '2016-07-09',
        'is_dependent' => true,
        'is_emergency_contact' => false,
    ]);

    expect($this->employee->families->count())->toBe(2)
        ->and($spouse->relationship)->toBe(FamilyRelationship::SPOUSE)
        ->and($spouse->is_emergency_contact)->toBeTrue()
        ->and($child->relationship)->toBe(FamilyRelationship::CHILD)
        ->and($child->is_dependent)->toBeTrue();
});

test('employee can upload documents and supports soft deletes', function () {
    $uploader = User::create([
        'name' => 'HR Admin',
        'email' => 'admin.hr@example.com',
        'password' => 'secret123',
    ]);

    $document = EmployeeDocument::create([
        'employee_id' => $this->employee->id,
        'type' => DocumentType::KTP,
        'title' => 'Scan KTP Asli',
        'file_path' => 'documents/ktp_123.pdf',
        'mime' => 'application/pdf',
        'size' => 204800,
        'uploaded_by' => $uploader->id,
    ]);

    expect($this->employee->documents->count())->toBe(1)
        ->and($document->type)->toBe(DocumentType::KTP)
        ->and($document->uploader->id)->toBe($uploader->id)
        ->and($document->size)->toBe(204800);

    $docId = $document->id;
    $document->delete();

    expect(EmployeeDocument::find($docId))->toBeNull()
        ->and(EmployeeDocument::withTrashed()->find($docId))->not->toBeNull();
});

test('employee tracks career history and mutations', function () {
    $history = EmployeeHistory::create([
        'employee_id' => $this->employee->id,
        'type' => HistoryType::PROMOTION,
        'effective_date' => '2023-01-01',
        'from_json' => ['position' => 'Junior Staff', 'grade' => 'GR-02'],
        'to_json' => ['position' => 'HR Staff', 'grade' => 'GR-01'],
        'notes' => 'Promosi tahunan berdasarkan KPI melebihi target',
    ]);

    expect($this->employee->histories->count())->toBe(1)
        ->and($history->type)->toBe(HistoryType::PROMOTION)
        ->and($history->to_json['position'])->toBe('HR Staff')
        ->and($history->effective_date->format('Y-m-d'))->toBe('2023-01-01');
});
