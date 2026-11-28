<?php

declare(strict_types=1);

namespace Tests\Feature\Employee;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Enums\ImportStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\ImportLog;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class EmployeeImportTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $position;

    protected Employee $hrEmployee;

    protected User $hrUser;

    protected Employee $staffEmployee;

    protected User $staffUser;

    protected function setUp(): void
    {
        parent::setUp();

        $hrRole = Role::findOrCreate('hr_admin', 'web');
        $employeeRole = Role::findOrCreate('employee', 'web');

        $this->company = Company::create([
            'name' => 'PT PeopleHub Test',
            'legal_name' => 'PT PeopleHub Test Indonesia',
            'is_active' => true,
        ]);

        $this->branch = Branch::create([
            'company_id' => $this->company->id,
            'code' => 'JKT-01',
            'name' => 'Jakarta HQ',
            'latitude' => -6.2255880,
            'longitude' => 106.8081230,
            'geofence_radius_m' => 100,
            'is_active' => true,
        ]);

        $this->department = Department::create([
            'company_id' => $this->company->id,
            'code' => 'ENG',
            'name' => 'Engineering',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'POS-SE',
            'name' => 'Software Engineer',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'HR Administrator',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-01-01',
            'national_id' => '3171010101900001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2020-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'HR Administrator',
            'email' => 'hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-STAFF-002',
            'full_name' => 'Staff Biasa',
            'gender' => Gender::MALE,
            'birth_date' => '1995-05-05',
            'national_id' => '3171010505950002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2022-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Staff Biasa',
            'email' => 'staff@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole($employeeRole);
    }

    public function test_hr_admin_can_download_import_template(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('employees.import.template'));

        $response->assertOk();
        $response->assertHeader('Content-Disposition', 'attachment; filename="template_import_karyawan_peoplehub.csv"');
        $this->assertStringContainsString('employee_number,full_name,nickname', $response->streamedContent());
    }

    public function test_hr_admin_can_import_valid_employees_csv(): void
    {
        $csvContent = "\xEF\xBB\xBF".
            "employee_number,full_name,gender,birth_date,national_id,employment_status,join_date,branch_code,department_code,position_code,email_work\n".
            "EMP-NEW-101,Ahmad Dahlan,Laki-laki,1992-06-10,3171011006920003,tetap,2023-01-15,JKT-01,ENG,POS-SE,ahmad.dahlan@peoplehub.test\n".
            "EMP-NEW-102,Nurul Hidayah,Perempuan,1994-11-25,3171012511940004,kontrak,2023-02-01,JKT-01,ENG,POS-SE,nurul@peoplehub.test\n";

        $file = UploadedFile::fake()->createWithContent('employees.csv', $csvContent);

        $response = $this->actingAs($this->hrUser)
            ->post(route('employees.import.store'), [
                'file' => $file,
            ]);

        $response->assertRedirect(route('employees.import.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('employees', [
            'company_id' => $this->company->id,
            'employee_number' => 'EMP-NEW-101',
            'full_name' => 'Ahmad Dahlan',
            'gender' => Gender::MALE->value,
            'employment_status' => EmploymentStatus::PERMANENT->value,
        ]);

        $this->assertDatabaseHas('employees', [
            'company_id' => $this->company->id,
            'employee_number' => 'EMP-NEW-102',
            'full_name' => 'Nurul Hidayah',
            'gender' => Gender::FEMALE->value,
            'employment_status' => EmploymentStatus::CONTRACT->value,
        ]);

        $log = ImportLog::first();
        $this->assertNotNull($log);
        $this->assertEquals(2, $log->total_rows);
        $this->assertEquals(2, $log->successful_rows);
        $this->assertEquals(0, $log->failed_rows);
        $this->assertEquals(ImportStatus::COMPLETED, $log->status);
    }

    public function test_import_rejects_invalid_nik_and_duplicate_employee_numbers(): void
    {
        $csvContent = "employee_number,full_name,gender,birth_date,national_id,employment_status,join_date,branch_code,department_code,position_code\n".
            "EMP-HR-001,Duplikat HR,L,1990-01-01,3171010101900099,tetap,2023-01-01,JKT-01,ENG,POS-SE\n".
            "EMP-NEW-202,NIK Pendek,P,1993-04-12,12345,tetap,2023-01-01,JKT-01,ENG,POS-SE\n";

        $file = UploadedFile::fake()->createWithContent('invalid_employees.csv', $csvContent);

        $response = $this->actingAs($this->hrUser)
            ->post(route('employees.import.store'), [
                'file' => $file,
            ]);

        $log = ImportLog::first();
        $this->assertNotNull($log);
        $response->assertRedirect(route('employees.import.show', $log->uuid));

        $this->assertEquals(2, $log->total_rows);
        $this->assertEquals(0, $log->successful_rows);
        $this->assertEquals(2, $log->failed_rows);
        $this->assertEquals(ImportStatus::FAILED, $log->status);
        $this->assertNotEmpty($log->errors_json);
    }

    public function test_import_rejects_missing_required_headers(): void
    {
        $csvContent = "employee_number,full_name,gender,birth_date\n".
            "EMP-001,Budi,L,1990-01-01\n";

        $file = UploadedFile::fake()->createWithContent('missing_headers.csv', $csvContent);

        $response = $this->actingAs($this->hrUser)
            ->post(route('employees.import.store'), [
                'file' => $file,
            ]);

        $log = ImportLog::first();
        $this->assertNotNull($log);
        $this->assertEquals(ImportStatus::FAILED, $log->status);
        $this->assertStringContainsString('Kolom wajib tidak ditemukan', $log->errors_json[0]['error']);
    }

    public function test_unauthorized_user_cannot_import_employees(): void
    {
        $file = UploadedFile::fake()->createWithContent('test.csv', "header\nrow\n");

        $response = $this->actingAs($this->staffUser)
            ->post(route('employees.import.store'), [
                'file' => $file,
            ]);

        $response->assertForbidden();
    }
}
