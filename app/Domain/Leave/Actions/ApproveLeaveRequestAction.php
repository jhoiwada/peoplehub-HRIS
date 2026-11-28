<?php

declare(strict_types=1);

namespace App\Domain\Leave\Actions;

use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Leave\Enums\ApprovalActionType;
use App\Domain\Leave\Enums\LeaveLedgerType;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\ApprovalAction;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveLedger;
use App\Domain\Leave\Models\LeaveRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveLeaveRequestAction
{
    /**
     * Approve a leave request with multi-stage workflow, ledger deduction, and attendance sync.
     *
     * @throws ValidationException
     */
    public function execute(
        LeaveRequest $leaveRequest,
        User $approver,
        ?string $comments = null
    ): LeaveRequest {
        if (! in_array($leaveRequest->status, [LeaveRequestStatus::PENDING, LeaveRequestStatus::APPROVED_BY_MANAGER], true)) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan cuti ini sudah tidak dapat disetujui (status: '.$leaveRequest->status->value.').',
            ]);
        }

        $employee = $leaveRequest->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('leave.approve');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menyetujui pengajuan cuti ini.',
            ]);
        }

        return DB::transaction(function () use ($leaveRequest, $approver, $comments, $isHrOrSuper) {
            // Determine next status:
            // If already approved by manager OR approver is HR/Super Admin -> Final APPROVED
            $isFinal = ($leaveRequest->status === LeaveRequestStatus::APPROVED_BY_MANAGER) || $isHrOrSuper;
            $newStatus = $isFinal ? LeaveRequestStatus::APPROVED : LeaveRequestStatus::APPROVED_BY_MANAGER;

            $leaveRequest->update([
                'status' => $newStatus,
                'approved_by' => $isFinal ? $approver->id : $leaveRequest->approved_by,
                'approved_at' => $isFinal ? CarbonImmutable::now() : $leaveRequest->approved_at,
            ]);

            ApprovalAction::create([
                'approvable_type' => LeaveRequest::class,
                'approvable_id' => $leaveRequest->id,
                'user_id' => $approver->id,
                'action' => ApprovalActionType::APPROVED,
                'comments' => $comments ?? ($isFinal ? 'Pengajuan cuti disetujui secara final.' : 'Disetujui oleh atasan langsung (Manajer).'),
            ]);

            // Final approval: debit ledger, update balances, and sync attendance days
            if ($isFinal) {
                $leaveType = $leaveRequest->leaveType;
                $year = CarbonImmutable::parse($leaveRequest->start_date)->year;

                if ($leaveType->deducts_annual_balance || $leaveType->code === 'ANNUAL') {
                    $balance = LeaveBalance::where('employee_id', $leaveRequest->employee_id)
                        ->where('leave_type_id', $leaveType->id)
                        ->where('year', $year)
                        ->first();

                    if ($balance) {
                        $balance->used_days = (float) $balance->used_days + $leaveRequest->total_days;
                        $balance->remaining_days = max(0, (float) $balance->allocated_days - (float) $balance->used_days);
                        $balance->save();
                    }

                    LeaveLedger::create([
                        'employee_id' => $leaveRequest->employee_id,
                        'leave_type_id' => $leaveType->id,
                        'leave_request_id' => $leaveRequest->id,
                        'type' => LeaveLedgerType::DEBIT,
                        'days' => $leaveRequest->total_days,
                        'description' => "Pemotongan cuti disetujui: {$leaveRequest->reason}",
                        'created_by' => $approver->id,
                    ]);
                }

                // Sync each working day to attendance table with status = leave
                $period = CarbonPeriod::create(
                    CarbonImmutable::parse($leaveRequest->start_date),
                    CarbonImmutable::parse($leaveRequest->end_date)
                );

                foreach ($period as $date) {
                    $carbonDate = CarbonImmutable::instance($date);
                    if ($leaveType->code === 'MATERNITY' || ! $carbonDate->isWeekend()) {
                        Attendance::updateOrCreate(
                            [
                                'employee_id' => $leaveRequest->employee_id,
                                'date' => $carbonDate->toDateString(),
                            ],
                            [
                                'status' => AttendanceStatus::LEAVE,
                                'work_minutes' => 0,
                                'late_minutes' => 0,
                                'early_leave_minutes' => 0,
                            ]
                        );
                    }
                }
            }

            return $leaveRequest->fresh();
        });
    }
}
