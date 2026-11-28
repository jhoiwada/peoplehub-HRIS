<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\ToilLedgerType;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Models\ToilBalance;
use App\Domain\Overtime\Models\ToilLedger;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class CreditToilFromOvertimeAction
{
    /**
     * Credit compensatory time-off (TOIL) hours from an approved overtime request.
     */
    public function execute(Overtime $overtime): ToilLedger
    {
        return DB::transaction(function () use ($overtime) {
            $hours = (float) $overtime->multiplier_hours > 0
                ? (float) $overtime->multiplier_hours
                : round($overtime->duration_minutes / 60, 2);

            $balance = ToilBalance::firstOrCreate(
                ['employee_id' => $overtime->employee_id],
                [
                    'balance_hours' => 0,
                    'total_earned_hours' => 0,
                    'total_used_hours' => 0,
                    'total_expired_hours' => 0,
                ]
            );

            $balance->balance_hours = (float) $balance->balance_hours + $hours;
            $balance->total_earned_hours = (float) $balance->total_earned_hours + $hours;
            $balance->save();

            $effectiveDate = CarbonImmutable::parse($overtime->date);
            $expiresAt = $effectiveDate->addDays(90);

            return ToilLedger::create([
                'employee_id' => $overtime->employee_id,
                'overtime_id' => $overtime->id,
                'toil_request_id' => null,
                'type' => ToilLedgerType::CREDIT,
                'hours' => $hours,
                'balance_after' => $balance->balance_hours,
                'effective_date' => $effectiveDate->toDateString(),
                'expires_at' => $expiresAt->toDateString(),
                'notes' => 'Kredit hak istirahat pengganti dari lembur tanggal '.$effectiveDate->format('d/m/Y').' ('.$hours.' jam)',
                'created_by' => $overtime->approved_by,
            ]);
        });
    }
}
