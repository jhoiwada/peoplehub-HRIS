<?php

declare(strict_types=1);

namespace App\Domain\Employee\Actions;

use App\Domain\Employee\Enums\ChangeRequestStatus;
use App\Domain\Employee\Models\EmployeeChangeRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveEmployeeChangeRequestAction
{
    public function execute(
        EmployeeChangeRequest $changeRequest,
        User $reviewer
    ): EmployeeChangeRequest {
        if ($changeRequest->status !== ChangeRequestStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Permohonan perubahan data ini sudah diproses sebelumnya.',
            ]);
        }

        DB::transaction(function () use ($changeRequest, $reviewer) {
            $employee = $changeRequest->employee;
            $proposedData = $changeRequest->proposed_data_json;

            // Apply proposed changes directly to Employee model
            $employee->update($proposedData);

            $changeRequest->update([
                'status' => ChangeRequestStatus::APPROVED,
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => CarbonImmutable::now(),
                'reject_reason' => null,
            ]);
        });

        return $changeRequest->fresh(['employee', 'reviewer']);
    }
}
