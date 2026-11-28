<?php

declare(strict_types=1);

namespace App\Domain\Leave\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Enums\LeaveLedgerType;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveLedger;
use App\Domain\Leave\Models\LeaveType;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AllocateAnnualLeaveAction
{
    /**
     * Allocate annual leave quota to an employee and record it in the ledger.
     */
    public function execute(
        Employee $employee,
        int $year,
        float $days = 12.0,
        ?string $description = null,
        ?User $creator = null
    ): LeaveBalance {
        return DB::transaction(function () use ($employee, $year, $days, $description, $creator) {
            $annualType = LeaveType::where('company_id', $employee->company_id)
                ->where('code', 'ANNUAL')
                ->firstOrFail();

            $balance = LeaveBalance::firstOrNew([
                'employee_id' => $employee->id,
                'leave_type_id' => $annualType->id,
                'year' => $year,
            ]);

            $balance->allocated_days = (float) ($balance->allocated_days ?? 0) + $days;
            $balance->remaining_days = max(0, (float) $balance->allocated_days - (float) ($balance->used_days ?? 0));
            $balance->save();

            LeaveLedger::create([
                'employee_id' => $employee->id,
                'leave_type_id' => $annualType->id,
                'leave_request_id' => null,
                'type' => LeaveLedgerType::CREDIT,
                'days' => $days,
                'description' => $description ?? "Alokasi hak cuti tahunan periode {$year}",
                'created_by' => $creator?->id,
            ]);

            return $balance;
        });
    }
}
