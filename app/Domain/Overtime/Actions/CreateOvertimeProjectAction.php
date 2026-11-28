<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\OvertimeProjectStatus;
use App\Domain\Overtime\Models\OvertimeProject;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class CreateOvertimeProjectAction
{
    /**
     * @param array<string, mixed> $data
     */
    public function execute(array $data, User $creator): OvertimeProject
    {
        $companyId = $data['company_id'] ?? $creator->employee?->company_id;

        if (OvertimeProject::where('code', $data['code'])->exists()) {
            throw ValidationException::withMessages([
                'code' => 'Kode proyek lembur ini sudah digunakan.',
            ]);
        }

        return OvertimeProject::create([
            'company_id' => $companyId,
            'department_id' => $data['department_id'] ?? null,
            'code' => strtoupper($data['code']),
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'budget_hours' => $data['budget_hours'],
            'budget_amount' => $data['budget_amount'] ?? null,
            'used_hours' => 0,
            'used_amount' => 0,
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'status' => OvertimeProjectStatus::ACTIVE,
        ]);
    }
}
