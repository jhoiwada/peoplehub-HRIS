<?php

declare(strict_types=1);

namespace App\Http\Controllers\Attendance;

use App\Domain\Attendance\Actions\ApproveShiftSwapAction;
use App\Domain\Attendance\Actions\AssignRosterScheduleAction;
use App\Domain\Attendance\Actions\RejectShiftSwapAction;
use App\Domain\Attendance\Actions\SubmitShiftSwapAction;
use App\Domain\Attendance\Enums\ShiftSwapStatus;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\ShiftSwapRequest;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Department;
use App\Http\Controllers\Controller;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShiftRosterController extends Controller
{
    /**
     * Display multi-branch shift roster matrix, personal shift schedules, and swap requests.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee?->load('department', 'position', 'branch');
        $companyId = $employee?->company_id ?? 1;

        $isHrOrSuper = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');
        $isManager = $employee && $employee->subordinates()->exists();
        $canManageRoster = $isHrOrSuper || $isManager;
        $canApproveSwap = $isHrOrSuper || $isManager;

        // Month parsing
        $monthParam = $request->query('month');
        $baseDate = $monthParam
            ? CarbonImmutable::createFromFormat('Y-m', $monthParam)->startOfMonth()
            : CarbonImmutable::now()->startOfMonth();

        $startOfMonth = $baseDate->startOfMonth();
        $endOfMonth = $baseDate->endOfMonth();
        $daysInMonthCount = $startOfMonth->daysInMonth;

        // Days list for matrix columns
        $days = [];
        for ($i = 1; $i <= $daysInMonthCount; $i++) {
            $dayDate = $startOfMonth->setDay($i);
            $days[] = [
                'day' => $i,
                'date' => $dayDate->toDateString(),
                'day_name' => $dayDate->translatedFormat('D'),
                'is_weekend' => $dayDate->isWeekend(),
            ];
        }

        // Filters
        $branchId = $request->query('branch_id') ? (int) $request->query('branch_id') : null;
        $departmentId = $request->query('department_id') ? (int) $request->query('department_id') : null;

        // Master datasets
        $branches = Branch::where('company_id', $companyId)->where('is_active', true)->get(['id', 'name', 'code']);
        $departments = Department::where('company_id', $companyId)->where('is_active', true)->get(['id', 'name', 'code']);
        
        $shiftsQuery = Shift::where('company_id', $companyId)->where('is_active', true);
        if ($branchId) {
            $shiftsQuery->where(function ($q) use ($branchId) {
                $q->whereNull('branch_id')->orWhere('branch_id', $branchId);
            });
        }
        $shifts = $shiftsQuery->get()->map(fn (Shift $s) => [
            'id' => $s->id,
            'code' => $s->code,
            'name' => $s->name,
            'color' => $s->color ?? '#4F46E5',
            'start_time' => substr($s->start_time, 0, 5),
            'end_time' => substr($s->end_time, 0, 5),
            'is_overnight' => $s->is_overnight,
            'branch_id' => $s->branch_id,
        ]);

        // Employees for matrix
        $employeesQuery = Employee::with(['department', 'position', 'branch'])
            ->where('company_id', $companyId)
            ->where('status', EmployeeStatus::ACTIVE);

        if ($branchId) {
            $employeesQuery->where('branch_id', $branchId);
        }
        if ($departmentId) {
            $employeesQuery->where('department_id', $departmentId);
        }
        if (! $isHrOrSuper && $isManager && ! $branchId && ! $departmentId && $employee) {
            $subordinateIds = $employee->subordinates()->pluck('id')->push($employee->id);
            $employeesQuery->whereIn('id', $subordinateIds);
        }

        $employeesList = $employeesQuery->orderBy('full_name')->limit(50)->get();
        $employeeIds = $employeesList->pluck('id')->all();

        // WorkSchedules for the month
        $schedules = WorkSchedule::with('shift')
            ->whereIn('employee_id', $employeeIds)
            ->whereBetween('date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
            ->get()
            ->groupBy('employee_id');

        $rosterMatrix = $employeesList->map(function (Employee $emp) use ($schedules, $days) {
            $empSchedules = $schedules->get($emp->id, collect())->keyBy(fn ($s) => $s->date->format('Y-m-d'));

            $dayMap = [];
            foreach ($days as $day) {
                $dateKey = $day['date'];
                $sched = $empSchedules->get($dateKey);

                $dayMap[$dateKey] = $sched ? [
                    'id' => $sched->id,
                    'is_off' => $sched->is_off,
                    'shift' => $sched->shift ? [
                        'id' => $sched->shift->id,
                        'code' => $sched->shift->code,
                        'name' => $sched->shift->name,
                        'color' => $sched->shift->color ?? '#4F46E5',
                        'start_time' => substr($sched->shift->start_time, 0, 5),
                        'end_time' => substr($sched->shift->end_time, 0, 5),
                    ] : null,
                ] : null;
            }

            return [
                'id' => $emp->id,
                'name' => $emp->full_name,
                'employee_number' => $emp->employee_number,
                'department' => $emp->department?->name ?? '-',
                'branch' => $emp->branch?->name ?? '-',
                'days' => $dayMap,
            ];
        });

        // Personal schedules for employee view
        $personalSchedules = [];
        $personalSwapRequests = [];
        $pendingApprovals = [];

        if ($employee) {
            $personalSchedules = WorkSchedule::with('shift')
                ->where('employee_id', $employee->id)
                ->whereBetween('date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
                ->orderBy('date')
                ->get()
                ->map(fn (WorkSchedule $ws) => [
                    'id' => $ws->id,
                    'date' => $ws->date->format('Y-m-d'),
                    'formatted_date' => $ws->date->translatedFormat('d M Y'),
                    'day_name' => $ws->date->translatedFormat('l'),
                    'is_off' => $ws->is_off,
                    'shift' => $ws->shift ? [
                        'id' => $ws->shift->id,
                        'code' => $ws->shift->code,
                        'name' => $ws->shift->name,
                        'color' => $ws->shift->color ?? '#4F46E5',
                        'start_time' => substr($ws->shift->start_time, 0, 5),
                        'end_time' => substr($ws->shift->end_time, 0, 5),
                    ] : null,
                ]);

            $personalSwapRequests = ShiftSwapRequest::with([
                'requester',
                'targetEmployee',
                'requesterSchedule.shift',
                'targetSchedule.shift',
                'approver',
            ])
                ->where(function ($q) use ($employee) {
                    $q->where('requester_id', $employee->id)
                        ->orWhere('target_employee_id', $employee->id);
                })
                ->orderByDesc('created_at')
                ->limit(30)
                ->get()
                ->map(fn (ShiftSwapRequest $sr) => [
                    'id' => $sr->id,
                    'uuid' => $sr->uuid,
                    'is_requester' => $sr->requester_id === $employee->id,
                    'requester_name' => $sr->requester->full_name,
                    'requester_date' => $sr->requesterSchedule->date->translatedFormat('d M Y'),
                    'requester_shift' => $sr->requesterSchedule->shift?->name ?? ($sr->requesterSchedule->is_off ? 'Libur' : '-'),
                    'target_name' => $sr->targetEmployee->full_name,
                    'target_date' => $sr->targetSchedule->date->translatedFormat('d M Y'),
                    'target_shift' => $sr->targetSchedule->shift?->name ?? ($sr->targetSchedule->is_off ? 'Libur' : '-'),
                    'reason' => $sr->reason,
                    'status' => $sr->status->value,
                    'status_label' => $sr->status->label(),
                    'status_color' => $sr->status->color(),
                    'rejection_reason' => $sr->rejection_reason,
                    'approved_by_name' => $sr->approver?->name,
                    'approved_at' => $sr->approved_at?->translatedFormat('d M Y H:i'),
                    'created_at' => $sr->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        // Approvals for managers & HR
        if ($canApproveSwap) {
            $approvalQuery = ShiftSwapRequest::with([
                'requester.department',
                'requester.position',
                'targetEmployee.department',
                'targetEmployee.position',
                'requesterSchedule.shift',
                'targetSchedule.shift',
            ])
                ->where('status', ShiftSwapStatus::PENDING);

            if (! $isHrOrSuper && $isManager && $employee) {
                $subordinateIds = $employee->subordinates()->pluck('id');
                $approvalQuery->where(function ($q) use ($subordinateIds) {
                    $q->whereIn('requester_id', $subordinateIds)
                        ->orWhereIn('target_employee_id', $subordinateIds);
                });
            }

            $pendingApprovals = $approvalQuery->orderBy('created_at', 'asc')
                ->get()
                ->map(fn (ShiftSwapRequest $sr) => [
                    'id' => $sr->id,
                    'uuid' => $sr->uuid,
                    'requester_name' => $sr->requester->full_name,
                    'requester_number' => $sr->requester->employee_number,
                    'requester_department' => $sr->requester->department?->name ?? '-',
                    'requester_date' => $sr->requesterSchedule->date->translatedFormat('d M Y'),
                    'requester_shift' => $sr->requesterSchedule->shift?->name ?? ($sr->requesterSchedule->is_off ? 'Libur' : '-'),
                    'target_name' => $sr->targetEmployee->full_name,
                    'target_number' => $sr->targetEmployee->employee_number,
                    'target_department' => $sr->targetEmployee->department?->name ?? '-',
                    'target_date' => $sr->targetSchedule->date->translatedFormat('d M Y'),
                    'target_shift' => $sr->targetSchedule->shift?->name ?? ($sr->targetSchedule->is_off ? 'Libur' : '-'),
                    'reason' => $sr->reason,
                    'status' => $sr->status->value,
                    'status_label' => $sr->status->label(),
                    'created_at' => $sr->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        return Inertia::render('Attendance/Roster/Index', [
            'branches' => $branches,
            'departments' => $departments,
            'shifts' => $shifts,
            'currentMonth' => $baseDate->format('Y-m'),
            'monthLabel' => $baseDate->translatedFormat('F Y'),
            'days' => $days,
            'rosterMatrix' => $rosterMatrix,
            'personalSchedules' => $personalSchedules,
            'personalSwapRequests' => $personalSwapRequests,
            'pendingApprovals' => $pendingApprovals,
            'canManageRoster' => $canManageRoster,
            'canApproveSwap' => $canApproveSwap,
            'filters' => [
                'branch_id' => $branchId,
                'department_id' => $departmentId,
                'month' => $baseDate->format('Y-m'),
            ],
        ]);
    }

    /**
     * Bulk assign shift roster schedules.
     */
    public function storeRoster(Request $request, AssignRosterScheduleAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'employee_ids' => ['required', 'array', 'min:1'],
            'employee_ids.*' => ['exists:employees,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'assignment_type' => ['required', 'string', 'in:fixed,rotating,off'],
            'shift_id' => ['nullable', 'exists:shifts,id'],
            'pattern' => ['nullable', 'array'],
        ], [
            'employee_ids.required' => 'Pilih minimal satu karyawan untuk penugasan roster.',
            'start_date.required' => 'Tanggal mulai wajib diisi.',
            'end_date.required' => 'Tanggal akhir wajib diisi.',
            'end_date.after_or_equal' => 'Tanggal akhir tidak boleh mendahului tanggal mulai.',
        ]);

        $startDate = CarbonImmutable::parse($validated['start_date']);
        $endDate = CarbonImmutable::parse($validated['end_date']);

        $fixedShiftId = null;
        $isOff = false;
        $pattern = null;

        if ($validated['assignment_type'] === 'fixed') {
            $fixedShiftId = $validated['shift_id'] ? (int) $validated['shift_id'] : null;
        } elseif ($validated['assignment_type'] === 'off') {
            $isOff = true;
        } elseif ($validated['assignment_type'] === 'rotating' && ! empty($validated['pattern'])) {
            $pattern = $validated['pattern'];
        }

        $totalAssigned = $action->execute(
            employeeIds: $validated['employee_ids'],
            startDate: $startDate,
            endDate: $endDate,
            fixedShiftId: $fixedShiftId,
            isOff: $isOff,
            pattern: $pattern
        );

        return back()->with('success', "Penugasan roster berhasil disimpan ({$totalAssigned} jadwal diperbarui).");
    }

    /**
     * Submit a shift swap request.
     */
    public function storeSwap(Request $request, SubmitShiftSwapAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Profil karyawan tidak ditemukan.');
        }

        $validated = $request->validate([
            'requester_schedule_id' => ['required', 'exists:work_schedules,id'],
            'target_employee_id' => ['required', 'exists:employees,id'],
            'target_schedule_id' => ['required', 'exists:work_schedules,id'],
            'reason' => ['required', 'string', 'max:500'],
        ], [
            'requester_schedule_id.required' => 'Pilih jadwal kerja Anda yang ingin ditukar.',
            'target_employee_id.required' => 'Pilih karyawan rekan kerja tujuan tukar shift.',
            'target_schedule_id.required' => 'Pilih jadwal kerja rekan yang ingin diambil.',
            'reason.required' => 'Alasan permohonan tukar shift wajib diisi.',
        ]);

        $action->execute($employee, $validated);

        return back()->with('success', 'Pengajuan tukar shift berhasil dikirim dan menunggu persetujuan atasan.');
    }

    /**
     * Approve a shift swap request.
     */
    public function approveSwap(ShiftSwapRequest $shiftSwap, ApproveShiftSwapAction $action, Request $request): RedirectResponse
    {
        $action->execute($shiftSwap, $request->user());

        return back()->with('success', 'Pengajuan tukar shift berhasil disetujui. Jadwal kerja kedua karyawan telah diperbarui.');
    }

    /**
     * Reject a shift swap request.
     */
    public function rejectSwap(ShiftSwapRequest $shiftSwap, RejectShiftSwapAction $action, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan permohonan tukar shift wajib diisi.',
            'reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($shiftSwap, $request->user(), $validated['reason']);

        return back()->with('success', 'Pengajuan tukar shift telah ditolak.');
    }

    /**
     * Store a new shift pattern.
     */
    public function storeShift(Request $request): RedirectResponse
    {
        $user = $request->user();
        $employee = $user->employee;
        $companyId = $employee?->company_id ?? 1;

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:100'],
            'branch_id' => ['nullable', 'exists:branches,id'],
            'color' => ['nullable', 'string', 'max:20'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i'],
            'is_overnight' => ['boolean'],
            'break_minutes' => ['nullable', 'integer', 'min:0'],
            'late_tolerance_min' => ['nullable', 'integer', 'min:0'],
        ]);

        Shift::create([
            'company_id' => $companyId,
            'branch_id' => $validated['branch_id'] ?? null,
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'color' => $validated['color'] ?? '#4F46E5',
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'is_overnight' => $validated['is_overnight'] ?? false,
            'break_minutes' => $validated['break_minutes'] ?? 60,
            'late_tolerance_min' => $validated['late_tolerance_min'] ?? 15,
            'early_leave_tolerance_min' => 0,
            'is_active' => true,
        ]);

        return back()->with('success', 'Master pola shift kerja baru berhasil ditambahkan.');
    }
}
