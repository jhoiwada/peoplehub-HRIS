<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\FamilyRelationship;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Enums\HistoryType;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\EmployeeFamily;
use App\Domain\Employee\Models\EmployeeHistory;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class InitialEmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('name', 'PeopleHub Digital')->firstOrFail();
        $jktBranch = Branch::where('code', 'JKT-01')->firstOrFail();
        $subBranch = Branch::where('code', 'SUB-01')->firstOrFail();

        $execDept = Department::where('code', 'EXEC')->firstOrFail();
        $hrDept = Department::where('code', 'HRD')->firstOrFail();
        $engDept = Department::where('code', 'ENG')->firstOrFail();

        $ceoPos = Position::where('code', 'POS-CEO')->firstOrFail();
        $hrmPos = Position::where('code', 'POS-HRM')->firstOrFail();
        $tlPos = Position::where('code', 'POS-TL')->firstOrFail();

        // 1. CEO Budi Santoso
        $ceo = Employee::create([
            'company_id' => $company->id,
            'branch_id' => $jktBranch->id,
            'department_id' => $execDept->id,
            'position_id' => $ceoPos->id,
            'employee_number' => 'EMP-001',
            'full_name' => 'Budi Santoso',
            'nickname' => 'Budi',
            'email_work' => 'budi.santoso@peoplehub.local',
            'email_personal' => 'budi.santoso@example.com',
            'phone' => '+628111222333',
            'gender' => Gender::MALE,
            'birth_place' => 'Jakarta',
            'birth_date' => '1980-05-15',
            'religion' => 'Islam',
            'marital_status' => 'married',
            'national_id' => '3171011505800001',
            'tax_id' => '01.234.567.8-011.000',
            'ptkp_status' => 'K/2',
            'bpjs_health_no' => '0001234567891',
            'bpjs_employment_no' => '19012345678',
            'address_ktp' => 'Jl. Kebon Jeruk No. 12, Kebon Jeruk, Jakarta Barat',
            'address_domicile' => 'Jl. Kebon Jeruk No. 12, Kebon Jeruk, Jakarta Barat',
            'bank_name' => 'BCA',
            'bank_account_no' => '1234567890',
            'bank_account_name' => 'Budi Santoso',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2020-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        // Link Super Admin user to CEO
        $superAdmin = User::where('email', 'admin@peoplehub.local')->first();
        if ($superAdmin) {
            $superAdmin->update(['employee_id' => $ceo->id]);
        }

        // Family for CEO
        EmployeeFamily::create([
            'employee_id' => $ceo->id,
            'name' => 'Siti Rahayu',
            'relationship' => FamilyRelationship::SPOUSE,
            'birth_date' => '1983-09-12',
            'is_dependent' => true,
            'is_emergency_contact' => true,
            'phone' => '+6281234567890',
        ]);

        EmployeeFamily::create([
            'employee_id' => $ceo->id,
            'name' => 'Rizky Santoso',
            'relationship' => FamilyRelationship::CHILD,
            'birth_date' => '2010-04-20',
            'is_dependent' => true,
            'is_emergency_contact' => false,
        ]);

        // History for CEO
        EmployeeHistory::create([
            'employee_id' => $ceo->id,
            'type' => HistoryType::HIRE,
            'effective_date' => '2020-01-01',
            'to_json' => [
                'position' => 'Chief Executive Officer',
                'department' => 'Executive Management',
                'branch' => 'Kantor Pusat Jakarta',
            ],
            'notes' => 'Pengangkatan awal sebagai Chief Executive Officer',
            'created_by' => $superAdmin?->id,
        ]);

        // Link admin user to CEO employee
        $adminUser = User::where('email', 'admin@peoplehub.local')->first();
        if ($adminUser) {
            $adminUser->update(['employee_id' => $ceo->id]);
        }

        // 2. HR Manager Dewi Lestari
        $hrm = Employee::create([
            'company_id' => $company->id,
            'branch_id' => $jktBranch->id,
            'department_id' => $hrDept->id,
            'position_id' => $hrmPos->id,
            'manager_id' => $ceo->id,
            'employee_number' => 'EMP-002',
            'full_name' => 'Dewi Lestari',
            'nickname' => 'Dewi',
            'email_work' => 'dewi.lestari@peoplehub.local',
            'email_personal' => 'dewi.lestari@example.com',
            'phone' => '+628122334455',
            'gender' => Gender::FEMALE,
            'birth_place' => 'Bandung',
            'birth_date' => '1988-08-20',
            'religion' => 'Islam',
            'marital_status' => 'single',
            'national_id' => '3271026008880002',
            'tax_id' => '02.345.678.9-022.000',
            'ptkp_status' => 'TK/0',
            'bpjs_health_no' => '0002345678902',
            'bpjs_employment_no' => '19023456789',
            'address_ktp' => 'Jl. Dago No. 45, Coblong, Bandung',
            'address_domicile' => 'Jl. Tebet Barat Dalam No. 18, Jakarta Selatan',
            'bank_name' => 'Bank Mandiri',
            'bank_account_no' => '9876543210',
            'bank_account_name' => 'Dewi Lestari',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2021-03-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $hrUser = User::firstOrCreate(
            ['email' => 'dewi.lestari@peoplehub.local'],
            [
                'name' => 'Dewi Lestari',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
                'employee_id' => $hrm->id,
            ]
        );
        $hrUser->assignRole('hr_admin');

        // 3. Tech Lead Ahmad Pratama (Surabaya Branch)
        $tl = Employee::create([
            'company_id' => $company->id,
            'branch_id' => $subBranch->id,
            'department_id' => $engDept->id,
            'position_id' => $tlPos->id,
            'manager_id' => $ceo->id,
            'employee_number' => 'EMP-003',
            'full_name' => 'Ahmad Pratama',
            'nickname' => 'Ahmad',
            'email_work' => 'ahmad.pratama@peoplehub.local',
            'email_personal' => 'ahmad.pratama@example.com',
            'phone' => '+628133445566',
            'gender' => Gender::MALE,
            'birth_place' => 'Surabaya',
            'birth_date' => '1992-11-10',
            'religion' => 'Islam',
            'marital_status' => 'married',
            'national_id' => '3578011011920003',
            'tax_id' => '03.456.789.0-033.000',
            'ptkp_status' => 'K/1',
            'bpjs_health_no' => '0003456789013',
            'bpjs_employment_no' => '19034567890',
            'address_ktp' => 'Jl. Rungkut Asri No. 5, Rungkut, Surabaya',
            'address_domicile' => 'Jl. Rungkut Asri No. 5, Rungkut, Surabaya',
            'bank_name' => 'BNI',
            'bank_account_no' => '5544332211',
            'bank_account_name' => 'Ahmad Pratama',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2022-06-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $tlUser = User::firstOrCreate(
            ['email' => 'ahmad.pratama@peoplehub.local'],
            [
                'name' => 'Ahmad Pratama',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
                'employee_id' => $tl->id,
            ]
        );
        $tlUser->assignRole('employee');
    }
}
