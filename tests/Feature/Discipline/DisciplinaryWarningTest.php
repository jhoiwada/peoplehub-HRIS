<?php

declare(strict_types=1);

namespace Tests\Feature\Discipline;

use App\Domain\Discipline\Enums\DisciplinaryStatus;
use App\Domain\Discipline\Enums\ViolationCategory;
use App\Domain\Discipline\Enums\WarningLevel;
use App\Domain\Discipline\Models\DisciplinaryWarning;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DisciplinaryWarningTest extends TestCase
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

    protected Employee $otherEmployee;

    protected User $otherUser;

    protected function setUp(): void
    {
        parent::setUp();

        Role::findOrCreate('hr_admin', 'web');
        Role::findOrCreate('employee', 'web');

        $this->company = Company::create([
            'name' => 'PT PeopleHub Test',
            'legal_name' => 'PT PeopleHub Test Indonesia',
            'address' => 'Gedung Bursa Efek Indonesia Tower 2, Jakarta',
            'phone' => '+62 21 515 0000',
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
            'code' => 'OPS',
            'name' => 'Operations',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'OPS-01',
            'name' => 'Operations Specialist',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'Siti HR Manager',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-05-15',
            'national_id' => '3171015505900001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2021-01-10',
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'Siti HR Manager',
            'email' => 'siti.hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole('hr_admin');

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-OPS-001',
            'full_name' => 'Ahmad Operasional',
            'gender' => Gender::MALE,
            'birth_date' => '1994-04-10',
            'national_id' => '3171011004940002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-02-01',
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Ahmad Operasional',
            'email' => 'ahmad.ops@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole('employee');

        $this->otherEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-OPS-002',
            'full_name' => 'Bambang Staf',
            'gender' => Gender::MALE,
            'birth_date' => '1995-09-17',
            'national_id' => '3171011709950003',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-05-15',
        ]);

        $this->otherUser = User::factory()->create([
            'name' => 'Bambang Staf',
            'email' => 'bambang.ops@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole('employee');
    }

    public function test_employee_can_view_discipline_index_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('discipline.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Discipline/Index')
            ->has('myWarnings')
            ->where('canManage', false)
        );
    }

    public function test_hr_admin_can_view_create_warning_page(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('discipline.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Discipline/Create')
            ->has('activeEmployees')
            ->has('warningLevels')
            ->has('violationCategories')
        );
    }

    public function test_regular_employee_cannot_view_create_warning_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('discipline.create'));

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_issue_sp1_with_auto_generated_letter_number_and_6_months_validity(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('discipline.store'), [
                'employee_id' => $this->staffEmployee->id,
                'warning_level' => 'sp_1',
                'violation_category' => 'attendance',
                'incident_date' => '2026-11-15',
                'issued_date' => '2026-11-20',
                'subject' => 'Mangkir dan Tidak Masuk Kerja Tanpa Keterangan 3 Hari Berturut-turut',
                'description' => 'Karyawan tidak hadir bekerja tanpa izin sah pada tanggal 12, 13, dan 14 November 2026, melanggar Pasal 24 Peraturan Perusahaan.',
                'improvement_plan' => 'Karyawan wajib hadir tepat waktu dan tidak mengulangi pelanggaran absensi selama masa 6 bulan ke depan.',
            ]);

        $response->assertRedirect(route('discipline.index'));
        $response->assertSessionHas('success');

        $warning = DisciplinaryWarning::where('employee_id', $this->staffEmployee->id)->first();
        $this->assertNotNull($warning);
        $this->assertEquals(WarningLevel::SP_1, $warning->warning_level);
        $this->assertEquals(ViolationCategory::ATTENDANCE, $warning->violation_category);
        $this->assertEquals('2026-11-20', $warning->issued_date->toDateString());
        $this->assertEquals('2027-05-20', $warning->valid_until->toDateString()); // 6 bulan
        $this->assertEquals(DisciplinaryStatus::ACTIVE, $warning->status);
        $this->assertStringContainsString('SP-1/HRD-PH', $warning->warning_letter_number);
        $this->assertFalse($warning->isAcknowledged());
    }

    public function test_issue_warning_validation_errors(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('discipline.store'), [
                'employee_id' => '',
                'warning_level' => 'invalid_level',
                'violation_category' => 'invalid_category',
                'subject' => '',
            ]);

        $response->assertSessionHasErrors(['employee_id', 'warning_level', 'violation_category', 'subject', 'incident_date', 'issued_date', 'description']);
    }

    public function test_employee_can_view_own_disciplinary_warning_detail(): void
    {
        $warning = DisciplinaryWarning::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'issuer_id' => $this->hrUser->id,
            'warning_letter_number' => '001/SP-1/HRD-PH/XI/2026',
            'warning_level' => WarningLevel::SP_1,
            'violation_category' => ViolationCategory::ATTENDANCE,
            'incident_date' => '2026-11-15',
            'issued_date' => '2026-11-20',
            'valid_until' => '2027-05-20',
            'subject' => 'Pelanggaran Kedisiplinan Kerja',
            'description' => 'Uraian kejadian pelanggaran kedisiplinan kerja...',
            'status' => DisciplinaryStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('discipline.show', $warning));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Discipline/Show')
            ->where('warning.warning_letter_number', '001/SP-1/HRD-PH/XI/2026')
            ->where('isOwner', true)
            ->where('canManage', false)
        );
    }

    public function test_employee_cannot_view_other_employee_disciplinary_warning(): void
    {
        $warning = DisciplinaryWarning::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->otherEmployee->id,
            'issuer_id' => $this->hrUser->id,
            'warning_letter_number' => '002/SP-2/HRD-PH/XI/2026',
            'warning_level' => WarningLevel::SP_2,
            'violation_category' => ViolationCategory::CONDUCT,
            'incident_date' => '2026-11-16',
            'issued_date' => '2026-11-20',
            'valid_until' => '2027-05-20',
            'subject' => 'Pelanggaran Etika Kerja',
            'description' => 'Uraian etika kerja...',
            'status' => DisciplinaryStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('discipline.show', $warning));

        $response->assertStatus(403);
    }

    public function test_employee_can_acknowledge_disciplinary_warning_with_notes(): void
    {
        $warning = DisciplinaryWarning::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'issuer_id' => $this->hrUser->id,
            'warning_letter_number' => '003/SP-1/HRD-PH/XI/2026',
            'warning_level' => WarningLevel::SP_1,
            'violation_category' => ViolationCategory::ATTENDANCE,
            'incident_date' => '2026-11-15',
            'issued_date' => '2026-11-20',
            'valid_until' => '2027-05-20',
            'subject' => 'Pelanggaran Kedisiplinan',
            'description' => 'Uraian kejadian...',
            'status' => DisciplinaryStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('discipline.acknowledge', $warning), [
                'employee_notes' => 'Saya mengakui kesalahan ini dan berjanji memperbaiki kehadiran.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $warning->refresh();
        $this->assertTrue($warning->isAcknowledged());
        $this->assertNotNull($warning->acknowledged_at);
        $this->assertEquals('Saya mengakui kesalahan ini dan berjanji memperbaiki kehadiran.', $warning->employee_notes);
    }

    public function test_employee_cannot_acknowledge_same_warning_twice(): void
    {
        $warning = DisciplinaryWarning::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'issuer_id' => $this->hrUser->id,
            'warning_letter_number' => '004/SP-1/HRD-PH/XI/2026',
            'warning_level' => WarningLevel::SP_1,
            'violation_category' => ViolationCategory::ATTENDANCE,
            'incident_date' => '2026-11-15',
            'issued_date' => '2026-11-20',
            'valid_until' => '2027-05-20',
            'subject' => 'Pelanggaran Kedisiplinan',
            'description' => 'Uraian kejadian...',
            'status' => DisciplinaryStatus::ACTIVE,
            'acknowledged_at' => CarbonImmutable::now(),
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('discipline.acknowledge', $warning), [
                'employee_notes' => 'Mencoba submit ulang...',
            ]);

        $response->assertSessionHasErrors(['status']);
    }

    public function test_hr_admin_can_revoke_disciplinary_warning_with_reason(): void
    {
        $warning = DisciplinaryWarning::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'issuer_id' => $this->hrUser->id,
            'warning_letter_number' => '005/SP-1/HRD-PH/XI/2026',
            'warning_level' => WarningLevel::SP_1,
            'violation_category' => ViolationCategory::ATTENDANCE,
            'incident_date' => '2026-11-15',
            'issued_date' => '2026-11-20',
            'valid_until' => '2027-05-20',
            'subject' => 'Pelanggaran Terkait Sakit',
            'description' => 'Karyawan awalnya diduga mangkir...',
            'status' => DisciplinaryStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('discipline.revoke', $warning), [
                'revocation_reason' => 'Karyawan telah menyerahkan surat keterangan rawat inap rumah sakit resmi.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $warning->refresh();
        $this->assertEquals(DisciplinaryStatus::REVOKED, $warning->status);
        $this->assertNotNull($warning->revoked_at);
        $this->assertEquals('Karyawan telah menyerahkan surat keterangan rawat inap rumah sakit resmi.', $warning->revocation_reason);
    }

    public function test_authorized_user_can_view_printable_warning_letter(): void
    {
        $warning = DisciplinaryWarning::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'issuer_id' => $this->hrUser->id,
            'warning_letter_number' => '006/SP-1/HRD-PH/XI/2026',
            'warning_level' => WarningLevel::SP_1,
            'violation_category' => ViolationCategory::ATTENDANCE,
            'incident_date' => '2026-11-15',
            'issued_date' => '2026-11-20',
            'valid_until' => '2027-05-20',
            'subject' => 'Surat Resmi Peringatan',
            'description' => 'Uraian formal...',
            'status' => DisciplinaryStatus::ACTIVE,
        ]);

        // Karyawan yang bersangkutan dapat melihat halaman cetak
        $response = $this->actingAs($this->staffUser)
            ->get(route('discipline.print', $warning));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Discipline/Print')
            ->where('warning.warning_letter_number', '006/SP-1/HRD-PH/XI/2026')
        );

        // HR Admin juga dapat melihat halaman cetak
        $hrResponse = $this->actingAs($this->hrUser)
            ->get(route('discipline.print', $warning));

        $hrResponse->assertStatus(200);
    }
}
