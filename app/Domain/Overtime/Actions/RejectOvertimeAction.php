<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class RejectOvertimeAction
{
    /**
     * Reject an overtime request with required rejection reason.
     *
     * @throws ValidationException
     */
    public function execute(Overtime $overtime, User $rejector, string $reason): Overtime
    {
        if ($overtime->status !== OvertimeStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan lembur ini sudah tidak dapat ditolak (status: '.$overtime->status->value.').',
            ]);
        }

        $employee = $overtime->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $rejector->id;
        $isHrOrSuper = $rejector->hasRole(['super_admin', 'hr_admin']) || $rejector->can('attendance.manage');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menolak pengajuan lembur ini.',
            ]);
        }

        $overtime->update([
            'status' => OvertimeStatus::REJECTED,
            'rejection_reason' => $reason,
        ]);

        return $overtime->fresh();
    }
}
