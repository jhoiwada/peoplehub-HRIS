<?php

declare(strict_types=1);

namespace App\Http\Controllers\Survey;

use App\Domain\Survey\Actions\CalculateSurveyAnalyticsAction;
use App\Domain\Survey\Actions\CloseSurveyAction;
use App\Domain\Survey\Actions\CreateSurveyAction;
use App\Domain\Survey\Actions\PublishSurveyAction;
use App\Domain\Survey\Actions\SubmitSurveyResponseAction;
use App\Domain\Survey\Enums\QuestionType;
use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Enums\SurveyType;
use App\Domain\Survey\Models\Survey;
use App\Domain\Survey\Models\SurveyResponse;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeSurveyController extends Controller
{
    /**
     * Display surveys index for employees and HR admins.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isHrAdmin = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage')
            || $user->can('attendance.manage');

        $identifier = $employee ? (string) $employee->id : (string) $user->id;

        // Surveys available to take (published)
        $publishedSurveys = Survey::withCount('questions', 'responses')
            ->where('status', SurveyStatus::PUBLISHED)
            ->orderBy('end_date', 'asc')
            ->get()
            ->map(function (Survey $s) use ($identifier) {
                $hash = hash('sha256', "{$s->id}-{$identifier}-ph-survey-salt");
                $hasTaken = SurveyResponse::where('survey_id', $s->id)->where('submission_hash', $hash)->exists();

                return [
                    'id' => $s->id,
                    'uuid' => $s->uuid,
                    'title' => $s->title,
                    'type' => $s->type->value,
                    'type_label' => $s->type->label(),
                    'type_color' => $s->type->badgeColor(),
                    'description' => $s->description,
                    'is_anonymous' => $s->is_anonymous,
                    'start_date' => $s->start_date->translatedFormat('d M Y'),
                    'end_date' => $s->end_date->translatedFormat('d M Y'),
                    'is_active' => $s->isActive(),
                    'has_taken' => $hasTaken,
                    'questions_count' => $s->questions_count,
                    'responses_count' => $s->responses_count,
                ];
            });

        $allManagedSurveys = [];
        if ($isHrAdmin) {
            $allManagedSurveys = Survey::withCount('questions', 'responses')
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Survey $s) => [
                    'id' => $s->id,
                    'uuid' => $s->uuid,
                    'title' => $s->title,
                    'type' => $s->type->value,
                    'type_label' => $s->type->label(),
                    'type_color' => $s->type->badgeColor(),
                    'status' => $s->status->value,
                    'status_label' => $s->status->label(),
                    'status_color' => $s->status->color(),
                    'is_anonymous' => $s->is_anonymous,
                    'start_date' => $s->start_date->translatedFormat('d M Y'),
                    'end_date' => $s->end_date->translatedFormat('d M Y'),
                    'questions_count' => $s->questions_count,
                    'responses_count' => $s->responses_count,
                    'is_active' => $s->isActive(),
                ]);
        }

        $stats = [
            'active_surveys_count' => Survey::where('status', SurveyStatus::PUBLISHED)->count(),
            'total_responses_count' => SurveyResponse::count(),
            'my_participations_count' => SurveyResponse::where(function ($q) use ($employee, $user, $identifier) {
                if ($employee) {
                    $q->where('employee_id', $employee->id);
                }
                $q->orWhere('submission_hash', 'like', "%{$identifier}%");
            })->count(),
        ];

        return Inertia::render('Survey/Index', [
            'publishedSurveys' => $publishedSurveys,
            'allManagedSurveys' => $allManagedSurveys,
            'stats' => $stats,
            'isHrAdmin' => $isHrAdmin,
        ]);
    }

    /**
     * Show survey creation builder.
     */
    public function create(Request $request): Response
    {
        $user = $request->user();
        if (! $user->hasRole(['super_admin', 'hr_admin']) && ! $user->can('hr.manage')) {
            abort(403, 'Hanya HR Admin yang dapat membuat kuesioner survei.');
        }

        return Inertia::render('Survey/Create', [
            'surveyTypes' => collect(SurveyType::cases())->map(fn (SurveyType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ]),
            'questionTypes' => collect(QuestionType::cases())->map(fn (QuestionType $qt) => [
                'value' => $qt->value,
                'label' => $qt->label(),
            ]),
        ]);
    }

    /**
     * Store newly created survey.
     */
    public function store(Request $request, CreateSurveyAction $action): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasRole(['super_admin', 'hr_admin']) && ! $user->can('hr.manage')) {
            abort(403, 'Hanya HR Admin yang dapat membuat kuesioner survei.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'type' => ['required', 'string', Rule::in(array_column(SurveyType::cases(), 'value'))],
            'description' => ['nullable', 'string', 'max:2000'],
            'is_anonymous' => ['nullable', 'boolean'],
            'target_audience' => ['nullable', 'string', Rule::in(['all', 'department', 'branch'])],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.question_text' => ['required', 'string', 'max:1000'],
            'questions.*.question_type' => ['required', 'string', Rule::in(array_column(QuestionType::cases(), 'value'))],
            'questions.*.category_tag' => ['nullable', 'string', 'max:50'],
            'questions.*.is_required' => ['nullable', 'boolean'],
        ], [
            'title.required' => 'Judul survei kepuasan kerja wajib diisi.',
            'type.required' => 'Jenis kuesioner survei wajib dipilih.',
            'start_date.required' => 'Tanggal mulai survei wajib diisi.',
            'end_date.required' => 'Tanggal berakhir survei wajib diisi.',
            'questions.min' => 'Survei harus memiliki minimal 1 pertanyaan.',
            'questions.*.question_text.required' => 'Teks pertanyaan wajib diisi.',
        ]);

        $action->execute($user, $validated);

        return redirect()->route('surveys.index')->with('success', 'Kuesioner survei baru berhasil dirancang.');
    }

    /**
     * Display survey questionnaire form for employee to take.
     */
    public function take(Survey $survey, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;
        $identifier = $employee ? (string) $employee->id : (string) $user->id;

        $hash = hash('sha256', "{$survey->id}-{$identifier}-ph-survey-salt");
        $hasTaken = SurveyResponse::where('survey_id', $survey->id)->where('submission_hash', $hash)->exists();

        $survey->load(['questions']);

        return Inertia::render('Survey/Take', [
            'survey' => [
                'id' => $survey->id,
                'uuid' => $survey->uuid,
                'title' => $survey->title,
                'type' => $survey->type->value,
                'type_label' => $survey->type->label(),
                'type_color' => $survey->type->badgeColor(),
                'description' => $survey->description,
                'is_anonymous' => $survey->is_anonymous,
                'start_date' => $survey->start_date->translatedFormat('d M Y'),
                'end_date' => $survey->end_date->translatedFormat('d M Y'),
                'is_active' => $survey->isActive(),
                'status' => $survey->status->value,
                'has_taken' => $hasTaken,
                'questions' => $survey->questions->map(fn ($q) => [
                    'id' => $q->id,
                    'text' => $q->question_text,
                    'type' => $q->question_type->value,
                    'type_label' => $q->question_type->label(),
                    'category_tag' => $q->category_tag,
                    'is_required' => $q->is_required,
                ]),
            ],
        ]);
    }

    /**
     * Submit responses to survey.
     */
    public function submit(Survey $survey, Request $request, SubmitSurveyResponseAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'answers' => ['required', 'array'],
        ], [
            'answers.required' => 'Jawaban kuesioner wajib diisi.',
        ]);

        $action->execute($survey, $request->user()->employee, $request->user(), $validated['answers']);

        return redirect()->route('surveys.index')
            ->with('success', 'Terima kasih atas partisipasi Anda! Umpan balik Anda telah berhasil tersimpan secara aman.');
    }

    /**
     * Show survey analytics dashboard (HR Admin).
     */
    public function analytics(Survey $survey, Request $request, CalculateSurveyAnalyticsAction $action): Response
    {
        $user = $request->user();
        if (! $user->hasRole(['super_admin', 'hr_admin']) && ! $user->can('hr.manage')) {
            abort(403, 'Hanya HR Admin yang memiliki wewenang melihat analitik survei.');
        }

        $analytics = $action->execute($survey);

        return Inertia::render('Survey/Analytics', [
            'survey' => [
                'id' => $survey->id,
                'uuid' => $survey->uuid,
                'title' => $survey->title,
                'type' => $survey->type->value,
                'type_label' => $survey->type->label(),
                'type_color' => $survey->type->badgeColor(),
                'status' => $survey->status->value,
                'is_anonymous' => $survey->is_anonymous,
                'start_date' => $survey->start_date->translatedFormat('d M Y'),
                'end_date' => $survey->end_date->translatedFormat('d M Y'),
            ],
            'analytics' => $analytics,
        ]);
    }

    /**
     * Publish survey to active state.
     */
    public function publish(Survey $survey, PublishSurveyAction $action, Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasRole(['super_admin', 'hr_admin']) && ! $user->can('hr.manage')) {
            abort(403, 'Hanya HR Admin yang dapat mempublikasikan survei.');
        }

        $action->execute($survey);

        return back()->with('success', 'Kuesioner survei berhasil dipublikasikan dan aktif untuk diisi.');
    }

    /**
     * Close survey from accepting responses.
     */
    public function close(Survey $survey, CloseSurveyAction $action, Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasRole(['super_admin', 'hr_admin']) && ! $user->can('hr.manage')) {
            abort(403, 'Hanya HR Admin yang dapat menutup survei.');
        }

        $action->execute($survey);

        return back()->with('success', 'Kuesioner survei telah ditutup resmi.');
    }
}
