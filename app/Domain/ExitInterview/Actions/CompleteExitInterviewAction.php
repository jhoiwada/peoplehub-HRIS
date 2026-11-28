<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Actions;

use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Models\ExitInterview;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class CompleteExitInterviewAction
{
    /**
     * @param array<string, mixed> $data
     */
    public function execute(ExitInterview $exitInterview, array $data, User $interviewer): ExitInterview
    {
        if ($exitInterview->status === ExitInterviewStatus::CANCELLED) {
            throw ValidationException::withMessages([
                'status' => 'Wawancara keluar yang telah dibatalkan tidak dapat diselesaikan.',
            ]);
        }

        $exitInterview->update([
            'interviewer_id' => $interviewer->id,
            'hr_interview_notes' => $data['hr_interview_notes'] ?? null,
            'turnover_risk_mitigation' => $data['turnover_risk_mitigation'] ?? null,
            'is_preventable' => isset($data['is_preventable']) ? (bool) $data['is_preventable'] : null,
            'completed_at' => Carbon::now(),
            'status' => ExitInterviewStatus::COMPLETED,
        ]);

        return $exitInterview->fresh();
    }
}
