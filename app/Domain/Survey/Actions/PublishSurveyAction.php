<?php

declare(strict_types=1);

namespace App\Domain\Survey\Actions;

use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Models\Survey;
use Illuminate\Validation\ValidationException;

class PublishSurveyAction
{
    /**
     * Publish draft survey so employees can submit responses.
     *
     * @throws ValidationException
     */
    public function execute(Survey $survey): Survey
    {
        if ($survey->questions()->count() === 0) {
            throw ValidationException::withMessages([
                'questions' => 'Survei harus memiliki minimal 1 pertanyaan sebelum dapat dipublikasikan.',
            ]);
        }

        $survey->update([
            'status' => SurveyStatus::PUBLISHED,
        ]);

        return $survey->fresh();
    }
}
