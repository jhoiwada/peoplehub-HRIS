<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\ShiftSwapStatus;
use App\Domain\Attendance\Models\ShiftSwapRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectShiftSwapAction
{
    /**
     * Reject a shift swap request with a reason.
     *
     * @throws ValidationException
     */
    public function execute(ShiftSwapRequest $shiftSwap, User $approver, string $reason): ShiftSwapRequest
    {
        if ($shiftSwap->status !== ShiftSwapStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan tukar shift ini sudah tidak dapat diproses lagi (status: '.$shiftSwap->status->value.').',
            ]);
        }

        $requester = $shiftSwap->requester;
        $target = $shiftSwap->targetEmployee;

        $isRequesterManager = $requester->manager_id !== null && $requester->manager?->user?->id === $approver->id;
        $isTargetManager = $target->manager_id !== null && $target->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('attendance.manage');

        if (! $isRequesterManager && ! $isTargetManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menolak permohonan tukar shift ini.',
            ]);
        }

        $shiftSwap->update([
            'status' => ShiftSwapStatus::REJECTED,
            'rejection_reason' => $reason,
            'approved_by' => $approver->id,
            'approved_at' => CarbonImmutable::now(),
        ]);

        return $shiftSwap->fresh();
    }
}
