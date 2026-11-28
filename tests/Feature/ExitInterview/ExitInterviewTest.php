<?php

declare(strict_types=1);

namespace Tests\Feature\ExitInterview;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Enums\ExitReason;
use App\Domain\ExitInterview\Models\ExitInterview;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT PeopleHub Solusi',
        'legal_name' => 'PT PeopleHub Solusi Nusantara',
        'npwp' => '01.234.567.8-222.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'HQ-JKT',
        'name' => 'Head Office Jakarta',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
        'geofence_radius_m' => 100,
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
        'code' => 'GR-MID',
        'name' => 'Mid Staff',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'SWE',
        'name' => 'Software Engineer',
        'is_active' => true,
    ]);

    Role::firstOrCreate(['name' => 'super-admin']);
    Role::firstOrCreate(['name' => 'hr-admin']);
    Role::firstOrCreate(['name' => 'hr-manager']);
    Role::firstOrCreate(['name' => 'employee']);

    $this->hrEmployee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'HR-2026-001',
        'full_name' => 'HR Specialist',
        'gender' => Gender::FEMALE,
        'birth_date' => '1990-01-01',
        'national_id' => '3171010101900001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'join_date' => CarbonImmutable::now()->subYears(3),
    ]);

    $this->hrUser = User::factory()->create([
        'employee_id' => $this->hrEmployee->id,
        'name' => 'HR Specialist',
        'email' => 'hr.specialist@peoplehub.local',
    ]);
    $this->hrUser->assignRole('hr-admin');

    $this->employee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-2026-001',
        'full_name' => 'Dimas Pratama',
        'gender' => Gender::MALE,
        'birth_date' => '1992-05-12',
        'national_id' => '3171011205920002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'join_date' => CarbonImmutable::now()->subYears(2),
        'resign_date' => CarbonImmutable::now()->addDays(14),
    ]);

    $this->empUser = User::factory()->create([
        'employee_id' => $this->employee->id,
        'name' => 'Dimas Pratama',
        'email' => 'dimas.pratama@peoplehub.local',
    ]);
    $this->empUser->assignRole('employee');

    // Karyawan lain untuk uji otorisasi IDOR
    $this->otherEmployee = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-2026-002',
        'full_name' => 'Rina Wijaya',
        'gender' => Gender::FEMALE,
        'birth_date' => '1994-08-20',
        'national_id' => '3171012008940003',
        'employment_status' => EmploymentStatus::PERMANENT,
        'status' => EmployeeStatus::ACTIVE,
        'join_date' => CarbonImmutable::now()->subYear(),
    ]);

    $this->otherUser = User::factory()->create([
        'employee_id' => $this->otherEmployee->id,
        'name' => 'Rina Wijaya',
        'email' => 'rina.wijaya@peoplehub.local',
    ]);
    $this->otherUser->assignRole('employee');
});

it('allows HR admin to view exit interview index', function () {
    $response = $this->actingAs($this->hrUser)->get(route('exit-interviews.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('ExitInterview/Index'));
});

it('allows HR admin to view exit interview create page', function () {
    $response = $this->actingAs($this->hrUser)->get(route('exit-interviews.create'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('ExitInterview/Create'));
});

it('forbids regular employee from viewing create page', function () {
    $response = $this->actingAs($this->empUser)->get(route('exit-interviews.create'));
    $response->assertForbidden();
});

it('allows HR admin to schedule a new exit interview', function () {
    $payload = [
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->addDays(7)->toDateString(),
        'interviewer_id' => $this->hrUser->id,
        'destination_company' => 'PT Global Fintek Nusantara',
        'new_position' => 'Lead Software Engineer',
    ];

    $response = $this->actingAs($this->hrUser)->post(route('exit-interviews.store'), $payload);
    $response->assertSessionHasNoErrors();

    $interview = ExitInterview::where('employee_id', $this->employee->id)->first();
    expect($interview)->not->toBeNull();
    expect($interview->status)->toBe(ExitInterviewStatus::SCHEDULED);
    expect($interview->destination_company)->toBe('PT Global Fintek Nusantara');

    $response->assertRedirect(route('exit-interviews.show', $interview->uuid));
});

it('prevents scheduling duplicate active exit interview for the same employee', function () {
    ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SCHEDULED,
    ]);

    $payload = [
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->addDays(5)->toDateString(),
    ];

    $response = $this->actingAs($this->hrUser)->post(route('exit-interviews.store'), $payload);
    $response->assertSessionHasErrors('employee_id');
});

it('allows employee to view their own exit interview fill page', function () {
    $interview = ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SCHEDULED,
    ]);

    $response = $this->actingAs($this->empUser)->get(route('exit-interviews.fill', $interview->uuid));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('ExitInterview/Fill'));
});

it('forbids other employees from accessing another employee exit interview (anti-IDOR)', function () {
    $interview = ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SCHEDULED,
    ]);

    $response = $this->actingAs($this->otherUser)->get(route('exit-interviews.fill', $interview->uuid));
    $response->assertForbidden();

    $showResponse = $this->actingAs($this->otherUser)->get(route('exit-interviews.show', $interview->uuid));
    $showResponse->assertForbidden();
});

it('allows employee to submit their exit interview questionnaire', function () {
    $interview = ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SCHEDULED,
    ]);

    $payload = [
        'primary_reason' => ExitReason::CAREER_GROWTH->value,
        'reason_details' => 'Mencari tantangan arsitektur sistem skala besar.',
        'destination_company' => 'PT Inovasi Digital Internasional',
        'new_position' => 'Staff Architect',
        'new_salary_increase_pct' => 35.5,
        'rating_role_clarity' => 4,
        'rating_work_environment' => 5,
        'rating_direct_supervisor' => 4,
        'rating_compensation' => 3,
        'rating_career_opportunity' => 3,
        'rating_overall_experience' => 4,
        'would_recommend' => true,
        'willing_to_rejoin' => true,
        'best_experience' => 'Budaya kerja yang sangat kolaboratif dan saling mendukung.',
        'improvement_suggestions' => 'Tingkatkan fleksibilitas jam kerja dan anggaran pelatihan eksternal.',
    ];

    $response = $this->actingAs($this->empUser)->post(route('exit-interviews.submit', $interview->uuid), $payload);
    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('exit-interviews.show', $interview->uuid));

    $interview->refresh();
    expect($interview->status)->toBe(ExitInterviewStatus::SUBMITTED);
    expect($interview->primary_reason)->toBe(ExitReason::CAREER_GROWTH);
    expect($interview->average_rating)->toBe(3.8);
    expect($interview->would_recommend)->toBeTrue();
    expect($interview->willing_to_rejoin)->toBeTrue();
});

it('validates required primary reason when submitting exit interview', function () {
    $interview = ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SCHEDULED,
    ]);

    $payload = [
        'primary_reason' => '',
    ];

    $response = $this->actingAs($this->empUser)->post(route('exit-interviews.submit', $interview->uuid), $payload);
    $response->assertSessionHasErrors('primary_reason');
});

it('allows HR admin to complete exit interview with notes and preventable status', function () {
    $interview = ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SUBMITTED,
        'primary_reason' => ExitReason::COMPENSATION,
        'rating_compensation' => 2,
    ]);

    $payload = [
        'hr_interview_notes' => 'Karyawan menyampaikan penawaran di luar naik 40%. Manajemen menyarankan penyesuaian salary band.',
        'turnover_risk_mitigation' => 'Review benchmark gaji level Senior Software Engineer pada Q3.',
        'is_preventable' => true,
    ];

    $response = $this->actingAs($this->hrUser)->post(route('exit-interviews.complete', $interview->uuid), $payload);
    $response->assertSessionHasNoErrors();

    $interview->refresh();
    expect($interview->status)->toBe(ExitInterviewStatus::COMPLETED);
    expect($interview->interviewer_id)->toBe($this->hrUser->id);
    expect($interview->is_preventable)->toBeTrue();
    expect($interview->completed_at)->not->toBeNull();
});

it('allows HR admin to view exit interview analytics dashboard with accurate aggregations', function () {
    // 1st interview: Preventable, Career Growth, High rating
    ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::COMPLETED,
        'primary_reason' => ExitReason::CAREER_GROWTH,
        'is_preventable' => true,
        'willing_to_rejoin' => true,
        'would_recommend' => true,
        'rating_role_clarity' => 5,
        'rating_work_environment' => 4,
        'rating_direct_supervisor' => 5,
        'rating_compensation' => 4,
        'rating_career_opportunity' => 3,
        'rating_overall_experience' => 4,
    ]);

    // 2nd interview: Unpreventable, Relocation Personal
    ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->otherEmployee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::COMPLETED,
        'primary_reason' => ExitReason::RELOCATION_PERSONAL,
        'is_preventable' => false,
        'willing_to_rejoin' => true,
        'would_recommend' => true,
        'rating_role_clarity' => 4,
        'rating_work_environment' => 4,
        'rating_direct_supervisor' => 4,
        'rating_compensation' => 4,
        'rating_career_opportunity' => 4,
        'rating_overall_experience' => 4,
    ]);

    $response = $this->actingAs($this->hrUser)->get(route('exit-interviews.analytics'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('ExitInterview/Analytics')
        ->where('analytics.total_interviews', 2)
        ->where('analytics.completed_count', 2)
        ->where('analytics.preventable_count', 1)
        ->where('analytics.preventable_pct', fn ($val) => (float) $val === 50.0)
        ->where('analytics.willing_to_rejoin_pct', fn ($val) => (float) $val === 100.0)
        ->where('analytics.would_recommend_pct', fn ($val) => (float) $val === 100.0)
    );
});

it('filters exit interviews by status and reason on index', function () {
    ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->employee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::COMPLETED,
        'primary_reason' => ExitReason::CAREER_GROWTH,
    ]);

    ExitInterview::create([
        'company_id' => $this->company->id,
        'employee_id' => $this->otherEmployee->id,
        'interview_date' => CarbonImmutable::now()->toDateString(),
        'status' => ExitInterviewStatus::SCHEDULED,
        'primary_reason' => null,
    ]);

    $response = $this->actingAs($this->hrUser)->get(route('exit-interviews.index', [
        'status' => ExitInterviewStatus::COMPLETED->value,
    ]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->where('interviews.total', 1)
        ->where('interviews.data.0.status', ExitInterviewStatus::COMPLETED->value)
    );
});
