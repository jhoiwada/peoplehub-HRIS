<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Actions;

use App\Domain\Recruitment\Enums\ApplicationStage;
use App\Domain\Recruitment\Models\JobApplication;

class UpdateApplicationStageAction
{
    public function execute(
        JobApplication $application,
        string $stage,
        ?string $interviewNotes = null,
        ?string $rejectionReason = null
    ): JobApplication {
        $nextStage = ApplicationStage::from($stage);

        $data = ['current_stage' => $nextStage];

        if ($interviewNotes !== null) {
            $data['interview_notes'] = trim($interviewNotes);
        }

        if ($nextStage === ApplicationStage::REJECTED && $rejectionReason !== null) {
            $data['rejection_reason'] = trim($rejectionReason);
        }

        $application->update($data);

        return $application->fresh(['jobPosting', 'hiredEmployee']);
    }
}
