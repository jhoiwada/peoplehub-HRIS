<?php

declare(strict_types=1);

namespace App\Domain\Travel\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Enums\TransportMode;
use App\Domain\Travel\Models\BusinessTrip;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class CreateBusinessTripAction
{
    /**
     * Create and submit a new Business Trip request with automated SPPD number.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function execute(Employee $employee, array $data): BusinessTrip
    {
        $departure = CarbonImmutable::parse($data['departure_date']);
        $return = CarbonImmutable::parse($data['return_date']);

        if ($return->lt($departure)) {
            throw ValidationException::withMessages([
                'return_date' => 'Tanggal kembali dinas tidak boleh mendahului tanggal keberangkatan.',
            ]);
        }

        $totalDays = $departure->diffInDays($return) + 1;
        $perDiemRate = isset($data['per_diem_daily_rate']) ? (float) $data['per_diem_daily_rate'] : 250000.0;
        $perDiemTotal = $perDiemRate * $totalDays;

        $transportCost = isset($data['estimated_transport_cost']) ? (float) $data['estimated_transport_cost'] : 0.0;
        $accommodationCost = isset($data['estimated_accommodation_cost']) ? (float) $data['estimated_accommodation_cost'] : 0.0;
        $otherCost = isset($data['estimated_other_cost']) ? (float) $data['estimated_other_cost'] : 0.0;

        $totalEstimated = $perDiemTotal + $transportCost + $accommodationCost + $otherCost;
        $cashAdvance = isset($data['cash_advance_requested']) ? min((float) $data['cash_advance_requested'], $totalEstimated) : 0.0;

        $transportMode = $data['transport_mode'] instanceof TransportMode
            ? $data['transport_mode']
            : TransportMode::from($data['transport_mode']);

        // Generate official SPPD Number: {SEQ}/SPPD/{DEPT}/PH/{ROMAN_MONTH}/{YEAR}
        $romanMonths = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV', 5 => 'V', 6 => 'VI',
            7 => 'VII', 8 => 'VIII', 9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
        ];
        $romanMonth = $romanMonths[$departure->month] ?? 'I';
        $deptCode = $employee->department?->code ?? 'GEN';

        $yearCount = BusinessTrip::whereYear('departure_date', $departure->year)->count() + 1;
        $sequence = str_pad((string) $yearCount, 3, '0', STR_PAD_LEFT);
        $sppdNumber = "{$sequence}/SPPD/{$deptCode}/PH/{$romanMonth}/{$departure->year}";

        return BusinessTrip::create([
            'employee_id' => $employee->id,
            'sppd_number' => $sppdNumber,
            'title' => $data['title'],
            'origin' => $data['origin'],
            'destination' => $data['destination'],
            'departure_date' => $departure->toDateString(),
            'return_date' => $return->toDateString(),
            'total_days' => $totalDays,
            'transport_mode' => $transportMode,
            'purpose' => $data['purpose'],
            'per_diem_daily_rate' => $perDiemRate,
            'per_diem_total' => $perDiemTotal,
            'estimated_transport_cost' => $transportCost,
            'estimated_accommodation_cost' => $accommodationCost,
            'estimated_other_cost' => $otherCost,
            'total_estimated_cost' => $totalEstimated,
            'cash_advance_requested' => $cashAdvance,
            'status' => BusinessTripStatus::PENDING_MANAGER,
        ]);
    }
}
