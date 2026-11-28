<?php

declare(strict_types=1);

namespace App\Domain\Survey\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Survey\Enums\QuestionType;
use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Models\Survey;
use App\Domain\Survey\Models\SurveyAnswer;
use App\Domain\Survey\Models\SurveyQuestion;
use App\Domain\Survey\Models\SurveyResponse;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class SubmitSurveyResponseAction
{
    /**
     * Submit employee survey response and answers.
     *
     * @param  array<int, mixed>  $answers
     *
     * @throws ValidationException
     */
    public function execute(Survey $survey, ?Employee $employee, User $user, array $answers): SurveyResponse
    {
        if ($survey->status !== SurveyStatus::PUBLISHED) {
            throw ValidationException::withMessages([
                'survey' => 'Survei ini tidak aktif atau sedang ditutup.',
            ]);
        }

        $now = CarbonImmutable::now();
        if ($now->toDateString() < $survey->start_date->toDateString() || $now->toDateString() > $survey->end_date->toDateString()) {
            throw ValidationException::withMessages([
                'survey' => 'Periode pengisian survei telah berakhir atau belum dimulai.',
            ]);
        }

        // Generate tamper-proof hash per employee/user per survey
        $identifier = $employee ? (string) $employee->id : (string) $user->id;
        $submissionHash = hash('sha256', "{$survey->id}-{$identifier}-ph-survey-salt");

        $alreadySubmitted = SurveyResponse::where('survey_id', $survey->id)
            ->where('submission_hash', $submissionHash)
            ->exists();

        if ($alreadySubmitted) {
            throw ValidationException::withMessages([
                'submission' => 'Anda telah mengirimkan respon untuk survei ini sebelumnya. Setiap karyawan hanya dapat berpartisipasi 1 kali.',
            ]);
        }

        $response = SurveyResponse::create([
            'survey_id' => $survey->id,
            'employee_id' => $survey->is_anonymous ? null : $employee?->id,
            'submission_hash' => $submissionHash,
            'submitted_at' => $now,
        ]);

        foreach ($answers as $questionId => $value) {
            $question = SurveyQuestion::where('survey_id', $survey->id)->find($questionId);
            if (! $question) {
                continue;
            }

            $ratingVal = null;
            $textVal = null;
            $boolVal = null;

            if ($question->question_type === QuestionType::SCALE_1_5 || $question->question_type === QuestionType::SCALE_0_10) {
                $ratingVal = is_numeric($value) ? (int) $value : null;
            } elseif ($question->question_type === QuestionType::BOOLEAN) {
                $boolVal = filter_var($value, FILTER_VALIDATE_BOOLEAN);
            } else {
                $textVal = is_string($value) ? trim($value) : null;
            }

            SurveyAnswer::create([
                'survey_response_id' => $response->id,
                'survey_question_id' => $question->id,
                'rating_value' => $ratingVal,
                'text_value' => $textVal,
                'boolean_value' => $boolVal,
            ]);
        }

        return $response->fresh(['answers']);
    }
}
