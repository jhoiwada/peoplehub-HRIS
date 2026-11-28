<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Overtime\Actions\ApproveOvertimeAction;
use App\Domain\Overtime\Actions\RejectOvertimeAction;
use App\Domain\Overtime\Actions\SubmitOvertimeAction;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Http\Requests\StoreOvertimeRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OvertimeController extends Controller
{
    /**
     * Display personal overtime list, monthly metrics, and pending approvals for managers.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee?->load('department', 'position', 'branch');
        $currentMonth = CarbonImmutable::now();
        $startOfMonth = $currentMonth->startOfMonth()->toDateString();
        $endOfMonth = $currentMonth->endOfMonth()->toDateString();

        $personalOvertimes = [];
        $monthlyStats = [
            'total_hours' => 0.0,
            'total_multiplier_hours' => 0.0,
            'approved_count' => 0,
        ];
        $pendingApprovals = [];

        $isHrOrSuper = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');
        $isManager = $employee && $employee->subordinates()->exists();
        $canApprove = $isHrOrSuper || $isManager;

        if ($employee) {
            // Personal overtimes
            $overtimeQuery = Overtime::where('employee_id', $employee->id);

            $monthOvertimes = (clone $overtimeQuery)
                ->whereBetween('date', [$startOfMonth, $endOfMonth])
                ->where('status', OvertimeStatus::APPROVED)
                ->get();

            $totalMinutes = $monthOvertimes->sum('duration_minutes');
            $monthlyStats = [
                'total_hours' => round($totalMinutes / 60, 1),
                'total_multiplier_hours' => round($monthOvertimes->sum('multiplier_hours'), 2),
                'approved_count' => $monthOvertimes->count(),
            ];

            $personalOvertimes = $overtimeQuery->orderByDesc('date')
                ->limit(30)
                ->get()
                ->map(fn (Overtime $ot) => [
                    'id' => $ot->id,
                    'uuid' => $ot->uuid,
                    'date' => $ot->date->format('Y-m-d'),
                    'formatted_date' => $ot->date->translatedFormat('d M Y'),
                    'day_name' => $ot->date->translatedFormat('l'),
                    'start_time' => substr($ot->start_time, 0, 5),
                    'end_time' => substr($ot->end_time, 0, 5),
                    'duration_hours' => round($ot->duration_minutes / 60, 1),
                    'multiplier_hours' => (float) $ot->multiplier_hours,
                    'is_holiday' => $ot->is_holiday,
                    'compensation_label' => $ot->compensation_type->label(),
                    'reason' => $ot->reason,
                    'status' => $ot->status->value,
                    'status_label' => $ot->status->label(),
                    'rejection_reason' => $ot->rejection_reason,
                    'created_at' => $ot->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        // Pending approvals
        if ($canApprove) {
            $query = Overtime::with(['employee.department', 'employee.position'])
                ->where('status', OvertimeStatus::PENDING);

            if (! $isHrOrSuper && $isManager && $employee) {
                $subordinateIds = $employee->subordinates()->pluck('id');
                $query->whereIn('employee_id', $subordinateIds);
            }

            $pendingApprovals = $query->orderBy('created_at', 'asc')
                ->get()
                ->map(fn (Overtime $ot) => [
                    'id' => $ot->id,
                    'uuid' => $ot->uuid,
                    'employee_name' => $ot->employee->full_name,
                    'employee_number' => $ot->employee->employee_number,
                    'department' => $ot->employee->department?->name ?? '-',
                    'date' => $ot->date->format('Y-m-d'),
                    'formatted_date' => $ot->date->translatedFormat('d M Y'),
                    'start_time' => substr($ot->start_time, 0, 5),
                    'end_time' => substr($ot->end_time, 0, 5),
                    'duration_hours' => round($ot->duration_minutes / 60, 1),
                    'multiplier_hours' => (float) $ot->multiplier_hours,
                    'is_holiday' => $ot->is_holiday,
                    'reason' => $ot->reason,
                    'created_at' => $ot->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        return Inertia::render('Overtime/Index', [
            'employee' => $employee ? [
                'id' => $employee->id,
                'full_name' => $employee->full_name,
                'employee_number' => $employee->employee_number,
            ] : null,
            'personalOvertimes' => $personalOvertimes,
            'monthlyStats' => $monthlyStats,
            'pendingApprovals' => $pendingApprovals,
            'canApprove' => $canApprove,
        ]);
    }

    /**
     * Show form for creating a new overtime request (SPL).
     */
    public function create(): Response
    {
        return Inertia::render('Overtime/Create');
    }

    /**
     * Store a newly created overtime request.
     */
    public function store(StoreOvertimeRequest $request, SubmitOvertimeAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        $date = CarbonImmutable::parse($request->date);

        $action->execute(
            employee: $employee,
            date: $date,
            startTime: $request->start_time,
            endTime: $request->end_time,
            reason: $request->reason,
            compensationType: OvertimeCompensationType::from($request->compensation_type),
            isHoliday: $request->boolean('is_holiday', $date->isWeekend())
        );

        return redirect()->route('overtime.index')->with('success', 'Surat Perintah Lembur (SPL) berhasil diajukan.');
    }

    /**
     * Display details of an overtime request.
     */
    public function show(Request $request, Overtime $overtime): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $employee->id === $overtime->employee_id;
        $isManager = $employee && $overtime->employee->manager_id === $employee->id;
        $isHrOrSuper = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');

        if (! $isOwner && ! $isManager && ! $isHrOrSuper) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat rincian lembur ini.');
        }

        $overtime->load(['employee.department', 'employee.position', 'approver']);

        return Inertia::render('Overtime/Show', [
            'overtime' => [
                'id' => $overtime->id,
                'uuid' => $overtime->uuid,
                'employee_name' => $overtime->employee->full_name,
                'employee_number' => $overtime->employee->employee_number,
                'department' => $overtime->employee->department?->name ?? '-',
                'position' => $overtime->employee->position?->name ?? '-',
                'date' => $overtime->date->format('Y-m-d'),
                'formatted_date' => $overtime->date->translatedFormat('l, d F Y'),
                'start_time' => substr($overtime->start_time, 0, 5),
                'end_time' => substr($overtime->end_time, 0, 5),
                'duration_minutes' => $overtime->duration_minutes,
                'duration_hours' => round($overtime->duration_minutes / 60, 1),
                'multiplier_hours' => (float) $overtime->multiplier_hours,
                'is_holiday' => $overtime->is_holiday,
                'compensation_label' => $overtime->compensation_type->label(),
                'reason' => $overtime->reason,
                'status' => $overtime->status->value,
                'status_label' => $overtime->status->label(),
                'rejection_reason' => $overtime->rejection_reason,
                'approved_by_name' => $overtime->approver?->name,
                'approved_at' => $overtime->approved_at?->translatedFormat('d M Y H:i'),
                'created_at' => $overtime->created_at?->translatedFormat('d M Y H:i'),
            ],
            'canApprove' => ($isManager || $isHrOrSuper) && $overtime->status === OvertimeStatus::PENDING,
        ]);
    }

    /**
     * Approve overtime request.
     */
    public function approve(Overtime $overtime, ApproveOvertimeAction $action, Request $request): RedirectResponse
    {
        $action->execute($overtime, $request->user());

        return back()->with('success', 'Persetujuan lembur berhasil disimpan.');
    }

    /**
     * Reject overtime request.
     */
    public function reject(Overtime $overtime, RejectOvertimeAction $action, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan lembur wajib disertakan.',
            'reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($overtime, $request->user(), $validated['reason']);

        return back()->with('success', 'Pengajuan lembur telah ditolak.');
    }
}
