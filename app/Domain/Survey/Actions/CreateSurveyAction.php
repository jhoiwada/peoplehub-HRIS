<?php

declare(strict_types=1);

namespace App\Domain\Survey\Actions;

use App\Domain\Survey\Enums\QuestionType;
use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Enums\SurveyType;
use App\Domain\Survey\Models\Survey;
use App\Domain\Survey\Models\SurveyQuestion;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class CreateSurveyAction
{
    /**
     * Create a new Survey with questions in draft status.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function execute(User $creator, array $data): Survey
    {
        $startDate = CarbonImmutable::parse($data['start_date']);
        $endDate = CarbonImmutable::parse($data['end_date']);

        if ($endDate->lt($startDate)) {
            throw ValidationException::withMessages([
                'end_date' => 'Tanggal akhir survei tidak boleh mendahului tanggal mulai.',
            ]);
        }

        $type = $data['type'] instanceof SurveyType ? $data['type'] : SurveyType::from($data['type']);

        $survey = Survey::create([
            'title' => $data['title'],
            'type' => $type,
            'description' => $data['description'] ?? null,
            'is_anonymous' => $data['is_anonymous'] ?? true,
            'target_audience' => $data['target_audience'] ?? 'all',
            'target_id' => $data['target_id'] ?? null,
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
            'status' => SurveyStatus::DRAFT,
            'created_by' => $creator->id,
        ]);

        if (! empty($data['questions']) && is_array($data['questions'])) {
            foreach ($data['questions'] as $index => $q) {
                $qType = $q['question_type'] instanceof QuestionType
                    ? $q['question_type']
                    : QuestionType::from($q['question_type']);

                SurveyQuestion::create([
                    'survey_id' => $survey->id,
                    'question_text' => $q['question_text'],
                    'question_type' => $qType,
                    'category_tag' => $q['category_tag'] ?? null,
                    'order_index' => $index + 1,
                    'is_required' => $q['is_required'] ?? true,
                ]);
            }
        }

        return $survey->fresh(['questions']);
    }
}
