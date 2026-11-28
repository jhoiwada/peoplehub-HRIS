<?php

declare(strict_types=1);

namespace Tests\Feature\Recruitment;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Recruitment\Enums\ApplicationStage;
use App\Domain\Recruitment\Enums\JobPostingStatus;
use App\Domain\Recruitment\Models\JobApplication;
use App\Domain\Recruitment\Models\JobPosting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RecruitmentTest extends TestCase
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
            'code' => 'TECH',
            'name' => 'Engineering',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'DEV-01',
            'name' => 'Senior Backend Developer',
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
            'employee_number' => 'EMP-DEV-001',
            'full_name' => 'Budi Developer',
            'gender' => Gender::MALE,
            'birth_date' => '1995-08-20',
            'national_id' => '3171012008950002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-03-01',
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Budi Developer',
            'email' => 'budi.dev@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole('employee');
    }

    public function test_user_can_view_job_postings_index(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('recruitment.jobs.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Recruitment/Jobs/Index')
            ->has('jobs')
            ->where('canManage', false)
        );
    }

    public function test_hr_admin_can_view_create_job_page(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('recruitment.jobs.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Recruitment/Jobs/Create')
            ->has('departments')
            ->has('positions')
            ->has('employmentTypes')
        );
    }

    public function test_regular_employee_cannot_view_create_job_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('recruitment.jobs.create'));

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_create_new_job_posting_with_auto_generated_code(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('recruitment.jobs.store'), [
                'department_id' => $this->department->id,
                'position_id' => $this->position->id,
                'title' => 'Senior Backend Engineer',
                'employment_type' => 'permanent',
                'slots' => 2,
                'min_salary' => 12000000,
                'max_salary' => 18000000,
                'requirements' => 'Pengalaman minimal 3 tahun dengan Laravel / PHP 8+.',
                'job_description' => 'Membangun arsitektur backend scalable dan API performa tinggi.',
            ]);

        $response->assertRedirect(route('recruitment.jobs.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('job_postings', [
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'title' => 'Senior Backend Engineer',
            'job_code' => 'JOB-TECH-001',
            'slots' => 2,
            'status' => JobPostingStatus::PUBLISHED->value,
        ]);
    }

    public function test_create_job_posting_validation_errors(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('recruitment.jobs.store'), [
                'department_id' => '',
                'title' => '',
                'employment_type' => 'invalid_type',
                'slots' => 0,
            ]);

        $response->assertSessionHasErrors(['department_id', 'title', 'employment_type', 'slots', 'requirements', 'job_description']);
    }

    public function test_candidate_can_submit_application_to_open_job_posting(): void
    {
        $job = JobPosting::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'job_code' => 'JOB-TECH-002',
            'title' => 'Frontend React Specialist',
            'employment_type' => EmploymentStatus::PERMANENT,
            'slots' => 1,
            'requirements' => 'Pengalaman TypeScript & React.',
            'job_description' => 'Membangun antarmuka interaktif.',
            'status' => JobPostingStatus::PUBLISHED,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('recruitment.applications.store', $job), [
                'applicant_name' => 'Dewi Lestari',
                'email' => 'dewi.lestari@gmail.com',
                'phone' => '081234567890',
                'resume_url' => 'https://linkedin.com/in/dewi-lestari',
                'expected_salary' => 14000000,
            ]);

        $response->assertRedirect(route('recruitment.jobs.show', $job->uuid));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('job_applications', [
            'job_posting_id' => $job->id,
            'applicant_name' => 'Dewi Lestari',
            'email' => 'dewi.lestari@gmail.com',
            'current_stage' => ApplicationStage::APPLIED->value,
        ]);
    }

    public function test_candidate_cannot_apply_to_closed_job(): void
    {
        $job = JobPosting::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'job_code' => 'JOB-TECH-003',
            'title' => 'DevOps Engineer',
            'employment_type' => EmploymentStatus::PERMANENT,
            'slots' => 1,
            'requirements' => 'Kubernetes & CI/CD.',
            'job_description' => 'Infrastruktur cloud.',
            'status' => JobPostingStatus::CLOSED,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('recruitment.applications.store', $job), [
                'applicant_name' => 'Doni Pradana',
                'email' => 'doni.pradana@gmail.com',
                'phone' => '081234567891',
            ]);

        $response->assertSessionHasErrors(['job_posting']);
    }

    public function test_hr_admin_can_update_application_stage_with_notes(): void
    {
        $job = JobPosting::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'job_code' => 'JOB-TECH-004',
            'title' => 'QA Automation Engineer',
            'employment_type' => EmploymentStatus::PERMANENT,
            'slots' => 1,
            'requirements' => 'Pest & Cypress.',
            'job_description' => 'Automated testing.',
            'status' => JobPostingStatus::PUBLISHED,
        ]);

        $application = JobApplication::create([
            'job_posting_id' => $job->id,
            'applicant_name' => 'Rina Wijaya',
            'email' => 'rina.wijaya@gmail.com',
            'phone' => '081234567892',
            'current_stage' => ApplicationStage::APPLIED,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('recruitment.applications.stage', $application), [
                'stage' => 'hr_interview',
                'interview_notes' => 'Kandidat memiliki komunikasi yang baik, lanjut wawancara user.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $application->refresh();
        $this->assertEquals(ApplicationStage::HR_INTERVIEW, $application->current_stage);
        $this->assertEquals('Kandidat memiliki komunikasi yang baik, lanjut wawancara user.', $application->interview_notes);
    }

    public function test_hr_admin_can_reject_applicant_with_reason(): void
    {
        $job = JobPosting::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'job_code' => 'JOB-TECH-005',
            'title' => 'Mobile Developer',
            'employment_type' => EmploymentStatus::PERMANENT,
            'slots' => 1,
            'requirements' => 'Flutter.',
            'job_description' => 'Mobile apps.',
            'status' => JobPostingStatus::PUBLISHED,
        ]);

        $application = JobApplication::create([
            'job_posting_id' => $job->id,
            'applicant_name' => 'Fajar Santoso',
            'email' => 'fajar.santoso@gmail.com',
            'phone' => '081234567893',
            'current_stage' => ApplicationStage::SCREENING,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('recruitment.applications.stage', $application), [
                'stage' => 'rejected',
                'rejection_reason' => 'Pengalaman kerja belum memenuhi kriteria minimal 3 tahun.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $application->refresh();
        $this->assertEquals(ApplicationStage::REJECTED, $application->current_stage);
        $this->assertEquals('Pengalaman kerja belum memenuhi kriteria minimal 3 tahun.', $application->rejection_reason);
    }

    public function test_hr_admin_can_convert_hired_applicant_to_employee(): void
    {
        $job = JobPosting::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'job_code' => 'JOB-TECH-006',
            'title' => 'Senior Backend Developer',
            'employment_type' => EmploymentStatus::PERMANENT,
            'slots' => 1,
            'requirements' => 'Requirements...',
            'job_description' => 'Job description...',
            'status' => JobPostingStatus::PUBLISHED,
        ]);

        $application = JobApplication::create([
            'job_posting_id' => $job->id,
            'applicant_name' => 'Hendra Setiawan',
            'email' => 'hendra.setiawan@gmail.com',
            'phone' => '081234567899',
            'current_stage' => ApplicationStage::HIRED,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('recruitment.applications.convert', $application), [
                'national_id' => '3171010101900008',
                'birth_date' => '1990-01-01',
                'gender' => 'male',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $application->refresh();
        $this->assertTrue($application->isConverted());
        $this->assertNotNull($application->hired_employee_id);

        $newEmployee = Employee::find($application->hired_employee_id);
        $this->assertNotNull($newEmployee);
        $this->assertEquals('Hendra Setiawan', $newEmployee->full_name);
        $this->assertEquals('hendra.setiawan@gmail.com', $newEmployee->email_personal);
        $this->assertEquals($this->department->id, $newEmployee->department_id);
        $this->assertEquals($this->position->id, $newEmployee->position_id);
        $this->assertEquals(EmployeeStatus::ACTIVE, $newEmployee->status);
    }

    public function test_regular_employee_cannot_update_application_stage_or_convert(): void
    {
        $job = JobPosting::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'job_code' => 'JOB-TECH-007',
            'title' => 'Junior Developer',
            'employment_type' => EmploymentStatus::PERMANENT,
            'slots' => 1,
            'requirements' => 'PHP.',
            'job_description' => 'Coding.',
            'status' => JobPostingStatus::PUBLISHED,
        ]);

        $application = JobApplication::create([
            'job_posting_id' => $job->id,
            'applicant_name' => 'Bima Sakti',
            'email' => 'bima.sakti@gmail.com',
            'phone' => '081234567898',
            'current_stage' => ApplicationStage::APPLIED,
        ]);

        // Regular employee cannot update stage
        $response = $this->actingAs($this->staffUser)
            ->post(route('recruitment.applications.stage', $application), [
                'stage' => 'screening',
            ]);
        $response->assertStatus(403);

        // Regular employee cannot convert
        $convertResponse = $this->actingAs($this->staffUser)
            ->post(route('recruitment.applications.convert', $application));
        $convertResponse->assertStatus(403);
    }
}
