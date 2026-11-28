<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Actions;

use App\Domain\Recruitment\Enums\ApplicationStage;
use App\Domain\Recruitment\Models\JobApplication;
use App\Domain\Recruitment\Models\JobPosting;
use Illuminate\Validation\ValidationException;

class SubmitApplicationAction
{
    public function execute(JobPosting $jobPosting, array $data): JobApplication
    {
        if (! $jobPosting->isOpen()) {
            throw ValidationException::withMessages([
                'job_posting' => 'Lowongan pekerjaan ini telah ditutup dan tidak menerima lamaran baru.',
            ]);
        }

        return JobApplication::create([
            'job_posting_id' => $jobPosting->id,
            'applicant_name' => trim($data['applicant_name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => trim($data['phone']),
            'resume_url' => isset($data['resume_url']) ? trim($data['resume_url']) : null,
            'expected_salary' => isset($data['expected_salary']) && $data['expected_salary'] !== '' ? (float) $data['expected_salary'] : null,
            'current_stage' => ApplicationStage::APPLIED,
        ]);
    }
}
