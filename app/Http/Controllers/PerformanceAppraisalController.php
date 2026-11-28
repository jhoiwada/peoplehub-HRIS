<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Domain\Performance\Actions\InitiateEmployeeAppraisalAction;
use App\Domain\Performance\Actions\SubmitManagerReviewAction;
use App\Domain\Performance\Actions\SubmitSelfAppraisalAction;
use App\Domain\Performance\Enums\PeriodStatus;
use App\Domain\Performance\Models\AppraisalPeriod;
use App\Domain\Performance\Models\PerformanceAppraisal;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PerformanceAppraisalController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $employee && Employee::where('manager_id', $employee->id)->exists();
        $canManage = $isSuperAdmin || $isHrAdmin || $isManager;

        $myAppraisals = [];
        if ($employee) {
            $myAppraisals = PerformanceAppraisal::with(['period', 'manager'])
                ->where('employee_id', $employee->id)
                ->orderByDesc('created_at')
                ->paginate(10, ['*'], 'my_page')
                ->through(fn (PerformanceAppraisal $a) => $this->formatSummary($a));
        }

        $teamAppraisals = [];
        if ($canManage) {
            $query = PerformanceAppraisal::with(['period', 'employee.department', 'employee.position', 'manager'])
                ->orderByRaw("CASE WHEN status = 'manager_review' THEN 1 WHEN status = 'self_review' THEN 2 ELSE 3 END")
                ->orderByDesc('created_at');

            if (! $isSuperAdmin && ! $isHrAdmin && $employee) {
                // Manager hanya melihat bawahan langsungnya
                $query->where('manager_id', $employee->id);
            }

            $teamAppraisals = $query->paginate(10, ['*'], 'team_page')
                ->through(fn (PerformanceAppraisal $a) => $this->formatSummary($a, includeEmployee: true));
        }

        return Inertia::render('Performance/Index', [
            'myAppraisals' => $myAppraisals,
            'teamAppraisals' => $teamAppraisals,
            'canManage' => $canManage,
            'isHrAdmin' => $isSuperAdmin || $isHrAdmin,
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat menginisiasi lembar penilaian.');
        }

        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        // Buat atau ambil periode default jika belum ada
        $activePeriods = AppraisalPeriod::where('status', PeriodStatus::ACTIVE)->get();
        if ($activePeriods->isEmpty() && $companyId) {
            $now = CarbonImmutable::now();
            $period = AppraisalPeriod::create([
                'company_id' => $companyId,
                'name' => sprintf('Evaluasi Kinerja Semester %d %d', $now->month <= 6 ? 1 : 2, $now->year),
                'start_date' => $now->startOfMonth()->toDateString(),
                'end_date' => $now->addMonths(1)->endOfMonth()->toDateString(),
                'due_date' => $now->addMonths(1)->endOfMonth()->toDateString(),
                'status' => PeriodStatus::ACTIVE,
            ]);
            $activePeriods = collect([$period]);
        }

        $employees = Employee::where('status', EmployeeStatus::ACTIVE)
            ->with(['department', 'position', 'manager'])
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'employee_number', 'department_id', 'position_id', 'manager_id'])
            ->map(fn (Employee $e) => [
                'id' => $e->id,
                'full_name' => $e->full_name,
                'employee_number' => $e->employee_number,
                'department' => $e->department?->name ?? 'Divisi',
                'position' => $e->position?->name ?? 'Jabatan',
                'manager_name' => $e->manager?->full_name,
            ]);

        return Inertia::render('Performance/Create', [
            'periods' => $activePeriods->map(fn (AppraisalPeriod $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'due_date' => $p->due_date->format('d M Y'),
            ]),
            'employees' => $employees,
            'defaultKpis' => InitiateEmployeeAppraisalAction::DEFAULT_KPIS,
        ]);
    }

    public function store(Request $request, InitiateEmployeeAppraisalAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat menginisiasi lembar penilaian.');
        }

        $validated = $request->validate([
            'period_id' => ['required', 'exists:appraisal_periods,id'],
            'employee_id' => ['required', 'exists:employees,id'],
        ]);

        $period = AppraisalPeriod::findOrFail($validated['period_id']);
        $employee = Employee::findOrFail($validated['employee_id']);

        $action->execute($period, $employee);

        return redirect()->route('performance.index')
            ->with('success', 'Lembar evaluasi kinerja berhasil dibuat untuk '.$employee->full_name);
    }

    public function show(PerformanceAppraisal $performanceAppraisal, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $performanceAppraisal->employee_id === $employee->id;
        $isManager = $employee && $performanceAppraisal->manager_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! $isOwner && ! $isManager && ! $isSuperAdmin && ! $isHrAdmin) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat lembar penilaian ini.');
        }

        $performanceAppraisal->load([
            'period',
            'employee.department',
            'employee.position',
            'manager.position',
            'kpiItems',
        ]);

        return Inertia::render('Performance/Show', [
            'appraisal' => [
                'id' => $performanceAppraisal->id,
                'uuid' => $performanceAppraisal->uuid,
                'status' => $performanceAppraisal->status->value,
                'status_label' => $performanceAppraisal->status->label(),
                'status_variant' => $performanceAppraisal->status->badgeVariant(),
                'self_score' => $performanceAppraisal->self_score,
                'manager_score' => $performanceAppraisal->manager_score,
                'final_score' => $performanceAppraisal->final_score,
                'final_grade' => $performanceAppraisal->final_grade?->value,
                'final_grade_label' => $performanceAppraisal->final_grade?->label(),
                'self_notes' => $performanceAppraisal->self_notes,
                'manager_notes' => $performanceAppraisal->manager_notes,
                'completed_at' => $performanceAppraisal->completed_at?->format('d M Y, H:i'),
                'created_at' => $performanceAppraisal->created_at->format('d M Y'),
                'period' => [
                    'id' => $performanceAppraisal->period->id,
                    'name' => $performanceAppraisal->period->name,
                    'due_date' => $performanceAppraisal->period->due_date->format('d M Y'),
                ],
                'employee' => [
                    'id' => $performanceAppraisal->employee->id,
                    'full_name' => $performanceAppraisal->employee->full_name,
                    'employee_number' => $performanceAppraisal->employee->employee_number,
                    'department' => $performanceAppraisal->employee->department?->name ?? 'Divisi',
                    'position' => $performanceAppraisal->employee->position?->name ?? 'Jabatan',
                ],
                'manager' => $performanceAppraisal->manager ? [
                    'id' => $performanceAppraisal->manager->id,
                    'full_name' => $performanceAppraisal->manager->full_name,
                    'position' => $performanceAppraisal->manager->position?->name ?? 'Atasan',
                ] : null,
                'kpi_items' => $performanceAppraisal->kpiItems->map(fn ($k) => [
                    'id' => $k->id,
                    'uuid' => $k->uuid,
                    'title' => $k->title,
                    'description' => $k->description,
                    'weight' => $k->weight,
                    'target' => $k->target,
                    'achievement' => $k->achievement,
                    'self_rating' => $k->self_rating,
                    'manager_rating' => $k->manager_rating,
                    'comments' => $k->comments,
                ]),
            ],
            'isOwner' => $isOwner,
            'canReview' => $isManager || $isSuperAdmin || $isHrAdmin,
        ]);
    }

    public function submitSelf(
        PerformanceAppraisal $performanceAppraisal,
        Request $request,
        SubmitSelfAppraisalAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        if (! $employee || $performanceAppraisal->employee_id !== $employee->id) {
            abort(403, 'Hanya karyawan pemilik lembar evaluasi yang dapat mengisi Self-Review.');
        }

        $validated = $request->validate([
            'items' => ['required', 'array'],
            'items.*.self_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'items.*.achievement' => ['nullable', 'string', 'max:1000'],
            'self_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $action->execute($performanceAppraisal, $validated['items'], $validated['self_notes'] ?? null);

        return redirect()->back()->with('success', 'Self-review Anda berhasil disimpan dan diteruskan ke atasan langsung.');
    }

    public function submitReview(
        PerformanceAppraisal $performanceAppraisal,
        Request $request,
        SubmitManagerReviewAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isManager = $employee && $performanceAppraisal->manager_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! $isManager && ! $isSuperAdmin && ! $isHrAdmin) {
            abort(403, 'Anda tidak berwenang untuk memberikan penilaian atasan.');
        }

        $validated = $request->validate([
            'items' => ['required', 'array'],
            'items.*.manager_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'items.*.comments' => ['nullable', 'string', 'max:1000'],
            'manager_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $reviewer = $employee ?? Employee::first();

        $action->execute($performanceAppraisal, $reviewer, $validated['items'], $validated['manager_notes'] ?? null);

        return redirect()->back()->with('success', 'Penilaian kinerja berhasil difinalisasi dengan kalkulasi skor akhir otomatis.');
    }

    private function formatSummary(PerformanceAppraisal $a, bool $includeEmployee = false): array
    {
        $data = [
            'id' => $a->id,
            'uuid' => $a->uuid,
            'period_name' => $a->period?->name ?? 'Periode',
            'status' => $a->status->value,
            'status_label' => $a->status->label(),
            'status_variant' => $a->status->badgeVariant(),
            'final_score' => $a->final_score,
            'final_grade' => $a->final_grade?->value,
            'due_date' => $a->period?->due_date?->format('d M Y'),
            'manager_name' => $a->manager?->full_name,
        ];

        if ($includeEmployee) {
            $data['employee'] = [
                'id' => $a->employee->id,
                'full_name' => $a->employee->full_name,
                'employee_number' => $a->employee->employee_number,
                'department' => $a->employee->department?->name ?? 'Divisi',
                'position' => $a->employee->position?->name ?? 'Jabatan',
            ];
        }

        return $data;
    }
}
