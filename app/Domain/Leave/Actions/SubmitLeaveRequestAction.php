<?php

declare(strict_types=1);

namespace App\Domain\Leave\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Enums\ApprovalActionType;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\ApprovalAction;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Leave\Models\LeaveType;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubmitLeaveRequestAction
{
    /**
     * Calculate total leave days between dates based on leave type rules.
     */
    public function calculateDays(CarbonImmutable $startDate, CarbonImmutable $endDate, LeaveType $leaveType): int
    {
        $period = CarbonPeriod::create($startDate, $endDate);
        $days = 0;

        foreach ($period as $date) {
            $carbonDate = CarbonImmutable::instance($date);
            // Maternity is calculated in calendar days; others in working days (Mon-Fri)
            if ($leaveType->code === 'MATERNITY' || ! $carbonDate->isWeekend()) {
                $days++;
            }
        }

        return max(1, $days);
    }

    /**
     * Submit a new leave request with balance verification and overlapping check.
     *
     * @throws ValidationException
     */
    public function execute(
        Employee $employee,
        LeaveType $leaveType,
        CarbonImmutable $startDate,
        CarbonImmutable $endDate,
        string $reason,
        ?string $attachmentPath = null,
        ?User $submittedByUser = null
    ): LeaveRequest {
        if ($endDate->lessThan($startDate)) {
            throw ValidationException::withMessages([
                'end_date' => 'Tanggal selesai cuti tidak boleh mendahului tanggal mulai.',
            ]);
        }

        // 1. Calculate requested working days
        $totalDays = $this->calculateDays($startDate, $endDate, $leaveType);

        // 2. Validate medical / document attachment requirement
        if ($leaveType->requires_attachment && empty($attachmentPath)) {
            throw ValidationException::withMessages([
                'attachment' => "Pengajuan {$leaveType->name} wajib menyertakan dokumen surat keterangan/lampiran.",
            ]);
        }

        // 3. Validate annual balance deduction if applicable
        if ($leaveType->deducts_annual_balance || $leaveType->code === 'ANNUAL') {
            $year = $startDate->year;
            $balance = LeaveBalance::where('employee_id', $employee->id)
                ->where('leave_type_id', $leaveType->id)
                ->where('year', $year)
                ->first();

            $remaining = (float) ($balance?->remaining_days ?? 0);
            if ($remaining < $totalDays) {
                throw ValidationException::withMessages([
                    'total_days' => "Saldo cuti tidak mencukupi. Pengajuan: {$totalDays} hari, sisa saldo tahun {$year}: {$remaining} hari.",
                ]);
            }
        }

        // 4. Check for overlapping active requests
        $startStr = $startDate->toDateString();
        $endStr = $endDate->toDateString();

        $overlapping = LeaveRequest::where('employee_id', $employee->id)
            ->whereIn('status', [
                LeaveRequestStatus::PENDING,
                LeaveRequestStatus::APPROVED_BY_MANAGER,
                LeaveRequestStatus::APPROVED,
            ])
            ->where(function ($query) use ($startStr, $endStr) {
                $query->whereBetween('start_date', [$startStr, $endStr])
                    ->orWhereBetween('end_date', [$startStr, $endStr])
                    ->orWhere(function ($q) use ($startStr, $endStr) {
                        $q->where('start_date', '<=', $startStr)
                            ->where('end_date', '>=', $endStr);
                    });
            })
            ->exists();

        if ($overlapping) {
            throw ValidationException::withMessages([
                'start_date' => 'Anda sudah memiliki pengajuan cuti aktif pada rentang tanggal tersebut.',
            ]);
        }

        return DB::transaction(function () use (
            $employee,
            $leaveType,
            $startDate,
            $endDate,
            $totalDays,
            $reason,
            $attachmentPath,
            $submittedByUser
        ) {
            $request = LeaveRequest::create([
                'employee_id' => $employee->id,
                'leave_type_id' => $leaveType->id,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'total_days' => $totalDays,
                'reason' => $reason,
                'attachment_path' => $attachmentPath,
                'status' => LeaveRequestStatus::PENDING,
            ]);

            ApprovalAction::create([
                'approvable_type' => LeaveRequest::class,
                'approvable_id' => $request->id,
                'user_id' => $submittedByUser?->id ?? $employee->user?->id,
                'action' => ApprovalActionType::SUBMITTED,
                'comments' => 'Pengajuan cuti baru diajukan oleh karyawan.',
            ]);

            return $request;
        });
    }
}
