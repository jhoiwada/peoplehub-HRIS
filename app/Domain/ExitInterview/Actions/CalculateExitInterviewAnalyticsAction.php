<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Actions;

use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Enums\ExitReason;
use App\Domain\ExitInterview\Models\ExitInterview;

class CalculateExitInterviewAnalyticsAction
{
    /**
     * @return array<string, mixed>
     */
    public function execute(?int $companyId = null, ?int $year = null): array
    {
        $query = ExitInterview::query()->with(['employee.department']);

        if ($companyId) {
            $query->where('company_id', $companyId);
        }

        if ($year) {
            $query->whereYear('interview_date', $year);
        }

        $allInterviews = $query->get();
        $totalInterviews = $allInterviews->count();

        $completedInterviews = $allInterviews->where('status', ExitInterviewStatus::COMPLETED);
        $submittedInterviews = $allInterviews->whereIn('status', [ExitInterviewStatus::SUBMITTED, ExitInterviewStatus::COMPLETED]);
        $scheduledCount = $allInterviews->where('status', ExitInterviewStatus::SCHEDULED)->count();
        $submittedCount = $allInterviews->where('status', ExitInterviewStatus::SUBMITTED)->count();
        $completedCount = $completedInterviews->count();

        // Preventable turnover
        $preventableEvaluated = $completedInterviews->filter(fn ($item) => $item->is_preventable !== null);
        $preventableCount = $preventableEvaluated->where('is_preventable', true)->count();
        $preventablePct = $preventableEvaluated->count() > 0
            ? round(($preventableCount / $preventableEvaluated->count()) * 100, 1)
            : 0.0;

        // Willing to rejoin
        $rejoinEvaluated = $submittedInterviews->filter(fn ($item) => $item->willing_to_rejoin !== null);
        $rejoinCount = $rejoinEvaluated->where('willing_to_rejoin', true)->count();
        $willingToRejoinPct = $rejoinEvaluated->count() > 0
            ? round(($rejoinCount / $rejoinEvaluated->count()) * 100, 1)
            : 0.0;

        // Would recommend
        $recommendEvaluated = $submittedInterviews->filter(fn ($item) => $item->would_recommend !== null);
        $recommendCount = $recommendEvaluated->where('would_recommend', true)->count();
        $wouldRecommendPct = $recommendEvaluated->count() > 0
            ? round(($recommendCount / $recommendEvaluated->count()) * 100, 1)
            : 0.0;

        // Alasan utama turnover
        $reasonsDistribution = [];
        $totalWithReason = $submittedInterviews->filter(fn ($item) => $item->primary_reason !== null)->count();

        foreach (ExitReason::cases() as $case) {
            $count = $submittedInterviews->filter(fn ($item) => $item->primary_reason === $case)->count();
            $pct = $totalWithReason > 0 ? round(($count / $totalWithReason) * 100, 1) : 0.0;
            $reasonsDistribution[] = [
                'key' => $case->value,
                'label' => $case->label(),
                'color' => $case->color(),
                'count' => $count,
                'pct' => $pct,
            ];
        }

        // Rata-rata 6 dimensi kepuasan kerja
        $dimensions = [
            'role_clarity' => ['label' => 'Kejelasan Peran & Tugas', 'field' => 'rating_role_clarity'],
            'work_environment' => ['label' => 'Lingkungan & Fasilitas', 'field' => 'rating_work_environment'],
            'direct_supervisor' => ['label' => 'Kepemimpinan Atasan', 'field' => 'rating_direct_supervisor'],
            'compensation' => ['label' => 'Kompensasi & Benefit', 'field' => 'rating_compensation'],
            'career_opportunity' => ['label' => 'Peluang Karir', 'field' => 'rating_career_opportunity'],
            'overall_experience' => ['label' => 'Pengalaman Keseluruhan', 'field' => 'rating_overall_experience'],
        ];

        $dimensionRatings = [];
        $overallRatingsSum = 0;
        $overallRatingsCount = 0;

        foreach ($dimensions as $key => $meta) {
            $validRatings = $submittedInterviews->pluck($meta['field'])->filter(fn ($v) => $v !== null && $v > 0);
            $avg = $validRatings->count() > 0 ? round($validRatings->avg(), 1) : 0.0;
            $dimensionRatings[$key] = [
                'label' => $meta['label'],
                'avg' => $avg,
                'count' => $validRatings->count(),
            ];

            if ($validRatings->count() > 0) {
                $overallRatingsSum += $validRatings->sum();
                $overallRatingsCount += $validRatings->count();
            }
        }

        $overallAvgRating = $overallRatingsCount > 0 ? round($overallRatingsSum / $overallRatingsCount, 1) : 0.0;

        // Umpan balik teks kualitatif terbaru
        $recentFeedback = $submittedInterviews
            ->filter(fn ($item) => ! empty($item->improvement_suggestions) || ! empty($item->best_experience) || ! empty($item->reason_details))
            ->sortByDesc('updated_at')
            ->take(8)
            ->map(function (ExitInterview $item) {
                return [
                    'id' => $item->id,
                    'uuid' => $item->uuid,
                    'department' => $item->employee?->department?->name ?? 'Umum',
                    'primary_reason' => $item->primary_reason?->label(),
                    'primary_reason_color' => $item->primary_reason?->color(),
                    'reason_details' => $item->reason_details,
                    'best_experience' => $item->best_experience,
                    'improvement_suggestions' => $item->improvement_suggestions,
                    'date' => $item->interview_date?->format('d M Y'),
                ];
            })
            ->values()
            ->all();

        return [
            'total_interviews' => $totalInterviews,
            'scheduled_count' => $scheduledCount,
            'submitted_count' => $submittedCount,
            'completed_count' => $completedCount,
            'preventable_count' => $preventableCount,
            'preventable_pct' => $preventablePct,
            'willing_to_rejoin_pct' => $willingToRejoinPct,
            'would_recommend_pct' => $wouldRecommendPct,
            'reasons_distribution' => $reasonsDistribution,
            'dimension_ratings' => $dimensionRatings,
            'overall_avg_rating' => $overallAvgRating,
            'recent_feedback' => $recentFeedback,
        ];
    }
}
