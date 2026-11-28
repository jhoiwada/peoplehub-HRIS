<?php

declare(strict_types=1);

namespace App\Domain\Travel\Actions;

use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ApproveBusinessTripManagerAction
{
    /**
     * Approve business trip at Manager level (Level 1).
     *
     * @throws ValidationException
     */
    public function execute(BusinessTrip $trip, User $approver): BusinessTrip
    {
        if ($trip->status !== BusinessTripStatus::PENDING_MANAGER) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan perjalanan dinas ini tidak dapat disetujui di tingkat atasan (status: '.$trip->status->value.').',
            ]);
        }

        $employee = $trip->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('attendance.manage');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menyetujui perjalanan dinas ini sebagai atasan.',
            ]);
        }

        $trip->update([
            'status' => BusinessTripStatus::PENDING_HR_FINANCE,
            'manager_approved_by' => $approver->id,
            'manager_approved_at' => CarbonImmutable::now(),
        ]);

        return $trip->fresh();
    }
}
