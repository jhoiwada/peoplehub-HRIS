<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Actions;

use App\Domain\Discipline\Enums\DisciplinaryStatus;
use App\Domain\Discipline\Models\DisciplinaryWarning;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RevokeDisciplinaryWarningAction
{
    public function execute(DisciplinaryWarning $warning, string $revocationReason): DisciplinaryWarning
    {
        if ($warning->status === DisciplinaryStatus::REVOKED) {
            throw ValidationException::withMessages([
                'status' => 'Surat peringatan ini sudah pernah dicabut sebelumnya.',
            ]);
        }

        $warning->update([
            'status' => DisciplinaryStatus::REVOKED,
            'revoked_at' => CarbonImmutable::now(),
            'revocation_reason' => trim($revocationReason),
        ]);

        return $warning->fresh(['employee', 'issuer']);
    }
}
