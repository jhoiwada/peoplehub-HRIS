<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Actions;

use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Enums\ExitReason;
use App\Domain\ExitInterview\Models\ExitInterview;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Validation\ValidationException;

class SubmitExitSurveyAction
{
    /**
     * @param array<string, mixed> $data
     */
    public function execute(ExitInterview $exitInterview, array $data, User $actor): ExitInterview
    {
        // Karyawan hanya boleh mengisi sesi miliknya sendiri, kecuali jika HR/Admin
        $isOwner = $actor->employee && $actor->employee->id === $exitInterview->employee_id;
        $isHrOrAdmin = $actor->hasAnyRole(['super-admin', 'hr-admin', 'hr-manager']);

        if (! $isOwner && ! $isHrOrAdmin) {
            throw new AuthorizationException('Anda tidak berwenang mengisi kuesioner keluar ini.');
        }

        if ($exitInterview->status === ExitInterviewStatus::COMPLETED) {
            throw ValidationException::withMessages([
                'status' => 'Wawancara keluar ini telah diselesaikan dan tidak dapat diubah kembali.',
            ]);
        }

        if ($exitInterview->status === ExitInterviewStatus::CANCELLED) {
            throw ValidationException::withMessages([
                'status' => 'Wawancara keluar ini telah dibatalkan.',
            ]);
        }

        $primaryReason = isset($data['primary_reason']) ? ExitReason::from($data['primary_reason']) : null;

        $exitInterview->update([
            'primary_reason' => $primaryReason,
            'reason_details' => $data['reason_details'] ?? null,
            'destination_company' => $data['destination_company'] ?? $exitInterview->destination_company,
            'new_position' => $data['new_position'] ?? $exitInterview->new_position,
            'new_salary_increase_pct' => $data['new_salary_increase_pct'] ?? null,
            'rating_role_clarity' => $data['rating_role_clarity'] ?? null,
            'rating_work_environment' => $data['rating_work_environment'] ?? null,
            'rating_direct_supervisor' => $data['rating_direct_supervisor'] ?? null,
            'rating_compensation' => $data['rating_compensation'] ?? null,
            'rating_career_opportunity' => $data['rating_career_opportunity'] ?? null,
            'rating_overall_experience' => $data['rating_overall_experience'] ?? null,
            'would_recommend' => isset($data['would_recommend']) ? (bool) $data['would_recommend'] : null,
            'willing_to_rejoin' => isset($data['willing_to_rejoin']) ? (bool) $data['willing_to_rejoin'] : null,
            'best_experience' => $data['best_experience'] ?? null,
            'improvement_suggestions' => $data['improvement_suggestions'] ?? null,
            'status' => ExitInterviewStatus::SUBMITTED,
        ]);

        return $exitInterview->fresh();
    }
}
