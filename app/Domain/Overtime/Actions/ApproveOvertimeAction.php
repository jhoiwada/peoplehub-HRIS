<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ApproveOvertimeAction
{
    /**
     * Approve an overtime request.
     *
     * @throws ValidationException
     */
    public function execute(Overtime $overtime, User $approver): Overtime
    {
        if ($overtime->status !== OvertimeStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan lembur ini sudah tidak dapat disetujui (status: '.$overtime->status->value.').',
            ]);
        }

        $employee = $overtime->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('attendance.manage');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menyetujui pengajuan lembur ini.',
            ]);
        }

        $overtime->update([
            'status' => OvertimeStatus::APPROVED,
            'approved_by' => $approver->id,
            'approved_at' => CarbonImmutable::now(),
        ]);

        if ($overtime->compensation_type === OvertimeCompensationType::COMPENSATORY_OFF) {
            app(CreditToilFromOvertimeAction::class)->execute($overtime);
        }

        return $overtime->fresh();
    }
}
