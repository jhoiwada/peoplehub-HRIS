<?php

declare(strict_types=1);

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Support\BlindIndex;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use Illuminate\Support\Facades\DB;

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
        'code' => 'IT',
        'name' => 'Information Technology',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-01',
        'name' => 'Senior',
        'level' => 1,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'DEV',
        'name' => 'Developer',
        'is_active' => true,
    ]);
});

test('employee generates uuid, encrypts pii, and generates blind index hashes', function () {
    $employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-TEST-001',
        'full_name' => 'Jane Doe',
        'gender' => Gender::FEMALE,
        'birth_date' => '1995-02-14',
        'national_id' => '3171099902950001',
        'tax_id' => '09.876.543.2-111.000',
        'bank_name' => 'BCA',
        'bank_account_no' => '5432167890',
        'bpjs_health_no' => '0009876543210',
        'bpjs_employment_no' => '18098765432',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-10',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    expect($employee->id)->toBeGreaterThan(0)
        ->and($employee->uuid)->not->toBeNull()
        ->and(strlen($employee->uuid))->toBe(36)
        ->and($employee->national_id)->toBe('3171099902950001')
        ->and($employee->tax_id)->toBe('09.876.543.2-111.000')
        ->and($employee->bank_account_no)->toBe('5432167890');

    // Verify raw database ciphertext
    $rawRecord = DB::table('employees')->where('id', $employee->id)->first();
    expect($rawRecord->national_id)->not->toBe('3171099902950001')
        ->and($rawRecord->tax_id)->not->toBe('09.876.543.2-111.000')
        ->and($rawRecord->bank_account_no)->not->toBe('5432167890');

    // Verify blind index hashes are 64 characters SHA256 hex
    expect(strlen($employee->national_id_hash))->toBe(64)
        ->and(strlen($employee->tax_id_hash))->toBe(64)
        ->and($employee->national_id_hash)->toBe(BlindIndex::generate('3171099902950001'))
        ->and($employee->tax_id_hash)->toBe(BlindIndex::generate('09.876.543.2-111.000'));
});

test('can query employee by blind index hash without decrypting table', function () {
    Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-TEST-002',
        'full_name' => 'Searchable User',
        'gender' => Gender::MALE,
        'birth_date' => '1990-01-01',
        'national_id' => '3201010101900005',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-05-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $hash = BlindIndex::generate('3201010101900005');
    $found = Employee::where('national_id_hash', $hash)->first();

    expect($found)->not->toBeNull()
        ->and($found->full_name)->toBe('Searchable User')
        ->and($found->national_id)->toBe('3201010101900005');
});

test('masked accessors hide sensitive digits', function () {
    $employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-TEST-003',
        'full_name' => 'Masked User',
        'gender' => Gender::FEMALE,
        'birth_date' => '1993-07-20',
        'national_id' => '3171012007930008',
        'bank_account_no' => '1234567890',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-03-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    // national_id: 16 digits -> 4 first + 8 stars + 4 last
    expect($employee->masked_national_id)->toBe('3171********0008')
        // bank_account_no: 10 digits -> 6 stars + 4 last
        ->and($employee->masked_bank_account_no)->toBe('******7890');
});

test('blind index uses app key fallback when pii_hash_key is empty', function () {
    config(['peoplehub.pii_hash_key' => '']);

    $expected = hash_hmac('sha256', '3171012007930008', (string) config('app.key'));
    expect(BlindIndex::generate('3171012007930008'))->toBe($expected);
});
