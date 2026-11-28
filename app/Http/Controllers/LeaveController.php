<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Leave\Actions\ApproveLeaveRequestAction;
use App\Domain\Leave\Actions\RejectLeaveRequestAction;
use App\Domain\Leave\Actions\SubmitLeaveRequestAction;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Leave\Models\LeaveType;
use App\Http\Requests\StoreLeaveRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeaveController extends Controller
{
    /**
     * Display employee leave dashboard, balances, personal history, and pending approvals.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee?->load('branch', 'company', 'position', 'department');
        $currentYear = CarbonImmutable::now()->year;

        $balances = [];
        $personalRequests = [];
        $pendingApprovals = [];

        $isHrOrSuper = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('leave.approve');
        $isManager = $employee && $employee->subordinates()->exists();
        $canApprove = $isHrOrSuper || $isManager;

        if ($employee) {
            // Balances for current year
            $balances = LeaveBalance::with('leaveType')
                ->where('employee_id', $employee->id)
                ->where('year', $currentYear)
                ->get()
                ->map(fn (LeaveBalance $b) => [
                    'id' => $b->id,
                    'leave_type_name' => $b->leaveType->name,
                    'leave_type_code' => $b->leaveType->code,
                    'year' => $b->year,
                    'allocated_days' => (float) $b->allocated_days,
                    'used_days' => (float) $b->used_days,
                    'remaining_days' => (float) $b->remaining_days,
                ]);

            // Personal leave history
            $personalRequests = LeaveRequest::with(['leaveType', 'approver'])
                ->where('employee_id', $employee->id)
                ->orderByDesc('created_at')
                ->limit(30)
                ->get()
                ->map(fn (LeaveRequest $r) => [
                    'id' => $r->id,
                    'uuid' => $r->uuid,
                    'leave_type_name' => $r->leaveType->name,
                    'start_date' => $r->start_date->format('Y-m-d'),
                    'end_date' => $r->end_date->format('Y-m-d'),
                    'formatted_period' => $r->start_date->translatedFormat('d M Y').' - '.$r->end_date->translatedFormat('d M Y'),
                    'total_days' => $r->total_days,
                    'reason' => $r->reason,
                    'status' => $r->status->value,
                    'status_label' => $r->status->label(),
                    'has_attachment' => ! empty($r->attachment_path),
                    'rejection_reason' => $r->rejection_reason,
                    'created_at' => $r->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        // Pending approvals for managers or HR admin
        if ($canApprove) {
            $query = LeaveRequest::with(['employee.department', 'employee.position', 'leaveType'])
                ->whereIn('status', [LeaveRequestStatus::PENDING, LeaveRequestStatus::APPROVED_BY_MANAGER]);

            if (! $isHrOrSuper && $isManager && $employee) {
                // Manager only sees direct subordinates' pending requests
                $subordinateIds = $employee->subordinates()->pluck('id');
                $query->whereIn('employee_id', $subordinateIds)
                    ->where('status', LeaveRequestStatus::PENDING);
            }

            $pendingApprovals = $query->orderBy('created_at', 'asc')
                ->get()
                ->map(fn (LeaveRequest $r) => [
                    'id' => $r->id,
                    'uuid' => $r->uuid,
                    'employee_name' => $r->employee->full_name,
                    'employee_number' => $r->employee->employee_number,
                    'department' => $r->employee->department?->name ?? '-',
                    'leave_type_name' => $r->leaveType->name,
                    'start_date' => $r->start_date->format('Y-m-d'),
                    'end_date' => $r->end_date->format('Y-m-d'),
                    'formatted_period' => $r->start_date->translatedFormat('d M Y').' - '.$r->end_date->translatedFormat('d M Y'),
                    'total_days' => $r->total_days,
                    'reason' => $r->reason,
                    'status' => $r->status->value,
                    'status_label' => $r->status->label(),
                    'created_at' => $r->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        return Inertia::render('Leave/Index', [
            'employee' => $employee ? [
                'id' => $employee->id,
                'full_name' => $employee->full_name,
                'employee_number' => $employee->employee_number,
            ] : null,
            'balances' => $balances,
            'personalRequests' => $personalRequests,
            'pendingApprovals' => $pendingApprovals,
            'canApprove' => $canApprove,
            'currentYear' => $currentYear,
        ]);
    }

    /**
     * Show form for creating a new leave request.
     */
    public function create(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;
        $companyId = $employee?->company_id ?? 1;
        $currentYear = CarbonImmutable::now()->year;

        $leaveTypes = LeaveType::where('company_id', $companyId)
            ->where('is_active', true)
            ->get()
            ->map(fn (LeaveType $lt) => [
                'id' => $lt->id,
                'code' => $lt->code,
                'name' => $lt->name,
                'days_allowed' => $lt->days_allowed,
                'is_paid' => $lt->is_paid,
                'requires_attachment' => $lt->requires_attachment,
                'deducts_annual_balance' => $lt->deducts_annual_balance,
            ]);

        $annualBalance = null;
        if ($employee) {
            $balance = LeaveBalance::where('employee_id', $employee->id)
                ->where('year', $currentYear)
                ->whereHas('leaveType', fn ($q) => $q->where('code', 'ANNUAL'))
                ->first();

            $annualBalance = $balance ? [
                'allocated_days' => (float) $balance->allocated_days,
                'used_days' => (float) $balance->used_days,
                'remaining_days' => (float) $balance->remaining_days,
            ] : null;
        }

        return Inertia::render('Leave/Create', [
            'leaveTypes' => $leaveTypes,
            'annualBalance' => $annualBalance,
        ]);
    }

    /**
     * Store a newly created leave request.
     */
    public function store(StoreLeaveRequest $request, SubmitLeaveRequestAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        $leaveType = LeaveType::findOrFail($request->leave_type_id);

        $attachmentPath = null;
        if ($request->hasFile('attachment')) {
            $attachmentPath = $request->file('attachment')->store('leave_attachments', 'public');
        }

        $action->execute(
            employee: $employee,
            leaveType: $leaveType,
            startDate: CarbonImmutable::parse($request->start_date),
            endDate: CarbonImmutable::parse($request->end_date),
            reason: $request->reason,
            attachmentPath: $attachmentPath,
            submittedByUser: $request->user()
        );

        return redirect()->route('leave.index')->with('success', 'Pengajuan cuti berhasil dikirim dan menunggu persetujuan atasan.');
    }

    /**
     * Display details of a leave request along with approval timeline.
     */
    public function show(Request $request, LeaveRequest $leaveRequest): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        // Authorize: employee themselves, or manager, or HR/Super Admin
        $isOwner = $employee && $employee->id === $leaveRequest->employee_id;
        $isManager = $employee && $leaveRequest->employee->manager_id === $employee->id;
        $isHrOrSuper = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('leave.approve');

        if (! $isOwner && ! $isManager && ! $isHrOrSuper) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat pengajuan cuti ini.');
        }

        $leaveRequest->load([
            'employee.department',
            'employee.position',
            'leaveType',
            'approver',
            'approvalActions.user',
        ]);

        return Inertia::render('Leave/Show', [
            'leaveRequest' => [
                'id' => $leaveRequest->id,
                'uuid' => $leaveRequest->uuid,
                'employee_name' => $leaveRequest->employee->full_name,
                'employee_number' => $leaveRequest->employee->employee_number,
                'department' => $leaveRequest->employee->department?->name ?? '-',
                'position' => $leaveRequest->employee->position?->name ?? '-',
                'leave_type_name' => $leaveRequest->leaveType->name,
                'start_date' => $leaveRequest->start_date->format('Y-m-d'),
                'end_date' => $leaveRequest->end_date->format('Y-m-d'),
                'formatted_period' => $leaveRequest->start_date->translatedFormat('d M Y').' - '.$leaveRequest->end_date->translatedFormat('d M Y'),
                'total_days' => $leaveRequest->total_days,
                'reason' => $leaveRequest->reason,
                'attachment_url' => $leaveRequest->attachment_path ? asset('storage/'.$leaveRequest->attachment_path) : null,
                'status' => $leaveRequest->status->value,
                'status_label' => $leaveRequest->status->label(),
                'rejection_reason' => $leaveRequest->rejection_reason,
                'created_at' => $leaveRequest->created_at?->translatedFormat('d F Y H:i'),
                'approval_actions' => $leaveRequest->approvalActions->map(fn ($action) => [
                    'id' => $action->id,
                    'user_name' => $action->user?->name ?? 'Sistem',
                    'action' => $action->action->value,
                    'action_label' => $action->action->label(),
                    'comments' => $action->comments,
                    'created_at' => $action->created_at?->translatedFormat('d M Y H:i'),
                ]),
            ],
            'canApprove' => ($isManager || $isHrOrSuper) && in_array($leaveRequest->status, [LeaveRequestStatus::PENDING, LeaveRequestStatus::APPROVED_BY_MANAGER], true),
        ]);
    }

    /**
     * Approve leave request.
     */
    public function approve(
        Request $request,
        LeaveRequest $leaveRequest,
        ApproveLeaveRequestAction $action
    ): RedirectResponse {
        $validated = $request->validate([
            'comments' => ['nullable', 'string', 'max:500'],
        ]);

        $action->execute(
            leaveRequest: $leaveRequest,
            approver: $request->user(),
            comments: $validated['comments'] ?? null
        );

        return back()->with('success', 'Persetujuan cuti berhasil dicatat.');
    }

    /**
     * Reject leave request.
     */
    public function reject(
        Request $request,
        LeaveRequest $leaveRequest,
        RejectLeaveRequestAction $action
    ): RedirectResponse {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan pengajuan cuti wajib diisi.',
            'reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute(
            leaveRequest: $leaveRequest,
            rejector: $request->user(),
            reason: $validated['reason']
        );

        return back()->with('success', 'Pengajuan cuti telah ditolak.');
    }
}
