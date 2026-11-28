<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\ShiftSwapStatus;
use App\Domain\Attendance\Models\ShiftSwapRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveShiftSwapAction
{
    /**
     * Approve a shift swap request and atomically swap the work schedules.
     *
     * @throws ValidationException
     */
    public function execute(ShiftSwapRequest $shiftSwap, User $approver): ShiftSwapRequest
    {
        if ($shiftSwap->status !== ShiftSwapStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan tukar shift ini sudah tidak dapat disetujui (status: '.$shiftSwap->status->value.').',
            ]);
        }

        $requester = $shiftSwap->requester;
        $target = $shiftSwap->targetEmployee;

        $isRequesterManager = $requester->manager_id !== null && $requester->manager?->user?->id === $approver->id;
        $isTargetManager = $target->manager_id !== null && $target->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('attendance.manage');

        if (! $isRequesterManager && ! $isTargetManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menyetujui permohonan tukar shift ini.',
            ]);
        }

        return DB::transaction(function () use ($shiftSwap, $approver) {
            $reqSchedule = $shiftSwap->requesterSchedule;
            $tarSchedule = $shiftSwap->targetSchedule;

            $tempShiftId = $reqSchedule->shift_id;
            $tempIsOff = $reqSchedule->is_off;

            $reqSchedule->update([
                'shift_id' => $tarSchedule->shift_id,
                'is_off' => $tarSchedule->is_off,
            ]);

            $tarSchedule->update([
                'shift_id' => $tempShiftId,
                'is_off' => $tempIsOff,
            ]);

            $shiftSwap->update([
                'status' => ShiftSwapStatus::APPROVED,
                'approved_by' => $approver->id,
                'approved_at' => CarbonImmutable::now(),
            ]);

            return $shiftSwap->fresh(['requester', 'targetEmployee', 'requesterSchedule.shift', 'targetSchedule.shift']);
        });
    }
}
