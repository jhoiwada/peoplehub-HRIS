<?php

declare(strict_types=1);

namespace App\Domain\Employee\Actions;

use App\Domain\Employee\Enums\ChangeRequestStatus;
use App\Domain\Employee\Models\EmployeeChangeRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectEmployeeChangeRequestAction
{
    public function execute(
        EmployeeChangeRequest $changeRequest,
        User $reviewer,
        string $rejectReason
    ): EmployeeChangeRequest {
        if ($changeRequest->status !== ChangeRequestStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Permohonan perubahan data ini sudah diproses sebelumnya.',
            ]);
        }

        $trimmedReason = trim($rejectReason);
        if (empty($trimmedReason)) {
            throw ValidationException::withMessages([
                'reject_reason' => 'Alasan penolakan perubahan data wajib dicantumkan.',
            ]);
        }

        $changeRequest->update([
            'status' => ChangeRequestStatus::REJECTED,
            'reviewed_by' => $reviewer->id,
            'reviewed_at' => CarbonImmutable::now(),
            'reject_reason' => $trimmedReason,
        ]);

        return $changeRequest->fresh(['employee', 'reviewer']);
    }
}
