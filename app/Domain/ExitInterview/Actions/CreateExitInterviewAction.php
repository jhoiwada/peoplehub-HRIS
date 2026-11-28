<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Models\ExitInterview;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class CreateExitInterviewAction
{
    /**
     * @param array<string, mixed> $data
     */
    public function execute(array $data, User $creator): ExitInterview
    {
        $employee = Employee::findOrFail($data['employee_id']);

        // Pastikan tidak ada sesi wawancara aktif (scheduled atau submitted) untuk karyawan ini
        $activeExisting = ExitInterview::where('employee_id', $employee->id)
            ->whereIn('status', [ExitInterviewStatus::SCHEDULED, ExitInterviewStatus::SUBMITTED])
            ->first();

        if ($activeExisting) {
            throw ValidationException::withMessages([
                'employee_id' => 'Karyawan ini telah memiliki sesi wawancara keluar yang sedang aktif atau dijadwalkan.',
            ]);
        }

        $companyId = $data['company_id'] ?? $employee->company_id;

        return ExitInterview::create([
            'company_id' => $companyId,
            'employee_id' => $employee->id,
            'interviewer_id' => $data['interviewer_id'] ?? null,
            'offboarding_checklist_id' => $data['offboarding_checklist_id'] ?? null,
            'status' => ExitInterviewStatus::SCHEDULED,
            'interview_date' => $data['interview_date'],
            'scheduled_at' => $data['scheduled_at'] ?? null,
            'destination_company' => $data['destination_company'] ?? null,
            'new_position' => $data['new_position'] ?? null,
        ]);
    }
}
