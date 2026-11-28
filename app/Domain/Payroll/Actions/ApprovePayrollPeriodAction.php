<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Actions;

use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApprovePayrollPeriodAction
{
    public function execute(PayrollPeriod $period, User $approver): PayrollPeriod
    {
        if ($period->status !== PayrollPeriodStatus::CALCULATED) {
            throw ValidationException::withMessages([
                'status' => 'Hanya periode penggajian yang berstatus dihitung (Calculated) yang dapat disetujui.',
            ]);
        }

        return DB::transaction(function () use ($period, $approver) {
            $period->update([
                'status' => PayrollPeriodStatus::APPROVED,
                'approved_by' => $approver->id,
                'approved_at' => now(),
            ]);

            $period->payslips()->update([
                'status' => PayslipStatus::PUBLISHED,
            ]);

            return $period->fresh(['payslips.employee', 'approver']);
        });
    }
}
