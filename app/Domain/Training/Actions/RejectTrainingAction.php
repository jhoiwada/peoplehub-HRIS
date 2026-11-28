<?php

declare(strict_types=1);

namespace App\Domain\Training\Actions;

use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Models\EmployeeTraining;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectTrainingAction
{
    public function execute(
        EmployeeTraining $training,
        User $approver,
        string $rejectionReason
    ): EmployeeTraining {
        if ($training->status !== TrainingStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Hanya permohonan dengan status Menunggu Persetujuan yang dapat ditolak.',
            ]);
        }

        $training->update([
            'status' => TrainingStatus::REJECTED,
            'rejection_reason' => trim($rejectionReason),
            'approved_by' => $approver->id,
            'approved_at' => CarbonImmutable::now(),
        ]);

        return $training->fresh(['employee', 'approver', 'company']);
    }
}
