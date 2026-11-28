<?php

declare(strict_types=1);

namespace App\Domain\Travel\Actions;

use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ApproveBusinessTripFinanceAction
{
    /**
     * Approve business trip at HR / Finance level (Level 2), issuing official SPPD.
     *
     * @throws ValidationException
     */
    public function execute(BusinessTrip $trip, User $approver): BusinessTrip
    {
        if ($trip->status !== BusinessTripStatus::PENDING_HR_FINANCE) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan dinas ini belum disetujui atasan atau sudah diproses (status: '.$trip->status->value.').',
            ]);
        }

        $isHrFinance = $approver->hasRole(['super_admin', 'hr_admin', 'finance'])
            || $approver->can('payroll.manage')
            || $approver->can('attendance.manage');

        if (! $isHrFinance) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang HR/Finance untuk menyetujui anggaran dinas ini.',
            ]);
        }

        $sppdNumber = $trip->sppd_number;
        if (! $sppdNumber) {
            $departure = CarbonImmutable::parse($trip->departure_date);
            $romanMonths = [
                1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV', 5 => 'V', 6 => 'VI',
                7 => 'VII', 8 => 'VIII', 9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
            ];
            $romanMonth = $romanMonths[$departure->month] ?? 'I';
            $deptCode = $trip->employee->department?->code ?? 'GEN';
            $yearCount = BusinessTrip::whereYear('departure_date', $departure->year)->whereNotNull('sppd_number')->count() + 1;
            $sequence = str_pad((string) $yearCount, 3, '0', STR_PAD_LEFT);
            $sppdNumber = "{$sequence}/SPPD/{$deptCode}/PH/{$romanMonth}/{$departure->year}";
        }

        $trip->update([
            'sppd_number' => $sppdNumber,
            'status' => BusinessTripStatus::APPROVED,
            'finance_approved_by' => $approver->id,
            'finance_approved_at' => CarbonImmutable::now(),
        ]);

        return $trip->fresh();
    }
}
