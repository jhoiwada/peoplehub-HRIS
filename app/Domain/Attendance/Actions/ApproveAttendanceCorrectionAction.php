<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\AttendanceSource;
use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\CorrectionType;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveAttendanceCorrectionAction
{
    /**
     * Approve attendance correction and synchronize attendance record.
     *
     * @throws ValidationException
     */
    public function execute(AttendanceCorrection $correction, User $approver): AttendanceCorrection
    {
        if ($correction->status !== CorrectionStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Permohonan koreksi ini sudah diproses sebelumnya.',
            ]);
        }

        return DB::transaction(function () use ($correction, $approver) {
            $now = CarbonImmutable::now();
            $correctionDate = $correction->date->toDateString();

            $attendance = $correction->attendance_id
                ? Attendance::find($correction->attendance_id)
                : Attendance::where('employee_id', $correction->employee_id)
                    ->where(function ($q) use ($correctionDate) {
                        $q->where('date', $correctionDate)
                            ->orWhereDate('date', $correctionDate);
                    })
                    ->first();

            if (! $attendance) {
                $schedule = WorkSchedule::where('employee_id', $correction->employee_id)
                    ->whereDate('date', $correctionDate)
                    ->first();
                $shiftId = $schedule?->shift_id ?? Shift::where('is_active', true)->first()?->id ?? 1;

                $attendance = new Attendance([
                    'employee_id' => $correction->employee_id,
                    'date' => $correctionDate,
                    'shift_id' => $shiftId,
                    'source' => AttendanceSource::WEB,
                    'status' => AttendanceStatus::PRESENT,
                ]);
            }

            if (in_array($correction->correction_type, [CorrectionType::CLOCK_IN, CorrectionType::BOTH])) {
                $attendance->clock_in_at = $correction->requested_clock_in_at;
            }

            if (in_array($correction->correction_type, [CorrectionType::CLOCK_OUT, CorrectionType::BOTH])) {
                $attendance->clock_out_at = $correction->requested_clock_out_at;
            }

            if ($attendance->clock_in_at && $attendance->clock_out_at) {
                $in = CarbonImmutable::parse($attendance->clock_in_at);
                $out = CarbonImmutable::parse($attendance->clock_out_at);
                $attendance->work_minutes = abs((int) $out->diffInMinutes($in));
            }

            // Recalculate late status against shift start and tolerance threshold
            $attendance->loadMissing('shift');
            if ($attendance->shift && $attendance->clock_in_at) {
                $shiftStart = CarbonImmutable::parse($correctionDate.' '.$attendance->shift->start_time);
                $clockIn = CarbonImmutable::parse($attendance->clock_in_at);
                $lateToleranceMinutes = $attendance->shift->late_tolerance_minutes ?? 15;
                $allowedClockIn = $shiftStart->addMinutes($lateToleranceMinutes);

                if ($clockIn->greaterThan($allowedClockIn)) {
                    $attendance->late_minutes = (int) $clockIn->diffInMinutes($shiftStart);
                } else {
                    $attendance->late_minutes = 0;
                }
            }

            $attendance->status = AttendanceStatus::PRESENT;
            $attendance->save();

            $correction->update([
                'attendance_id' => $attendance->id,
                'status' => CorrectionStatus::APPROVED,
                'approved_by' => $approver->id,
                'approved_at' => $now,
            ]);

            return $correction;
        });
    }
}
