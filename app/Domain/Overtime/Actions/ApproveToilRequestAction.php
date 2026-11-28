<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\ToilLedgerType;
use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Domain\Overtime\Models\ToilBalance;
use App\Domain\Overtime\Models\ToilLedger;
use App\Domain\Overtime\Models\ToilRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveToilRequestAction
{
    /**
     * Approve a TOIL (Time-Off in Lieu) request and deduct the balance.
     *
     * @throws ValidationException
     */
    public function execute(ToilRequest $toilRequest, User $approver): ToilRequest
    {
        if ($toilRequest->status !== ToilRequestStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan TOIL ini sudah tidak dapat disetujui (status: '.$toilRequest->status->value.').',
            ]);
        }

        $employee = $toilRequest->employee;
        $isManager = $employee->manager_id !== null && $employee->manager?->user?->id === $approver->id;
        $isHrOrSuper = $approver->hasRole(['super_admin', 'hr_admin']) || $approver->can('attendance.manage');

        if (! $isManager && ! $isHrOrSuper) {
            throw ValidationException::withMessages([
                'approval' => 'Anda tidak memiliki wewenang untuk menyetujui permohonan TOIL ini.',
            ]);
        }

        return DB::transaction(function () use ($toilRequest, $employee, $approver) {
            $balance = ToilBalance::firstOrCreate(
                ['employee_id' => $employee->id],
                [
                    'balance_hours' => 0,
                    'total_earned_hours' => 0,
                    'total_used_hours' => 0,
                    'total_expired_hours' => 0,
                ]
            );

            if ((float) $balance->balance_hours < (float) $toilRequest->hours_requested) {
                throw ValidationException::withMessages([
                    'balance' => 'Saldo jam TOIL karyawan tidak mencukupi untuk dipotong. Sisa saldo: '.$balance->balance_hours.' jam.',
                ]);
            }

            $balance->balance_hours = (float) $balance->balance_hours - (float) $toilRequest->hours_requested;
            $balance->total_used_hours = (float) $balance->total_used_hours + (float) $toilRequest->hours_requested;
            $balance->save();

            $dateFormatted = $toilRequest->date instanceof CarbonImmutable
                ? $toilRequest->date->format('d/m/Y')
                : CarbonImmutable::parse($toilRequest->date)->format('d/m/Y');

            ToilLedger::create([
                'employee_id' => $employee->id,
                'overtime_id' => null,
                'toil_request_id' => $toilRequest->id,
                'type' => ToilLedgerType::DEBIT,
                'hours' => $toilRequest->hours_requested,
                'balance_after' => $balance->balance_hours,
                'effective_date' => $toilRequest->date,
                'notes' => 'Pengambilan istirahat pengganti pada tanggal '.$dateFormatted.' ('.$toilRequest->hours_requested.' jam)',
                'created_by' => $approver->id,
            ]);

            $toilRequest->update([
                'status' => ToilRequestStatus::APPROVED,
                'approved_by' => $approver->id,
                'approved_at' => CarbonImmutable::now(),
            ]);

            return $toilRequest->fresh();
        });
    }
}
