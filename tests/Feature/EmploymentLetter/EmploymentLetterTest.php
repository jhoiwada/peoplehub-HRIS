<?php

declare(strict_types=1);

namespace Tests\Feature\EmploymentLetter;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Enums\LetterType;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class EmploymentLetterTest extends TestCase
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

        $hrRole = Role::findOrCreate('hr_admin', 'web');
        $employeeRole = Role::findOrCreate('employee', 'web');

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
            'code' => 'HRD',
            'name' => 'Human Resources',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'HR-MGR',
            'name' => 'HR Manager',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'Siti Rahmawati',
            'gender' => Gender::FEMALE,
            'birth_date' => '1988-04-12',
            'national_id' => '3171015204880001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2020-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'Siti Rahmawati',
            'email' => 'siti.hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'manager_id' => $this->hrEmployee->id,
            'employee_number' => 'EMP-ENG-002',
            'full_name' => 'Bambang Pratama',
            'gender' => Gender::MALE,
            'birth_date' => '1995-08-20',
            'national_id' => '3171012008950002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2022-03-15',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Bambang Pratama',
            'email' => 'bambang@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole($employeeRole);

        $this->otherEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-OTH-003',
            'full_name' => 'Dewi Lestari',
            'gender' => Gender::FEMALE,
            'birth_date' => '1997-11-10',
            'national_id' => '3171015011970003',
            'employment_status' => EmploymentStatus::CONTRACT,
            'join_date' => '2023-01-10',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->otherUser = User::factory()->create([
            'name' => 'Dewi Lestari',
            'email' => 'dewi@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole($employeeRole);
    }

    public function test_employee_can_request_active_employment_letter(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->post(route('employment-letters.store'), [
                'letter_type' => LetterType::ACTIVE_EMPLOYMENT->value,
                'purpose' => 'Pengajuan KPR Bank Mandiri',
                'notes' => 'Mohon disertakan stempel resmi HR.',
            ]);

        $response->assertRedirect(route('employment-letters.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('employment_letters', [
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT->value,
            'status' => LetterStatus::PENDING->value,
            'purpose' => 'Pengajuan KPR Bank Mandiri',
        ]);
    }

    public function test_employee_can_request_experience_paklaring_letter(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->post(route('employment-letters.store'), [
                'letter_type' => LetterType::EXPERIENCE_PAKLARING->value,
                'purpose' => 'Kelengkapan berkas pasca resign',
                'notes' => null,
            ]);

        $response->assertRedirect(route('employment-letters.index'));

        $this->assertDatabaseHas('employment_letters', [
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::EXPERIENCE_PAKLARING->value,
            'status' => LetterStatus::PENDING->value,
        ]);
    }

    public function test_employee_cannot_submit_duplicate_pending_letter_of_same_type(): void
    {
        EmploymentLetter::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT,
            'status' => LetterStatus::PENDING,
            'purpose' => 'Pengajuan KPR Pertama',
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('employment-letters.store'), [
                'letter_type' => LetterType::ACTIVE_EMPLOYMENT->value,
                'purpose' => 'Pengajuan KPR Kedua',
            ]);

        $response->assertSessionHasErrors('letter_type');
        $this->assertEquals(1, EmploymentLetter::where('employee_id', $this->staffEmployee->id)->count());
    }

    public function test_hr_admin_can_approve_letter_with_auto_generated_official_number(): void
    {
        $letter = EmploymentLetter::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT,
            'status' => LetterStatus::PENDING,
            'purpose' => 'Pengajuan Visa ke Jepang',
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('employment-letters.approve', $letter->uuid), [
                'signer_employee_id' => $this->hrEmployee->id,
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $letter->refresh();
        $this->assertEquals(LetterStatus::APPROVED, $letter->status);
        $this->assertNotNull($letter->letter_number);
        $this->assertStringContainsString('/HR-PH/SKK/', $letter->letter_number);
        $this->assertEquals($this->hrEmployee->full_name, $letter->signer_name);
        $this->assertEquals($this->hrUser->id, $letter->approved_by);
    }

    public function test_hr_admin_can_reject_letter_with_reason(): void
    {
        $letter = EmploymentLetter::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT,
            'status' => LetterStatus::PENDING,
            'purpose' => 'Keperluan Pribadi',
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('employment-letters.reject', $letter->uuid), [
                'reason' => 'Tujuan surat harus dicantumkan secara spesifik (nama bank atau kedutaan terkait).',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $letter->refresh();
        $this->assertEquals(LetterStatus::REJECTED, $letter->status);
        $this->assertStringContainsString('Tujuan surat harus dicantumkan', $letter->rejection_reason);
        $this->assertEquals($this->hrUser->id, $letter->rejected_by);
    }

    public function test_approved_letter_can_be_printed(): void
    {
        $letter = EmploymentLetter::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT,
            'status' => LetterStatus::APPROVED,
            'purpose' => 'Pengajuan KPR Bank Mandiri',
            'letter_number' => '001/HR-PH/SKK/XI/2026',
            'issued_at' => CarbonImmutable::now()->toDateString(),
            'signer_name' => 'Siti Rahmawati',
            'signer_position' => 'HR Manager',
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('employment-letters.print', $letter->uuid));

        $response->assertOk();
    }

    public function test_unapproved_letter_cannot_be_printed(): void
    {
        $letter = EmploymentLetter::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT,
            'status' => LetterStatus::PENDING,
            'purpose' => 'Pengajuan KPR Bank Mandiri',
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('employment-letters.print', $letter->uuid));

        $response->assertStatus(400);
    }

    public function test_unauthorized_user_cannot_view_or_approve_other_employee_letter(): void
    {
        $letter = EmploymentLetter::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'letter_type' => LetterType::ACTIVE_EMPLOYMENT,
            'status' => LetterStatus::PENDING,
            'purpose' => 'Pengajuan KPR',
        ]);

        $response = $this->actingAs($this->otherUser)
            ->get(route('employment-letters.show', $letter->uuid));

        $response->assertForbidden();

        $approveResponse = $this->actingAs($this->otherUser)
            ->post(route('employment-letters.approve', $letter->uuid), []);

        $approveResponse->assertForbidden();
    }
}
