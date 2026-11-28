<?php

declare(strict_types=1);

namespace App\Domain\Asset\Actions;

use App\Domain\Asset\Enums\AssetCondition;
use App\Domain\Asset\Enums\AssetStatus;
use App\Domain\Asset\Models\CompanyAsset;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReturnAssetAction
{
    public function execute(
        CompanyAsset $asset,
        string $returnCondition,
        ?string $returnedDate = null,
        ?string $returnNotes = null
    ): CompanyAsset {
        if ($asset->status !== AssetStatus::ASSIGNED) {
            throw ValidationException::withMessages([
                'status' => 'Aset ini tidak sedang dipinjamkan.',
            ]);
        }

        $condition = AssetCondition::from($returnCondition);
        $date = $returnedDate ? CarbonImmutable::parse($returnedDate)->toDateString() : CarbonImmutable::now()->toDateString();

        return DB::transaction(function () use ($asset, $condition, $date, $returnNotes) {
            // Tutup assignment aktif
            $latestAssignment = $asset->assignments()->whereNull('returned_date')->first();
            if ($latestAssignment) {
                $latestAssignment->update([
                    'returned_date' => $date,
                    'return_condition' => $condition->value,
                    'return_notes' => $returnNotes ? trim($returnNotes) : null,
                ]);
            }

            $nextStatus = $condition === AssetCondition::DAMAGED
                ? AssetStatus::MAINTENANCE
                : AssetStatus::AVAILABLE;

            $asset->update([
                'status' => $nextStatus,
                'condition' => $condition,
                'current_employee_id' => null,
                'assigned_date' => null,
            ]);

            return $asset->fresh(['currentHolder', 'assignments']);
        });
    }
}
