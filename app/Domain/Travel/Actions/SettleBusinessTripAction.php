<?php

declare(strict_types=1);

namespace App\Domain\Travel\Actions;

use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class SettleBusinessTripAction
{
    /**
     * Record post-trip expense settlement and trip summary.
     *
     * @param  array{actual_cost: float, settlement_notes?: string|null}  $data
     *
     * @throws ValidationException
     */
    public function execute(BusinessTrip $trip, User $user, array $data): BusinessTrip
    {
        if ($trip->status !== BusinessTripStatus::APPROVED) {
            throw ValidationException::withMessages([
                'status' => 'Pertanggungjawaban biaya hanya dapat diproses untuk perjalanan dinas yang telah disetujui.',
            ]);
        }

        $trip->update([
            'actual_cost' => (float) $data['actual_cost'],
            'settlement_notes' => $data['settlement_notes'] ?? null,
            'settled_at' => CarbonImmutable::now(),
            'settled_by' => $user->id,
            'status' => BusinessTripStatus::SETTLED,
        ]);

        return $trip->fresh();
    }
}
