<?php

declare(strict_types=1);

namespace App\Domain\EmploymentLetter\Actions;

use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RejectEmploymentLetterAction
{
    public function execute(
        EmploymentLetter $letter,
        User $rejecter,
        string $reason
    ): EmploymentLetter {
        if ($letter->status !== LetterStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Surat keterangan ini sudah diproses sebelumnya.',
            ]);
        }

        $trimmedReason = trim($reason);
        if (empty($trimmedReason)) {
            throw ValidationException::withMessages([
                'reason' => 'Alasan penolakan permohonan surat keterangan wajib diisi.',
            ]);
        }

        $letter->update([
            'status' => LetterStatus::REJECTED,
            'rejected_by' => $rejecter->id,
            'rejected_at' => CarbonImmutable::now(),
            'rejection_reason' => $trimmedReason,
        ]);

        return $letter->fresh();
    }
}
