<?php

declare(strict_types=1);

namespace Tests\Feature\Training;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Enums\TrainingType;
use App\Domain\Training\Models\EmployeeTraining;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class EmployeeTrainingTest extends TestCase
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
            'code' => 'TECH',
            'name' => 'Engineering',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'DEV-01',
            'name' => 'Senior Developer',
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
            'email' => 'hr.siti@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-DEV-002',
            'full_name' => 'Budi Santoso',
            'gender' => Gender::MALE,
            'birth_date' => '1995-08-20',
            'national_id' => '3171022008950002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-03-01',
        ]);
        $this->staffUser = User::factory()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi.santoso@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole($employeeRole);

        $this->otherEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-DEV-003',
            'full_name' => 'Rina Lestari',
            'gender' => Gender::FEMALE,
            'birth_date' => '1996-11-12',
            'national_id' => '3171041211960003',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2023-01-10',
        ]);
        $this->otherUser = User::factory()->create([
            'name' => 'Rina Lestari',
            'email' => 'rina.lestari@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole($employeeRole);
    }

    public function test_employee_can_view_trainings_index_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('trainings.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Training/Index')
            ->has('myTrainings')
            ->has('teamTrainings')
            ->where('canManage', false)
        );
    }

    public function test_employee_can_view_create_training_form(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('trainings.create'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Training/Create')
            ->has('trainingTypes')
        );
    }

    public function test_employee_can_submit_valid_training_request(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->post(route('trainings.store'), [
                'title' => 'AWS Certified Solutions Architect Associate',
                'training_type' => 'certification',
                'provider' => 'Amazon Web Services',
                'location' => 'Online Examination',
                'start_date' => '2026-12-01',
                'end_date' => '2026-12-05',
                'cost' => '2500000',
            ]);

        $response->assertRedirect(route('trainings.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('employee_trainings', [
            'employee_id' => $this->staffEmployee->id,
            'title' => 'AWS Certified Solutions Architect Associate',
            'training_type' => 'certification',
            'provider' => 'Amazon Web Services',
            'status' => TrainingStatus::PENDING->value,
            'cost' => 2500000.00,
        ]);
    }

    public function test_submission_fails_if_end_date_before_start_date(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->post(route('trainings.store'), [
                'title' => 'Pelatihan Tidak Valid',
                'training_type' => 'internal',
                'provider' => 'Internal HR',
                'start_date' => '2026-12-10',
                'end_date' => '2026-12-05',
                'cost' => 0,
            ]);

        $response->assertSessionHasErrors(['end_date']);
    }

    public function test_employee_can_view_own_training_detail(): void
    {
        $training = EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'title' => 'Scrum Master Certification',
            'training_type' => TrainingType::CERTIFICATION,
            'provider' => 'Scrum Alliance',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-03',
            'cost' => 3000000,
            'status' => TrainingStatus::PENDING,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('trainings.show', $training->uuid));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Training/Show')
            ->where('training.id', $training->id)
            ->where('isOwner', true)
        );
    }

    public function test_employee_cannot_view_other_employee_training(): void
    {
        $training = EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'title' => 'Scrum Master Certification',
            'training_type' => TrainingType::CERTIFICATION,
            'provider' => 'Scrum Alliance',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-03',
            'cost' => 3000000,
            'status' => TrainingStatus::PENDING,
        ]);

        $response = $this->actingAs($this->otherUser)
            ->get(route('trainings.show', $training->uuid));

        $response->assertForbidden();
    }

    public function test_hr_admin_can_approve_training_request(): void
    {
        $training = EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'title' => 'Advanced Laravel 11 Architecture',
            'training_type' => TrainingType::EXTERNAL,
            'provider' => 'Laracasts',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-03',
            'cost' => 1500000,
            'status' => TrainingStatus::PENDING,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('trainings.approve', $training->uuid));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $training->refresh();
        $this->assertEquals(TrainingStatus::APPROVED, $training->status);
        $this->assertEquals($this->hrUser->id, $training->approved_by);
        $this->assertNotNull($training->approved_at);
    }

    public function test_hr_admin_can_reject_training_request_with_reason(): void
    {
        $training = EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'title' => 'Workshop di Luar Negeri',
            'training_type' => TrainingType::EXTERNAL,
            'provider' => 'Global Academy',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-03',
            'cost' => 25000000,
            'status' => TrainingStatus::PENDING,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('trainings.reject', $training->uuid), [
                'rejection_reason' => 'Anggaran pelatihan divisi tahun ini telah mencapai batas maksimum kuota.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $training->refresh();
        $this->assertEquals(TrainingStatus::REJECTED, $training->status);
        $this->assertEquals('Anggaran pelatihan divisi tahun ini telah mencapai batas maksimum kuota.', $training->rejection_reason);
    }

    public function test_employee_can_complete_training_with_certificate_details(): void
    {
        $training = EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'title' => 'Professional Scrum Master I',
            'training_type' => TrainingType::CERTIFICATION,
            'provider' => 'Scrum.org',
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-03',
            'cost' => 2000000,
            'status' => TrainingStatus::APPROVED,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('trainings.complete', $training->uuid), [
                'certificate_no' => 'PSM-2026-987654',
                'certificate_issued_at' => '2026-11-04',
                'certificate_expires_at' => '2028-11-04',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $training->refresh();
        $this->assertEquals(TrainingStatus::COMPLETED, $training->status);
        $this->assertEquals('PSM-2026-987654', $training->certificate_no);
        $this->assertEquals('2026-11-04', $training->certificate_issued_at->toDateString());
        $this->assertEquals('2028-11-04', $training->certificate_expires_at->toDateString());
        $this->assertFalse($training->isExpired());
    }

    public function test_regular_employee_cannot_approve_or_reject_training(): void
    {
        $training = EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->staffEmployee->id,
            'title' => 'Pelatihan Tes',
            'training_type' => TrainingType::INTERNAL,
            'provider' => 'Internal',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-03',
            'cost' => 0,
            'status' => TrainingStatus::PENDING,
        ]);

        $approveResponse = $this->actingAs($this->otherUser)
            ->post(route('trainings.approve', $training->uuid));
        $approveResponse->assertForbidden();

        $rejectResponse = $this->actingAs($this->otherUser)
            ->post(route('trainings.reject', $training->uuid), [
                'rejection_reason' => 'Tidak punya hak akses.',
            ]);
        $rejectResponse->assertForbidden();
    }
}
