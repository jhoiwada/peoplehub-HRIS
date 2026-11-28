<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\ShiftSwapStatus;
use App\Domain\Attendance\Models\ShiftSwapRequest;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Employee\Models\Employee;
use Illuminate\Validation\ValidationException;

class SubmitShiftSwapAction
{
    /**
     * Submit a shift swap request between two employees.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function execute(Employee $requester, array $data): ShiftSwapRequest
    {
        $requesterSchedule = WorkSchedule::find($data['requester_schedule_id']);
        $targetEmployee = Employee::find($data['target_employee_id']);
        $targetSchedule = WorkSchedule::find($data['target_schedule_id']);

        if (! $requesterSchedule || $requesterSchedule->employee_id !== $requester->id) {
            throw ValidationException::withMessages([
                'requester_schedule_id' => 'Jadwal kerja Anda yang dipilih tidak valid.',
            ]);
        }

        if (! $targetEmployee || $targetEmployee->id === $requester->id) {
            throw ValidationException::withMessages([
                'target_employee_id' => 'Karyawan rekan kerja tujuan tidak boleh sama dengan diri Anda sendiri.',
            ]);
        }

        if (! $targetSchedule || $targetSchedule->employee_id !== $targetEmployee->id) {
            throw ValidationException::withMessages([
                'target_schedule_id' => 'Jadwal kerja milik rekan yang dipilih tidak valid.',
            ]);
        }

        // Check if either schedule is already in an active pending swap
        $alreadyPending = ShiftSwapRequest::where('status', ShiftSwapStatus::PENDING)
            ->where(function ($query) use ($requesterSchedule, $targetSchedule) {
                $query->where('requester_schedule_id', $requesterSchedule->id)
                    ->orWhere('target_schedule_id', $requesterSchedule->id)
                    ->orWhere('requester_schedule_id', $targetSchedule->id)
                    ->orWhere('target_schedule_id', $targetSchedule->id);
            })
            ->exists();

        if ($alreadyPending) {
            throw ValidationException::withMessages([
                'requester_schedule_id' => 'Salah satu jadwal kerja yang dipilih sedang dalam proses pengajuan tukar shift lain.',
            ]);
        }

        return ShiftSwapRequest::create([
            'requester_id' => $requester->id,
            'requester_schedule_id' => $requesterSchedule->id,
            'target_employee_id' => $targetEmployee->id,
            'target_schedule_id' => $targetSchedule->id,
            'reason' => $data['reason'],
            'status' => ShiftSwapStatus::PENDING,
        ]);
    }
}
