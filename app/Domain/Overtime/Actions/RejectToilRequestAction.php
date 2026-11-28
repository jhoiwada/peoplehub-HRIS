<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Domain\Overtime\Models\ToilRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectToilRequestAction
{
    /**
     * Reject a TOIL (Time-Off in Lieu) request with a given reason.
     *
     * @throws ValidationException
     */
    public function execute(ToilRequest $toilRequest, User $approver, string $reason): ToilRequest
    {
        if ($toilRequest->status !== ToilRequestStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan TOIL ini sudah tidak dapat diproses lagi (status: '.$toilRequest->status->value.').',
            ]);
        }

        $employee = $toilRequest->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('attendance.manage');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menolak permohonan TOIL ini.',
            ]);
        }

        $toilRequest->update([
            'status' => ToilRequestStatus::REJECTED,
            'rejection_reason' => $reason,
            'approved_by' => $approver->id,
            'approved_at' => CarbonImmutable::now(),
        ]);

        return $toilRequest->fresh();
    }
}
