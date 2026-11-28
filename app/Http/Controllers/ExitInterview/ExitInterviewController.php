<?php

declare(strict_types=1);

namespace App\Http\Controllers\ExitInterview;

use App\Domain\Checklist\Models\EmployeeChecklist;
use App\Domain\Employee\Models\Employee;
use App\Domain\ExitInterview\Actions\CalculateExitInterviewAnalyticsAction;
use App\Domain\ExitInterview\Actions\CompleteExitInterviewAction;
use App\Domain\ExitInterview\Actions\CreateExitInterviewAction;
use App\Domain\ExitInterview\Actions\SubmitExitSurveyAction;
use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Enums\ExitReason;
use App\Domain\ExitInterview\Models\ExitInterview;
use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExitInterviewController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isHrOrAdmin = $user->hasAnyRole(['super-admin', 'hr-admin', 'hr-manager']);

        $query = ExitInterview::query()
            ->with(['employee.department', 'employee.position', 'interviewer'])
            ->latest('interview_date');

        if (! $isHrOrAdmin) {
            // Jika karyawan reguler, hanya tampilkan wawancara miliknya sendiri
            $employeeId = $user->employee?->id;
            $query->where('employee_id', $employeeId ?: 0);
        } else {
            // HR Filters
            if ($request->filled('status')) {
                $query->where('status', $request->input('status'));
            }
            if ($request->filled('reason')) {
                $query->where('primary_reason', $request->input('reason'));
            }
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->whereHas('employee', function ($q) use ($search) {
                    $q->where('full_name', 'ilike', "%{$search}%")
                        ->orWhere('employee_number', 'ilike', "%{$search}%");
                });
            }
        }

        $interviews = $query->paginate(15)->through(function (ExitInterview $item) {
            return [
                'id' => $item->id,
                'uuid' => $item->uuid,
                'employee_name' => $item->employee?->full_name ?? 'Karyawan',
                'employee_number' => $item->employee?->employee_number ?? '-',
                'department_name' => $item->employee?->department?->name ?? '-',
                'position_name' => $item->employee?->position?->name ?? '-',
                'interviewer_name' => $item->interviewer?->name,
                'status' => $item->status->value,
                'status_label' => $item->status->label(),
                'status_color' => $item->status->color(),
                'primary_reason' => $item->primary_reason?->value,
                'primary_reason_label' => $item->primary_reason?->label(),
                'primary_reason_color' => $item->primary_reason?->color(),
                'interview_date' => $item->interview_date?->format('d M Y'),
                'average_rating' => $item->average_rating,
                'is_preventable' => $item->is_preventable,
            ];
        });

        // ESS Interview milik user yang sedang login jika ada
        $myInterview = null;
        if ($user->employee) {
            $myRecord = ExitInterview::where('employee_id', $user->employee->id)
                ->latest()
                ->first();

            if ($myRecord) {
                $myInterview = [
                    'id' => $myRecord->id,
                    'uuid' => $myRecord->uuid,
                    'status' => $myRecord->status->value,
                    'status_label' => $myRecord->status->label(),
                    'status_color' => $myRecord->status->color(),
                    'interview_date' => $myRecord->interview_date?->format('d M Y'),
                    'average_rating' => $myRecord->average_rating,
                ];
            }
        }

        // Metrik Ringkasan untuk HR
        $metrics = [
            'total' => ExitInterview::count(),
            'scheduled' => ExitInterview::where('status', ExitInterviewStatus::SCHEDULED)->count(),
            'submitted' => ExitInterview::where('status', ExitInterviewStatus::SUBMITTED)->count(),
            'completed' => ExitInterview::where('status', ExitInterviewStatus::COMPLETED)->count(),
            'preventable' => ExitInterview::where('status', ExitInterviewStatus::COMPLETED)->where('is_preventable', true)->count(),
        ];

        return Inertia::render('ExitInterview/Index', [
            'interviews' => $interviews,
            'my_interview' => $myInterview,
            'metrics' => $metrics,
            'filters' => $request->only(['status', 'reason', 'search']),
            'statuses' => collect(ExitInterviewStatus::cases())->map(fn ($s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
            'reasons' => collect(ExitReason::cases())->map(fn ($r) => [
                'value' => $r->value,
                'label' => $r->label(),
            ]),
            'is_hr_or_admin' => $isHrOrAdmin,
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorizeAdmin($request->user());

        $employees = Employee::query()
            ->with(['department', 'position'])
            ->orderBy('full_name')
            ->get(['id', 'uuid', 'full_name', 'employee_number', 'department_id', 'position_id', 'resign_date'])
            ->map(function ($emp) {
                return [
                    'id' => $emp->id,
                    'name' => "{$emp->full_name} ({$emp->employee_number})",
                    'department' => $emp->department?->name ?? '-',
                    'position' => $emp->position?->name ?? '-',
                    'resign_date' => $emp->resign_date?->format('d M Y'),
                ];
            });

        $interviewers = User::whereHas('roles', fn ($q) => $q->whereIn('name', ['super-admin', 'hr-admin', 'hr-manager']))
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        $offboardingChecklists = EmployeeChecklist::where('type', 'offboarding')
            ->with('employee')
            ->latest()
            ->take(30)
            ->get()
            ->map(function ($chk) {
                return [
                    'id' => $chk->id,
                    'title' => "Offboarding - " . ($chk->employee?->full_name ?? 'Karyawan'),
                    'employee_id' => $chk->employee_id,
                ];
            });

        return Inertia::render('ExitInterview/Create', [
            'employees' => $employees,
            'interviewers' => $interviewers,
            'offboarding_checklists' => $offboardingChecklists,
        ]);
    }

    public function store(Request $request, CreateExitInterviewAction $action): RedirectResponse
    {
        $this->authorizeAdmin($request->user());

        $validated = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'interview_date' => 'required|date',
            'scheduled_at' => 'nullable|date',
            'interviewer_id' => 'nullable|exists:users,id',
            'offboarding_checklist_id' => 'nullable|exists:employee_checklists,id',
            'destination_company' => 'nullable|string|max:255',
            'new_position' => 'nullable|string|max:255',
        ]);

        $interview = $action->execute($validated, $request->user());

        return redirect()->route('exit-interviews.show', $interview->uuid)
            ->with('success', 'Jadwal wawancara keluar berhasil dibuat.');
    }

    public function show(Request $request, ExitInterview $exitInterview): Response
    {
        $user = $request->user();
        $this->authorizeView($user, $exitInterview);

        $exitInterview->load([
            'employee.department',
            'employee.position',
            'employee.branch',
            'interviewer',
            'offboardingChecklist',
        ]);

        $isHrOrAdmin = $user->hasAnyRole(['super-admin', 'hr-admin', 'hr-manager']);
        $isOwner = $user->employee && $user->employee->id === $exitInterview->employee_id;

        return Inertia::render('ExitInterview/Show', [
            'interview' => [
                'id' => $exitInterview->id,
                'uuid' => $exitInterview->uuid,
                'employee_id' => $exitInterview->employee_id,
                'employee_name' => $exitInterview->employee?->full_name ?? 'Karyawan',
                'employee_number' => $exitInterview->employee?->employee_number ?? '-',
                'department_name' => $exitInterview->employee?->department?->name ?? '-',
                'position_name' => $exitInterview->employee?->position?->name ?? '-',
                'branch_name' => $exitInterview->employee?->branch?->name ?? '-',
                'join_date' => $exitInterview->employee?->join_date?->format('d M Y'),
                'resign_date' => $exitInterview->employee?->resign_date?->format('d M Y'),
                'interviewer_name' => $exitInterview->interviewer?->name,
                'status' => $exitInterview->status->value,
                'status_label' => $exitInterview->status->label(),
                'status_color' => $exitInterview->status->color(),
                'primary_reason' => $exitInterview->primary_reason?->value,
                'primary_reason_label' => $exitInterview->primary_reason?->label(),
                'primary_reason_color' => $exitInterview->primary_reason?->color(),
                'interview_date' => $exitInterview->interview_date?->format('d M Y'),
                'scheduled_at' => $exitInterview->scheduled_at?->format('d M Y H:i'),
                'destination_company' => $exitInterview->destination_company,
                'new_position' => $exitInterview->new_position,
                'new_salary_increase_pct' => $exitInterview->new_salary_increase_pct,
                'rating_role_clarity' => $exitInterview->rating_role_clarity,
                'rating_work_environment' => $exitInterview->rating_work_environment,
                'rating_direct_supervisor' => $exitInterview->rating_direct_supervisor,
                'rating_compensation' => $exitInterview->rating_compensation,
                'rating_career_opportunity' => $exitInterview->rating_career_opportunity,
                'rating_overall_experience' => $exitInterview->rating_overall_experience,
                'average_rating' => $exitInterview->average_rating,
                'would_recommend' => $exitInterview->would_recommend,
                'willing_to_rejoin' => $exitInterview->willing_to_rejoin,
                'reason_details' => $exitInterview->reason_details,
                'best_experience' => $exitInterview->best_experience,
                'improvement_suggestions' => $exitInterview->improvement_suggestions,
                'hr_interview_notes' => $exitInterview->hr_interview_notes,
                'turnover_risk_mitigation' => $exitInterview->turnover_risk_mitigation,
                'is_preventable' => $exitInterview->is_preventable,
                'completed_at' => $exitInterview->completed_at?->format('d M Y H:i'),
                'offboarding_checklist_uuid' => $exitInterview->offboardingChecklist?->uuid,
            ],
            'is_hr_or_admin' => $isHrOrAdmin,
            'is_owner' => $isOwner,
        ]);
    }

    public function fill(Request $request, ExitInterview $exitInterview): Response|RedirectResponse
    {
        $user = $request->user();
        $this->authorizeView($user, $exitInterview);

        if ($exitInterview->status === ExitInterviewStatus::COMPLETED) {
            return redirect()->route('exit-interviews.show', $exitInterview->uuid)
                ->with('warning', 'Wawancara keluar ini telah diselesaikan.');
        }

        $exitInterview->load(['employee.department', 'employee.position']);

        $reasons = collect(ExitReason::cases())->map(fn ($r) => [
            'value' => $r->value,
            'label' => $r->label(),
        ]);

        return Inertia::render('ExitInterview/Fill', [
            'interview' => [
                'id' => $exitInterview->id,
                'uuid' => $exitInterview->uuid,
                'employee_name' => $exitInterview->employee?->full_name ?? 'Karyawan',
                'department_name' => $exitInterview->employee?->department?->name ?? '-',
                'position_name' => $exitInterview->employee?->position?->name ?? '-',
                'interview_date' => $exitInterview->interview_date?->format('d M Y'),
                'primary_reason' => $exitInterview->primary_reason?->value,
                'reason_details' => $exitInterview->reason_details,
                'destination_company' => $exitInterview->destination_company,
                'new_position' => $exitInterview->new_position,
                'new_salary_increase_pct' => $exitInterview->new_salary_increase_pct,
                'rating_role_clarity' => $exitInterview->rating_role_clarity,
                'rating_work_environment' => $exitInterview->rating_work_environment,
                'rating_direct_supervisor' => $exitInterview->rating_direct_supervisor,
                'rating_compensation' => $exitInterview->rating_compensation,
                'rating_career_opportunity' => $exitInterview->rating_career_opportunity,
                'rating_overall_experience' => $exitInterview->rating_overall_experience,
                'would_recommend' => $exitInterview->would_recommend,
                'willing_to_rejoin' => $exitInterview->willing_to_rejoin,
                'best_experience' => $exitInterview->best_experience,
                'improvement_suggestions' => $exitInterview->improvement_suggestions,
            ],
            'reasons' => $reasons,
        ]);
    }

    public function submitSurvey(Request $request, ExitInterview $exitInterview, SubmitExitSurveyAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'primary_reason' => 'required|string|in:' . implode(',', array_column(ExitReason::cases(), 'value')),
            'reason_details' => 'nullable|string|max:2000',
            'destination_company' => 'nullable|string|max:255',
            'new_position' => 'nullable|string|max:255',
            'new_salary_increase_pct' => 'nullable|numeric|min:0|max:1000',
            'rating_role_clarity' => 'nullable|integer|min:1|max:5',
            'rating_work_environment' => 'nullable|integer|min:1|max:5',
            'rating_direct_supervisor' => 'nullable|integer|min:1|max:5',
            'rating_compensation' => 'nullable|integer|min:1|max:5',
            'rating_career_opportunity' => 'nullable|integer|min:1|max:5',
            'rating_overall_experience' => 'nullable|integer|min:1|max:5',
            'would_recommend' => 'nullable|boolean',
            'willing_to_rejoin' => 'nullable|boolean',
            'best_experience' => 'nullable|string|max:2000',
            'improvement_suggestions' => 'nullable|string|max:2000',
        ]);

        $action->execute($exitInterview, $validated, $request->user());

        return redirect()->route('exit-interviews.show', $exitInterview->uuid)
            ->with('success', 'Kuesioner wawancara keluar berhasil disimpan dan diteruskan ke HR.');
    }

    public function complete(Request $request, ExitInterview $exitInterview, CompleteExitInterviewAction $action): RedirectResponse
    {
        $this->authorizeAdmin($request->user());

        $validated = $request->validate([
            'hr_interview_notes' => 'nullable|string|max:5000',
            'turnover_risk_mitigation' => 'nullable|string|max:2000',
            'is_preventable' => 'nullable|boolean',
        ]);

        $action->execute($exitInterview, $validated, $request->user());

        return redirect()->route('exit-interviews.show', $exitInterview->uuid)
            ->with('success', 'Wawancara keluar berhasil diselesaikan dan dicatat.');
    }

    public function analytics(Request $request, CalculateExitInterviewAnalyticsAction $action): Response
    {
        $this->authorizeAdmin($request->user());

        $year = $request->filled('year') ? (int) $request->input('year') : Carbon::now()->year;
        $companyId = $request->user()->employee?->company_id;

        $analytics = $action->execute($companyId, $year);

        return Inertia::render('ExitInterview/Analytics', [
            'analytics' => $analytics,
            'current_year' => $year,
            'available_years' => range(Carbon::now()->year - 3, Carbon::now()->year + 1),
        ]);
    }

    private function authorizeAdmin(User $user): void
    {
        if (! $user->hasAnyRole(['super-admin', 'hr-admin', 'hr-manager'])) {
            abort(403, 'Akses terbatas untuk Administrator HR.');
        }
    }

    private function authorizeView(User $user, ExitInterview $exitInterview): void
    {
        $isHrOrAdmin = $user->hasAnyRole(['super-admin', 'hr-admin', 'hr-manager']);
        $isOwner = $user->employee && $user->employee->id === $exitInterview->employee_id;

        if (! $isHrOrAdmin && ! $isOwner) {
            abort(403, 'Anda tidak memiliki hak untuk melihat data wawancara ini.');
        }
    }
}
