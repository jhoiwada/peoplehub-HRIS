<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Actions;

use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Recruitment\Enums\JobPostingStatus;
use App\Domain\Recruitment\Models\JobPosting;
use Carbon\CarbonImmutable;

class CreateJobPostingAction
{
    public function execute(Company $company, array $data): JobPosting
    {
        $department = Department::findOrFail((int) $data['department_id']);

        $jobCode = isset($data['job_code']) && trim($data['job_code']) !== ''
            ? trim($data['job_code'])
            : $this->generateJobCode($company->id, $department);

        $employmentType = isset($data['employment_type'])
            ? EmploymentStatus::from($data['employment_type'])
            : EmploymentStatus::PERMANENT;

        $status = isset($data['status'])
            ? JobPostingStatus::from($data['status'])
            : JobPostingStatus::PUBLISHED;

        $publishedAt = $status === JobPostingStatus::PUBLISHED
            ? CarbonImmutable::now()
            : null;

        return JobPosting::create([
            'company_id' => $company->id,
            'department_id' => $department->id,
            'position_id' => ! empty($data['position_id']) ? (int) $data['position_id'] : null,
            'job_code' => $jobCode,
            'title' => trim($data['title']),
            'employment_type' => $employmentType,
            'slots' => (int) ($data['slots'] ?? 1),
            'min_salary' => isset($data['min_salary']) && $data['min_salary'] !== '' ? (float) $data['min_salary'] : null,
            'max_salary' => isset($data['max_salary']) && $data['max_salary'] !== '' ? (float) $data['max_salary'] : null,
            'requirements' => trim($data['requirements']),
            'job_description' => trim($data['job_description']),
            'status' => $status,
            'published_at' => $publishedAt,
        ]);
    }

    private function generateJobCode(int $companyId, Department $department): string
    {
        $deptCode = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $department->code ?: $department->name));
        $prefix = sprintf('JOB-%s', substr($deptCode, 0, 4));

        $count = JobPosting::where('company_id', $companyId)
            ->where('department_id', $department->id)
            ->count() + 1;

        return sprintf('%s-%03d', $prefix, $count);
    }
}
