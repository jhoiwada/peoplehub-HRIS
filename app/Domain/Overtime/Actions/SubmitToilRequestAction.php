<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Overtime\Enums\ToilDurationType;
use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Domain\Overtime\Models\ToilBalance;
use App\Domain\Overtime\Models\ToilRequest;
use Illuminate\Validation\ValidationException;

class SubmitToilRequestAction
{
    /**
     * Submit a new TOIL (Time-Off in Lieu) rest request.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function execute(Employee $employee, array $data): ToilRequest
    {
        $durationType = $data['duration_type'] instanceof ToilDurationType
            ? $data['duration_type']
            : ToilDurationType::from($data['duration_type']);

        $hours = match ($durationType) {
            ToilDurationType::FULL_DAY => 8.0,
            ToilDurationType::HALF_DAY => 4.0,
            ToilDurationType::CUSTOM_HOURS => isset($data['hours_requested']) ? (float) $data['hours_requested'] : 0.0,
        };

        if ($hours <= 0) {
            throw ValidationException::withMessages([
                'hours_requested' => 'Durasi jam istirahat pengganti yang diajukan harus lebih dari 0 jam.',
            ]);
        }

        $balance = ToilBalance::where('employee_id', $employee->id)->first();
        $currentBalance = (float) ($balance?->balance_hours ?? 0);

        if ($currentBalance < $hours) {
            throw ValidationException::withMessages([
                'hours_requested' => "Saldo jam istirahat pengganti (TOIL) tidak mencukupi. Sisa saldo aktif Anda: {$currentBalance} jam, dibutuhkan: {$hours} jam.",
            ]);
        }

        return ToilRequest::create([
            'employee_id' => $employee->id,
            'date' => $data['date'],
            'duration_type' => $durationType,
            'hours_requested' => $hours,
            'start_time' => $data['start_time'] ?? null,
            'end_time' => $data['end_time'] ?? null,
            'reason' => $data['reason'],
            'status' => ToilRequestStatus::PENDING,
        ]);
    }
}
