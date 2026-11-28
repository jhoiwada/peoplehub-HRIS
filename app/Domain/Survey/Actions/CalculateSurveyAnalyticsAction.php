<?php

declare(strict_types=1);

namespace App\Domain\Survey\Actions;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Survey\Enums\QuestionType;
use App\Domain\Survey\Models\Survey;
use App\Domain\Survey\Models\SurveyQuestion;

class CalculateSurveyAnalyticsAction
{
    /**
     * Compute comprehensive survey analytics including participation rate, eNPS, and dimension scores.
     *
     * @return array<string, mixed>
     */
    public function execute(Survey $survey): array
    {
        $totalResponses = $survey->responses()->count();
        $totalTargetEmployees = Employee::where('status', EmployeeStatus::ACTIVE)->count();
        if ($totalTargetEmployees === 0) {
            $totalTargetEmployees = 1;
        }

        $participationRate = round(($totalResponses / $totalTargetEmployees) * 100, 1);

        $questionsAnalytics = [];
        $enpsScore = null;
        $enpsBreakdown = null;

        $questions = $survey->questions()->get();

        foreach ($questions as $q) {
            $answers = $q->answers()->get();
            $answerCount = $answers->count();

            if ($q->question_type === QuestionType::SCALE_0_10) {
                // eNPS Calculation
                $ratings = $answers->pluck('rating_value')->filter(fn ($r) => $r !== null);
                $promoters = $ratings->filter(fn ($r) => $r >= 9)->count();
                $passives = $ratings->filter(fn ($r) => $r >= 7 && $r <= 8)->count();
                $detractors = $ratings->filter(fn ($r) => $r <= 6)->count();

                $totalValid = $ratings->count();
                if ($totalValid > 0) {
                    $pctPromoters = ($promoters / $totalValid) * 100;
                    $pctDetractors = ($detractors / $totalValid) * 100;
                    $enpsScore = round($pctPromoters - $pctDetractors);
                    $enpsBreakdown = [
                        'promoters' => $promoters,
                        'passives' => $passives,
                        'detractors' => $detractors,
                        'promoters_pct' => round($pctPromoters, 1),
                        'passives_pct' => round(($passives / $totalValid) * 100, 1),
                        'detractors_pct' => round($pctDetractors, 1),
                        'total' => $totalValid,
                    ];
                }

                $questionsAnalytics[] = [
                    'id' => $q->id,
                    'text' => $q->question_text,
                    'type' => $q->question_type->value,
                    'category' => $q->category_tag ?? 'Umum',
                    'average_score' => $totalValid > 0 ? round($ratings->avg(), 2) : 0,
                    'enps_score' => $enpsScore,
                    'response_count' => $answerCount,
                ];
            } elseif ($q->question_type === QuestionType::SCALE_1_5) {
                $ratings = $answers->pluck('rating_value')->filter(fn ($r) => $r !== null);
                $avg = $ratings->count() > 0 ? round($ratings->avg(), 2) : 0.0;

                $distribution = [
                    1 => $ratings->filter(fn ($r) => $r === 1)->count(),
                    2 => $ratings->filter(fn ($r) => $r === 2)->count(),
                    3 => $ratings->filter(fn ($r) => $r === 3)->count(),
                    4 => $ratings->filter(fn ($r) => $r === 4)->count(),
                    5 => $ratings->filter(fn ($r) => $r === 5)->count(),
                ];

                $questionsAnalytics[] = [
                    'id' => $q->id,
                    'text' => $q->question_text,
                    'type' => $q->question_type->value,
                    'category' => $q->category_tag ?? 'Umum',
                    'average_score' => $avg,
                    'distribution' => $distribution,
                    'response_count' => $ratings->count(),
                ];
            } elseif ($q->question_type === QuestionType::BOOLEAN) {
                $bools = $answers->pluck('boolean_value')->filter(fn ($b) => $b !== null);
                $yesCount = $bools->filter(fn ($b) => $b === true)->count();
                $noCount = $bools->filter(fn ($b) => $b === false)->count();

                $questionsAnalytics[] = [
                    'id' => $q->id,
                    'text' => $q->question_text,
                    'type' => $q->question_type->value,
                    'category' => $q->category_tag ?? 'Umum',
                    'yes_count' => $yesCount,
                    'no_count' => $noCount,
                    'yes_pct' => $bools->count() > 0 ? round(($yesCount / $bools->count()) * 100, 1) : 0,
                    'response_count' => $bools->count(),
                ];
            } else {
                // Text feedback
                $feedbackTexts = $answers->pluck('text_value')
                    ->filter(fn ($t) => ! empty($t))
                    ->values()
                    ->all();

                $questionsAnalytics[] = [
                    'id' => $q->id,
                    'text' => $q->question_text,
                    'type' => $q->question_type->value,
                    'category' => $q->category_tag ?? 'Umpan Balik',
                    'feedback_samples' => $feedbackTexts,
                    'response_count' => count($feedbackTexts),
                ];
            }
        }

        return [
            'total_responses' => $totalResponses,
            'target_employees' => $totalTargetEmployees,
            'participation_rate' => $participationRate,
            'enps_score' => $enpsScore,
            'enps_breakdown' => $enpsBreakdown,
            'questions' => $questionsAnalytics,
        ];
    }
}
