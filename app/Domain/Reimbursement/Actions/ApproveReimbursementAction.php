<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Actions;

use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class ApproveReimbursementAction
{
    public function execute(ReimbursementRequest $request, User $approver): ReimbursementRequest
    {
        $isSuperAdmin = $approver->hasRole('super_admin');
        $isHrOrFinance = $approver->hasRole('hr_admin') || $approver->hasRole('payroll_officer') || $approver->can('employee.view');
        $isManager = $request->employee->manager_id && $approver->employee && $approver->employee->id === $request->employee->manager_id;

        if ($request->status === ReimbursementStatus::PENDING) {
            // If approver is direct manager (and not super/HR doing final approval)
            if ($isManager && ! $isHrOrFinance && ! $isSuperAdmin) {
                $request->update([
                    'status' => ReimbursementStatus::APPROVED_BY_MANAGER,
                    'approved_by_manager_id' => $approver->id,
                    'approved_by_manager_at' => now(),
                ]);
            } else {
                // If approver is HR/Finance or Super Admin (or employee has no manager)
                $request->update([
                    'status' => ReimbursementStatus::APPROVED,
                    'approved_by_finance_id' => $approver->id,
                    'approved_by_finance_at' => now(),
                    // If manager approval hadn't happened, fill it too
                    'approved_by_manager_id' => $request->approved_by_manager_id ?? $approver->id,
                    'approved_by_manager_at' => $request->approved_by_manager_at ?? now(),
                ]);
            }

            return $request->fresh(['employee', 'type', 'managerApprover', 'financeApprover']);
        }

        if ($request->status === ReimbursementStatus::APPROVED_BY_MANAGER) {
            if (! $isHrOrFinance && ! $isSuperAdmin) {
                throw ValidationException::withMessages([
                    'status' => 'Persetujuan tahap akhir (Finance/HR) hanya dapat diproses oleh bagian Keuangan / HR Administrator.',
                ]);
            }

            $request->update([
                'status' => ReimbursementStatus::APPROVED,
                'approved_by_finance_id' => $approver->id,
                'approved_by_finance_at' => now(),
            ]);

            return $request->fresh(['employee', 'type', 'managerApprover', 'financeApprover']);
        }

        throw ValidationException::withMessages([
            'status' => 'Pengajuan klaim ini tidak dalam status yang dapat disetujui.',
        ]);
    }
}
