<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\CorrectionType;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Domain\Employee\Models\Employee;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class SubmitAttendanceCorrectionAction
{
    /**
     * Submit an attendance correction request.
     *
     * @throws ValidationException
     */
    public function execute(
        Employee $employee,
        string $date,
        CorrectionType|string $correctionType,
        ?string $requestedClockInAt,
        ?string $requestedClockOutAt,
        string $reason,
        ?string $attachmentPath = null
    ): AttendanceCorrection {
        $typeEnum = is_string($correctionType) ? CorrectionType::from($correctionType) : $correctionType;
        $correctionDate = CarbonImmutable::parse($date)->toDateString();
        $today = CarbonImmutable::now()->toDateString();

        // 1. Validation: Cannot correct future date
        if ($correctionDate > $today) {
            throw ValidationException::withMessages([
                'date' => 'Tanggal koreksi tidak boleh melebihi hari ini.',
            ]);
        }

        // 2. Validation: No duplicate pending request for the same date
        $existingPending = AttendanceCorrection::where('employee_id', $employee->id)
            ->whereDate('date', $correctionDate)
            ->where('status', CorrectionStatus::PENDING)
            ->exists();

        if ($existingPending) {
            throw ValidationException::withMessages([
                'date' => 'Sudah ada permohonan koreksi absensi yang masih menunggu persetujuan untuk tanggal ini.',
            ]);
        }

        // 3. Find existing attendance record if any
        $attendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $correctionDate)
            ->first();

        // Parse datetime values
        $clockInDateTime = null;
        if (in_array($typeEnum, [CorrectionType::CLOCK_IN, CorrectionType::BOTH]) && $requestedClockInAt) {
            $clockInDateTime = CarbonImmutable::parse($correctionDate.' '.$requestedClockInAt);
        }

        $clockOutDateTime = null;
        if (in_array($typeEnum, [CorrectionType::CLOCK_OUT, CorrectionType::BOTH]) && $requestedClockOutAt) {
            $clockOutDateTime = CarbonImmutable::parse($correctionDate.' '.$requestedClockOutAt);
        }

        return AttendanceCorrection::create([
            'employee_id' => $employee->id,
            'attendance_id' => $attendance?->id,
            'date' => $correctionDate,
            'correction_type' => $typeEnum,
            'requested_clock_in_at' => $clockInDateTime,
            'requested_clock_out_at' => $clockOutDateTime,
            'reason' => $reason,
            'attachment_path' => $attachmentPath,
            'status' => CorrectionStatus::PENDING,
        ]);
    }
}
