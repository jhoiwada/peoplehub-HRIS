<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Overtime\Actions\ApproveToilRequestAction;
use App\Domain\Overtime\Actions\RejectToilRequestAction;
use App\Domain\Overtime\Actions\SubmitToilRequestAction;
use App\Domain\Overtime\Enums\ToilDurationType;
use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Domain\Overtime\Models\ToilBalance;
use App\Domain\Overtime\Models\ToilLedger;
use App\Domain\Overtime\Models\ToilRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ToilController extends Controller
{
    /**
     * Display TOIL dashboard: balance, mutation ledger, and requests.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee?->load('department', 'position', 'branch');

        $isHrOrSuper = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');
        $isManager = $employee && $employee->subordinates()->exists();
        $canApprove = $isHrOrSuper || $isManager;

        $balanceData = [
            'balance_hours' => 0.0,
            'total_earned_hours' => 0.0,
            'total_used_hours' => 0.0,
            'total_expired_hours' => 0.0,
            'estimated_days' => 0.0,
        ];

        $ledgers = [];
        $personalRequests = [];
        $pendingApprovals = [];

        if ($employee) {
            $balance = ToilBalance::where('employee_id', $employee->id)->first();
            if ($balance) {
                $balanceData = [
                    'balance_hours' => (float) $balance->balance_hours,
                    'total_earned_hours' => (float) $balance->total_earned_hours,
                    'total_used_hours' => (float) $balance->total_used_hours,
                    'total_expired_hours' => (float) $balance->total_expired_hours,
                    'estimated_days' => round((float) $balance->balance_hours / 8, 1),
                ];
            }

            $ledgers = ToilLedger::where('employee_id', $employee->id)
                ->orderByDesc('effective_date')
                ->orderByDesc('id')
                ->limit(40)
                ->get()
                ->map(fn (ToilLedger $ledger) => [
                    'id' => $ledger->id,
                    'uuid' => $ledger->uuid,
                    'type' => $ledger->type->value,
                    'type_label' => $ledger->type->label(),
                    'hours' => (float) $ledger->hours,
                    'balance_after' => (float) $ledger->balance_after,
                    'effective_date' => $ledger->effective_date->format('Y-m-d'),
                    'formatted_effective_date' => $ledger->effective_date->translatedFormat('d M Y'),
                    'expires_at' => $ledger->expires_at?->format('Y-m-d'),
                    'formatted_expires_at' => $ledger->expires_at?->translatedFormat('d M Y'),
                    'notes' => $ledger->notes,
                    'created_at' => $ledger->created_at?->translatedFormat('d M Y H:i'),
                ]);

            $personalRequests = ToilRequest::with('approver')
                ->where('employee_id', $employee->id)
                ->orderByDesc('date')
                ->orderByDesc('id')
                ->limit(40)
                ->get()
                ->map(fn (ToilRequest $req) => [
                    'id' => $req->id,
                    'uuid' => $req->uuid,
                    'date' => $req->date->format('Y-m-d'),
                    'formatted_date' => $req->date->translatedFormat('d M Y'),
                    'duration_type' => $req->duration_type->value,
                    'duration_label' => $req->duration_type->label(),
                    'hours_requested' => (float) $req->hours_requested,
                    'start_time' => $req->start_time ? substr($req->start_time, 0, 5) : null,
                    'end_time' => $req->end_time ? substr($req->end_time, 0, 5) : null,
                    'reason' => $req->reason,
                    'status' => $req->status->value,
                    'status_label' => $req->status->label(),
                    'status_color' => $req->status->color(),
                    'rejection_reason' => $req->rejection_reason,
                    'approved_by_name' => $req->approver?->name,
                    'approved_at' => $req->approved_at?->translatedFormat('d M Y H:i'),
                    'created_at' => $req->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        if ($canApprove) {
            $approvalQuery = ToilRequest::with(['employee.department', 'employee.position'])
                ->where('status', ToilRequestStatus::PENDING);

            if (! $isHrOrSuper && $isManager && $employee) {
                $subordinateIds = $employee->subordinates()->pluck('id');
                $approvalQuery->whereIn('employee_id', $subordinateIds);
            }

            $pendingApprovals = $approvalQuery->orderBy('created_at', 'asc')
                ->get()
                ->map(fn (ToilRequest $req) => [
                    'id' => $req->id,
                    'uuid' => $req->uuid,
                    'employee_name' => $req->employee->full_name,
                    'employee_number' => $req->employee->employee_number,
                    'department' => $req->employee->department?->name ?? '-',
                    'position' => $req->employee->position?->name ?? '-',
                    'date' => $req->date->format('Y-m-d'),
                    'formatted_date' => $req->date->translatedFormat('d M Y'),
                    'duration_type' => $req->duration_type->value,
                    'duration_label' => $req->duration_type->label(),
                    'hours_requested' => (float) $req->hours_requested,
                    'start_time' => $req->start_time ? substr($req->start_time, 0, 5) : null,
                    'end_time' => $req->end_time ? substr($req->end_time, 0, 5) : null,
                    'reason' => $req->reason,
                    'status' => $req->status->value,
                    'status_label' => $req->status->label(),
                    'created_at' => $req->created_at?->translatedFormat('d M Y H:i'),
                ]);
        }

        return Inertia::render('Overtime/Toil/Index', [
            'balance' => $balanceData,
            'ledgers' => $ledgers,
            'personalRequests' => $personalRequests,
            'pendingApprovals' => $pendingApprovals,
            'canApprove' => $canApprove,
        ]);
    }

    /**
     * Submit a new TOIL request.
     */
    public function store(Request $request, SubmitToilRequestAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Profil karyawan tidak ditemukan untuk akun ini.');
        }

        $validated = $request->validate([
            'date' => ['required', 'date'],
            'duration_type' => ['required', 'string', Rule::in(['full_day', 'half_day', 'custom_hours'])],
            'hours_requested' => ['nullable', 'numeric', 'min:0.5', 'max:24'],
            'start_time' => ['nullable', 'string'],
            'end_time' => ['nullable', 'string'],
            'reason' => ['required', 'string', 'max:1000'],
        ], [
            'date.required' => 'Tanggal istirahat pengganti wajib diisi.',
            'duration_type.required' => 'Jenis durasi istirahat wajib dipilih.',
            'reason.required' => 'Alasan permohonan istirahat wajib diisi.',
        ]);

        $action->execute($employee, $validated);

        return redirect()->route('overtime.toil.index')->with('success', 'Permohonan istirahat pengganti (TOIL) berhasil diajukan.');
    }

    /**
     * Approve a TOIL request.
     */
    public function approve(ToilRequest $toilRequest, ApproveToilRequestAction $action, Request $request): RedirectResponse
    {
        $action->execute($toilRequest, $request->user());

        return back()->with('success', 'Permohonan istirahat pengganti (TOIL) berhasil disetujui.');
    }

    /**
     * Reject a TOIL request.
     */
    public function reject(ToilRequest $toilRequest, RejectToilRequestAction $action, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan permohonan TOIL wajib disertakan.',
            'reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($toilRequest, $request->user(), $validated['reason']);

        return back()->with('success', 'Permohonan istirahat pengganti (TOIL) telah ditolak.');
    }
}
