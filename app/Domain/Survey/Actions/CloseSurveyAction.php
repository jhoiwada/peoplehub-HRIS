<?php

declare(strict_types=1);

namespace App\Domain\Survey\Actions;

use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Models\Survey;

class CloseSurveyAction
{
    /**
     * Close published survey to prevent further submissions.
     */
    public function execute(Survey $survey): Survey
    {
        $survey->update([
            'status' => SurveyStatus::CLOSED,
        ]);

        return $survey->fresh();
    }
}
