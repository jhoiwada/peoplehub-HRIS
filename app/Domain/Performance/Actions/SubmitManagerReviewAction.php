<?php

declare(strict_types=1);

namespace App\Domain\Performance\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Performance\Enums\AppraisalStatus;
use App\Domain\Performance\Enums\PerformanceGrade;
use App\Domain\Performance\Models\PerformanceAppraisal;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubmitManagerReviewAction
{
    public function execute(
        PerformanceAppraisal $appraisal,
        Employee $manager,
        array $items,
        ?string $managerNotes = null
    ): PerformanceAppraisal {
        if ($appraisal->status !== AppraisalStatus::MANAGER_REVIEW) {
            throw ValidationException::withMessages([
                'status' => 'Lembar penilaian ini tidak berada dalam tahap Review Atasan.',
            ]);
        }

        return DB::transaction(function () use ($appraisal, $manager, $items, $managerNotes) {
            $totalWeightedScore = 0.0;
            $totalWeight = 0;

            foreach ($appraisal->kpiItems as $kpiItem) {
                $payload = $items[$kpiItem->id] ?? null;
                if ($payload) {
                    $rating = isset($payload['manager_rating']) ? (int) $payload['manager_rating'] : 3;
                    $comments = isset($payload['comments']) ? trim((string) $payload['comments']) : null;

                    $kpiItem->update([
                        'manager_rating' => $rating,
                        'comments' => $comments,
                    ]);

                    $weight = $kpiItem->weight > 0 ? $kpiItem->weight : 1;
                    $totalWeightedScore += ($rating * ($weight / 100.0));
                    $totalWeight += $weight;
                }
            }

            // Normalisasi skor final ke skala 0 - 100
            $finalScore = $totalWeight > 0 ? round(($totalWeightedScore / ($totalWeight / 100.0)) * 20, 2) : 0.0;
            $grade = PerformanceGrade::fromScore($finalScore);

            $appraisal->update([
                'manager_id' => $manager->id,
                'status' => AppraisalStatus::COMPLETED,
                'manager_score' => $finalScore,
                'final_score' => $finalScore,
                'final_grade' => $grade,
                'manager_notes' => $managerNotes ? trim($managerNotes) : null,
                'completed_at' => CarbonImmutable::now(),
            ]);

            return $appraisal->fresh(['kpiItems', 'employee', 'manager', 'period']);
        });
    }
}
