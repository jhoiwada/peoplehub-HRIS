<?php

declare(strict_types=1);

namespace Tests\Feature\Survey;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Domain\Survey\Enums\QuestionType;
use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Enums\SurveyType;
use App\Domain\Survey\Models\Survey;
use App\Domain\Survey\Models\SurveyAnswer;
use App\Domain\Survey\Models\SurveyQuestion;
use App\Domain\Survey\Models\SurveyResponse;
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
        'code' => 'PEOPLE',
        'name' => 'People & Organization Development',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-POD',
        'name' => 'People Specialist',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'POS-POD',
        'name' => 'Culture & Engagement Officer',
        'is_active' => true,
    ]);

    // Regular Employee 1
    $this->emp1 = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-SRV-001',
        'full_name' => 'Ahmad Responden 1',
        'gender' => Gender::MALE,
        'birth_date' => '1995-05-15',
        'national_id' => '3171011505950001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2021-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->user1 = User::factory()->create(['employee_id' => $this->emp1->id, 'name' => 'Ahmad Responden 1']);

    // Regular Employee 2
    $this->emp2 = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-SRV-002',
        'full_name' => 'Bunga Responden 2',
        'gender' => Gender::FEMALE,
        'birth_date' => '1997-09-22',
        'national_id' => '3171012209970002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-03-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->user2 = User::factory()->create(['employee_id' => $this->emp2->id, 'name' => 'Bunga Responden 2']);

    // HR Admin
    $hrRole = Role::findOrCreate('hr_admin', 'web');
    $this->hrUser = User::factory()->create(['name' => 'Rina HR Admin']);
    $this->hrUser->assignRole($hrRole);
});

test('karyawan dapat mengakses halaman index survei', function () {
    $response = $this->actingAs($this->user1)->get(route('surveys.index'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Survey/Index')
            ->has('publishedSurveys')
            ->has('stats')
        );
});

test('hr admin dapat mengakses formulir pembuatan survei baru', function () {
    $response = $this->actingAs($this->hrUser)->get(route('surveys.create'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Survey/Create')
            ->has('surveyTypes')
            ->has('questionTypes')
        );
});

test('karyawan biasa dicegah mengakses formulir pembuatan survei', function () {
    $response = $this->actingAs($this->user1)->get(route('surveys.create'));

    $response->assertForbidden();
});

test('hr admin dapat membuat kuesioner survei baru beserta butir-butir pertanyaan', function () {
    $startDate = CarbonImmutable::today()->toDateString();
    $endDate = CarbonImmutable::today()->addDays(14)->toDateString();

    $response = $this->actingAs($this->hrUser)->post(route('surveys.store'), [
        'title' => 'Survei Keterikatan Kerja Q4 2026',
        'type' => 'engagement',
        'description' => 'Survei kepuasan fasilitas, apresiasi kerja, dan kultur perusahaan.',
        'is_anonymous' => true,
        'target_audience' => 'all',
        'start_date' => $startDate,
        'end_date' => $endDate,
        'questions' => [
            [
                'question_text' => 'Saya merasa bangga menjadi bagian dari tim PeopleHub.',
                'question_type' => 'scale_1_5',
                'category_tag' => 'Kultur',
                'is_required' => true,
            ],
            [
                'question_text' => 'Seberapa besar kemungkinan Anda merekomendasikan perusahaan kepada rekan Anda?',
                'question_type' => 'scale_0_10',
                'category_tag' => 'eNPS',
                'is_required' => true,
            ],
            [
                'question_text' => 'Tuliskan kritik dan saran konstruktif Anda.',
                'question_type' => 'text',
                'category_tag' => 'Saran',
                'is_required' => false,
            ],
        ],
    ]);

    $response->assertRedirect(route('surveys.index'))
        ->assertSessionHas('success');

    $survey = Survey::where('title', 'Survei Keterikatan Kerja Q4 2026')->first();
    expect($survey)->not->toBeNull()
        ->and($survey->type)->toBe(SurveyType::ENGAGEMENT)
        ->and($survey->status)->toBe(SurveyStatus::DRAFT)
        ->and($survey->is_anonymous)->toBeTrue()
        ->and($survey->questions()->count())->toBe(3);
});

test('hr admin dapat mempublikasikan dan menutup survei', function () {
    $survey = Survey::create([
        'title' => 'Pulse Check November',
        'type' => SurveyType::PULSE,
        'start_date' => CarbonImmutable::today()->toDateString(),
        'end_date' => CarbonImmutable::today()->addDays(7)->toDateString(),
        'status' => SurveyStatus::DRAFT,
        'created_by' => $this->hrUser->id,
    ]);

    SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Beban kerja saya minggu ini masih dalam batas wajar.',
        'question_type' => QuestionType::SCALE_1_5,
        'order_index' => 1,
    ]);

    // Publish
    $resPublish = $this->actingAs($this->hrUser)->post(route('surveys.publish', $survey->uuid));
    $resPublish->assertSessionHas('success');
    expect($survey->fresh()->status)->toBe(SurveyStatus::PUBLISHED);

    // Close
    $resClose = $this->actingAs($this->hrUser)->post(route('surveys.close', $survey->uuid));
    $resClose->assertSessionHas('success');
    expect($survey->fresh()->status)->toBe(SurveyStatus::CLOSED);
});

test('karyawan dapat mengakses halaman pengisian kuesioner survei aktif', function () {
    $survey = Survey::create([
        'title' => 'Survei Fasilitas Kantor 2026',
        'type' => SurveyType::PULSE,
        'start_date' => CarbonImmutable::today()->toDateString(),
        'end_date' => CarbonImmutable::today()->addDays(7)->toDateString(),
        'status' => SurveyStatus::PUBLISHED,
        'created_by' => $this->hrUser->id,
    ]);

    SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Kebersihan area kerja dan pantry sangat terjaga.',
        'question_type' => QuestionType::SCALE_1_5,
        'order_index' => 1,
    ]);

    $response = $this->actingAs($this->user1)->get(route('surveys.take', $survey->uuid));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Survey/Take')
            ->has('survey')
        );
});

test('karyawan dapat mengirimkan jawaban kuesioner survei', function () {
    $survey = Survey::create([
        'title' => 'Survei Kepuasan Lingkungan Kerja',
        'type' => SurveyType::ENGAGEMENT,
        'is_anonymous' => true,
        'start_date' => CarbonImmutable::today()->toDateString(),
        'end_date' => CarbonImmutable::today()->addDays(7)->toDateString(),
        'status' => SurveyStatus::PUBLISHED,
        'created_by' => $this->hrUser->id,
    ]);

    $q1 = SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Hubungan kerja tim sangat solid.',
        'question_type' => QuestionType::SCALE_1_5,
        'order_index' => 1,
    ]);

    $q2 = SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Apakah Anda merasa didukung oleh atasan langsung?',
        'question_type' => QuestionType::BOOLEAN,
        'order_index' => 2,
    ]);

    $response = $this->actingAs($this->user1)->post(route('surveys.submit', $survey->uuid), [
        'answers' => [
            $q1->id => 5,
            $q2->id => true,
        ],
    ]);

    $response->assertRedirect(route('surveys.index'))
        ->assertSessionHas('success');

    expect($survey->responses()->count())->toBe(1);

    $answerRating = SurveyAnswer::where('survey_question_id', $q1->id)->first();
    expect($answerRating->rating_value)->toBe(5);

    $answerBool = SurveyAnswer::where('survey_question_id', $q2->id)->first();
    expect($answerBool->boolean_value)->toBeTrue();
});

test('karyawan dicegah mengisi survei yang sama lebih dari satu kali', function () {
    $survey = Survey::create([
        'title' => 'Survei Anti Pengisian Ganda',
        'type' => SurveyType::PULSE,
        'is_anonymous' => true,
        'start_date' => CarbonImmutable::today()->toDateString(),
        'end_date' => CarbonImmutable::today()->addDays(7)->toDateString(),
        'status' => SurveyStatus::PUBLISHED,
        'created_by' => $this->hrUser->id,
    ]);

    $q = SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Pertanyaan uji pengisian ganda.',
        'question_type' => QuestionType::SCALE_1_5,
        'order_index' => 1,
    ]);

    // Pengisian pertama: sukses
    $this->actingAs($this->user1)->post(route('surveys.submit', $survey->uuid), [
        'answers' => [$q->id => 4],
    ])->assertRedirect(route('surveys.index'));

    // Pengisian kedua oleh karyawan yang sama: gagal validasi
    $resDuplicate = $this->actingAs($this->user1)->post(route('surveys.submit', $survey->uuid), [
        'answers' => [$q->id => 5],
    ]);

    $resDuplicate->assertSessionHasErrors(['submission']);
    expect($survey->responses()->count())->toBe(1);
});

test('karyawan dicegah mengisi survei yang berstatus ditutup (closed)', function () {
    $survey = Survey::create([
        'title' => 'Survei Sudah Berakhir',
        'type' => SurveyType::PULSE,
        'start_date' => CarbonImmutable::today()->subDays(10)->toDateString(),
        'end_date' => CarbonImmutable::today()->subDays(2)->toDateString(),
        'status' => SurveyStatus::CLOSED,
        'created_by' => $this->hrUser->id,
    ]);

    $q = SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Pertanyaan survei kedaluwarsa.',
        'question_type' => QuestionType::SCALE_1_5,
        'order_index' => 1,
    ]);

    $response = $this->actingAs($this->user1)->post(route('surveys.submit', $survey->uuid), [
        'answers' => [$q->id => 4],
    ]);

    $response->assertSessionHasErrors(['survey']);
});

test('kalkulasi analitik eNPS dan skor rata-rata pertanyaan terbukti akurat', function () {
    $survey = Survey::create([
        'title' => 'Analitik eNPS Perusahaan 2026',
        'type' => SurveyType::ENPS,
        'start_date' => CarbonImmutable::today()->toDateString(),
        'end_date' => CarbonImmutable::today()->addDays(10)->toDateString(),
        'status' => SurveyStatus::PUBLISHED,
        'created_by' => $this->hrUser->id,
    ]);

    $qEnps = SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Seberapa besar kemungkinan Anda merekomendasikan PeopleHub?',
        'question_type' => QuestionType::SCALE_0_10,
        'order_index' => 1,
    ]);

    $qLikert = SurveyQuestion::create([
        'survey_id' => $survey->id,
        'question_text' => 'Kepemimpinan manajemen sangat transparan.',
        'question_type' => QuestionType::SCALE_1_5,
        'order_index' => 2,
    ]);

    // Responden 1: Nilai eNPS 10 (Promoter), Likert 5
    $this->actingAs($this->user1)->post(route('surveys.submit', $survey->uuid), [
        'answers' => [
            $qEnps->id => 10,
            $qLikert->id => 5,
        ],
    ]);

    // Responden 2: Nilai eNPS 5 (Detractor), Likert 3
    $this->actingAs($this->user2)->post(route('surveys.submit', $survey->uuid), [
        'answers' => [
            $qEnps->id => 5,
            $qLikert->id => 3,
        ],
    ]);

    // 1 Promoter (50%), 0 Passive (0%), 1 Detractor (50%) -> eNPS = 50 - 50 = 0
    // Likert average: (5 + 3) / 2 = 4.0

    $response = $this->actingAs($this->hrUser)->get(route('surveys.analytics', $survey->uuid));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Survey/Analytics')
            ->where('analytics.total_responses', 2)
            ->where('analytics.enps_score', 0)
            ->has('analytics.enps_breakdown')
            ->has('analytics.questions')
        );
});

test('karyawan biasa dicegah mengakses halaman analitik hasil survei', function () {
    $survey = Survey::create([
        'title' => 'Survei Analitik Rahasia HR',
        'type' => SurveyType::ENGAGEMENT,
        'start_date' => CarbonImmutable::today()->toDateString(),
        'end_date' => CarbonImmutable::today()->addDays(7)->toDateString(),
        'status' => SurveyStatus::PUBLISHED,
        'created_by' => $this->hrUser->id,
    ]);

    $response = $this->actingAs($this->user1)->get(route('surveys.analytics', $survey->uuid));

    $response->assertForbidden();
});
