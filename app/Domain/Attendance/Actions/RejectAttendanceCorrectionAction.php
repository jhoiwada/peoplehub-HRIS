<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectAttendanceCorrectionAction
{
    /**
     * Reject an attendance correction request.
     *
     * @throws ValidationException
     */
    public function execute(
        AttendanceCorrection $correction,
        User $approver,
        string $rejectionReason
    ): AttendanceCorrection {
        if ($correction->status !== CorrectionStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Permohonan koreksi ini sudah diproses sebelumnya.',
            ]);
        }

        $correction->update([
            'status' => CorrectionStatus::REJECTED,
            'approved_by' => $approver->id,
            'approved_at' => CarbonImmutable::now(),
            'rejection_reason' => $rejectionReason,
        ]);

        return $correction;
    }
}
