<?php

declare(strict_types=1);

namespace App\Domain\Training\Actions;

use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Models\EmployeeTraining;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class CompleteTrainingAction
{
    public function execute(
        EmployeeTraining $training,
        string $certificateNo,
        string $issuedAt,
        ?string $expiresAt = null
    ): EmployeeTraining {
        if ($training->status !== TrainingStatus::APPROVED) {
            throw ValidationException::withMessages([
                'status' => 'Pelatihan harus dalam status Disetujui sebelum dapat dicatat selesai & tersertifikasi.',
            ]);
        }

        $issuedDate = CarbonImmutable::parse($issuedAt);
        $expiresDate = $expiresAt ? CarbonImmutable::parse($expiresAt) : null;

        if ($expiresDate && $expiresDate->lt($issuedDate)) {
            throw ValidationException::withMessages([
                'certificate_expires_at' => 'Tanggal kedaluwarsa sertifikat tidak boleh lebih awal dari tanggal terbit.',
            ]);
        }

        $training->update([
            'status' => TrainingStatus::COMPLETED,
            'certificate_no' => trim($certificateNo),
            'certificate_issued_at' => $issuedDate->toDateString(),
            'certificate_expires_at' => $expiresDate?->toDateString(),
        ]);

        return $training->fresh(['employee', 'approver', 'company']);
    }
}
