<?php

declare(strict_types=1);

namespace App\Domain\Training\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Enums\TrainingType;
use App\Domain\Training\Models\EmployeeTraining;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class RequestTrainingAction
{
    public function execute(
        Employee $employee,
        array $data
    ): EmployeeTraining {
        $startDate = CarbonImmutable::parse($data['start_date']);
        $endDate = CarbonImmutable::parse($data['end_date']);

        if ($endDate->lt($startDate)) {
            throw ValidationException::withMessages([
                'end_date' => 'Tanggal selesai pelatihan tidak boleh lebih awal dari tanggal mulai.',
            ]);
        }

        $type = TrainingType::from($data['training_type'] ?? 'external');

        return EmployeeTraining::create([
            'company_id' => $employee->company_id,
            'employee_id' => $employee->id,
            'title' => trim($data['title']),
            'training_type' => $type,
            'provider' => trim($data['provider']),
            'location' => isset($data['location']) ? trim($data['location']) : null,
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
            'cost' => (float) ($data['cost'] ?? 0),
            'status' => TrainingStatus::PENDING,
        ]);
    }
}
