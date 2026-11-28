<?php

declare(strict_types=1);

namespace App\Domain\Leave\Actions;

use App\Domain\Leave\Enums\ApprovalActionType;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\ApprovalAction;
use App\Domain\Leave\Models\LeaveRequest;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RejectLeaveRequestAction
{
    /**
     * Reject a leave request with mandatory rejection reason and audit logging.
     *
     * @throws ValidationException
     */
    public function execute(
        LeaveRequest $leaveRequest,
        User $rejector,
        string $reason
    ): LeaveRequest {
        if (! in_array($leaveRequest->status, [LeaveRequestStatus::PENDING, LeaveRequestStatus::APPROVED_BY_MANAGER], true)) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan cuti ini sudah tidak dapat ditolak (status: '.$leaveRequest->status->value.').',
            ]);
        }

        $employee = $leaveRequest->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $rejector->id;
        $isHrOrSuper = $rejector->hasRole(['super_admin', 'hr_admin']) || $rejector->can('leave.approve');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menolak pengajuan cuti ini.',
            ]);
        }

        return DB::transaction(function () use ($leaveRequest, $rejector, $reason) {
            $leaveRequest->update([
                'status' => LeaveRequestStatus::REJECTED,
                'rejection_reason' => $reason,
            ]);

            ApprovalAction::create([
                'approvable_type' => LeaveRequest::class,
                'approvable_id' => $leaveRequest->id,
                'user_id' => $rejector->id,
                'action' => ApprovalActionType::REJECTED,
                'comments' => "Pengajuan cuti ditolak. Alasan: {$reason}",
            ]);

            return $leaveRequest->fresh();
        });
    }
}
