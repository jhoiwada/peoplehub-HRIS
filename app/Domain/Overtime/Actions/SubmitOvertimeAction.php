<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Support\OvertimeRateCalculator;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class SubmitOvertimeAction
{
    /**
     * Submit an overtime request (SPL) with statutory rate and multiplier calculation.
     *
     * @throws ValidationException
     */
    public function execute(
        Employee $employee,
        CarbonImmutable $date,
        string $startTime,
        string $endTime,
        string $reason,
        OvertimeCompensationType $compensationType = OvertimeCompensationType::PAID,
        ?bool $isHoliday = null,
        ?float $hourlyRate = null
    ): Overtime {
        $dateStr = $date->toDateString();
        $start = CarbonImmutable::parse("{$dateStr} {$startTime}");
        $end = CarbonImmutable::parse("{$dateStr} {$endTime}");

        if ($end->lessThanOrEqualTo($start)) {
            throw ValidationException::withMessages([
                'end_time' => 'Jam selesai lembur harus lebih besar dari jam mulai lembur.',
            ]);
        }

        $durationMinutes = abs((int) $end->diffInMinutes($start));
        if ($durationMinutes < 30) {
            throw ValidationException::withMessages([
                'duration' => 'Durasi kerja lembur minimal adalah 30 menit.',
            ]);
        }

        // Determine if holiday / weekend if not explicitly passed
        $holiday = $isHoliday ?? $date->isWeekend();

        // Calculate statutory multiplier hours (Kepmenakertrans 102/2004)
        $multiplierHours = OvertimeRateCalculator::calculateMultiplier($durationMinutes, $holiday);

        // Hourly rate: if not passed, use statutory 1/173 of basic salary or 0
        $rate = $hourlyRate ?? 0.0;
        $calculatedAmount = OvertimeRateCalculator::calculateAmount($multiplierHours, $rate);

        // Check overlapping overtime on the same date
        $overlapping = Overtime::where('employee_id', $employee->id)
            ->whereDate('date', $dateStr)
            ->whereIn('status', [OvertimeStatus::PENDING, OvertimeStatus::APPROVED])
            ->where(function ($q) use ($startTime, $endTime) {
                $q->whereBetween('start_time', [$startTime, $endTime])
                    ->orWhereBetween('end_time', [$startTime, $endTime]);
            })
            ->exists();

        if ($overlapping) {
            throw ValidationException::withMessages([
                'start_time' => 'Anda sudah memiliki permohonan lembur aktif pada jam tersebut di hari yang sama.',
            ]);
        }

        return Overtime::create([
            'employee_id' => $employee->id,
            'date' => $dateStr,
            'start_time' => $startTime,
            'end_time' => $endTime,
            'duration_minutes' => $durationMinutes,
            'is_holiday' => $holiday,
            'multiplier_hours' => $multiplierHours,
            'hourly_rate' => $rate,
            'calculated_amount' => $calculatedAmount,
            'compensation_type' => $compensationType,
            'reason' => $reason,
            'status' => OvertimeStatus::PENDING,
        ]);
    }
}
