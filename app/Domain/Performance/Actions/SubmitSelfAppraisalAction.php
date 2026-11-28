<?php

declare(strict_types=1);

namespace App\Domain\Performance\Actions;

use App\Domain\Performance\Enums\AppraisalStatus;
use App\Domain\Performance\Models\PerformanceAppraisal;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubmitSelfAppraisalAction
{
    public function execute(
        PerformanceAppraisal $appraisal,
        array $items,
        ?string $selfNotes = null
    ): PerformanceAppraisal {
        if ($appraisal->status !== AppraisalStatus::SELF_REVIEW) {
            throw ValidationException::withMessages([
                'status' => 'Lembar penilaian ini tidak berada dalam tahap Self-Review.',
            ]);
        }

        return DB::transaction(function () use ($appraisal, $items, $selfNotes) {
            $totalWeightedSelf = 0.0;
            $totalWeight = 0;

            foreach ($appraisal->kpiItems as $kpiItem) {
                $payload = $items[$kpiItem->id] ?? null;
                if ($payload) {
                    $rating = isset($payload['self_rating']) ? (int) $payload['self_rating'] : null;
                    $achievement = isset($payload['achievement']) ? trim((string) $payload['achievement']) : null;

                    $kpiItem->update([
                        'self_rating' => $rating,
                        'achievement' => $achievement,
                    ]);

                    if ($rating !== null) {
                        $weight = $kpiItem->weight > 0 ? $kpiItem->weight : 1;
                        $totalWeightedSelf += ($rating * ($weight / 100.0));
                        $totalWeight += $weight;
                    }
                }
            }

            // Normalisasi skor ke skala 0 - 100
            $selfScore = $totalWeight > 0 ? round(($totalWeightedSelf / ($totalWeight / 100.0)) * 20, 2) : 0.0;

            $appraisal->update([
                'status' => AppraisalStatus::MANAGER_REVIEW,
                'self_score' => $selfScore,
                'self_notes' => $selfNotes ? trim($selfNotes) : null,
            ]);

            return $appraisal->fresh(['kpiItems', 'employee', 'manager', 'period']);
        });
    }
}
