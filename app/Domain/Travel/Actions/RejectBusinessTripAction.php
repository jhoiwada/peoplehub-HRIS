<?php

declare(strict_types=1);

namespace App\Domain\Travel\Actions;

use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectBusinessTripAction
{
    /**
     * Reject a business trip request with reason.
     *
     * @throws ValidationException
     */
    public function execute(BusinessTrip $trip, User $approver, string $reason): BusinessTrip
    {
        if (! in_array($trip->status, [BusinessTripStatus::PENDING_MANAGER, BusinessTripStatus::PENDING_HR_FINANCE], true)) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan perjalanan dinas ini sudah tidak dapat ditolak (status: '.$trip->status->value.').',
            ]);
        }

        $employee = $trip->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $approver->id;
        $isHrFinance = $approver->hasRole(['super_admin', 'hr_admin', 'finance'])
            || $approver->can('payroll.manage')
            || $approver->can('attendance.manage');

        if (! $isManager && ! $isHrFinance) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menolak pengajuan dinas ini.',
            ]);
        }

        $updateData = [
            'status' => BusinessTripStatus::REJECTED,
            'rejection_reason' => $reason,
        ];

        if ($trip->status === BusinessTripStatus::PENDING_MANAGER) {
            $updateData['manager_approved_by'] = $approver->id;
            $updateData['manager_approved_at'] = CarbonImmutable::now();
        } else {
            $updateData['finance_approved_by'] = $approver->id;
            $updateData['finance_approved_at'] = CarbonImmutable::now();
        }

        $trip->update($updateData);

        return $trip->fresh();
    }
}
