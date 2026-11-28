<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Support\Haversine;
use App\Domain\Employee\Models\Employee;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ClockOutAction
{
    /**
     * Perform employee clock-out with work duration and early leave calculation.
     *
     * @throws ValidationException
     */
    public function execute(
        Employee $employee,
        float $lat,
        float $lng,
        ?string $photoPath = null,
        ?CarbonImmutable $clockOutTime = null
    ): Attendance {
        $now = $clockOutTime ?? CarbonImmutable::now();
        $today = $now->toDateString();

        $attendance = Attendance::with('shift')
            ->where('employee_id', $employee->id)
            ->whereDate('date', $today)
            ->first();

        if (! $attendance || $attendance->clock_in_at === null) {
            throw ValidationException::withMessages([
                'clock_out' => 'Anda belum melakukan Clock In hari ini.',
            ]);
        }

        if ($attendance->clock_out_at !== null) {
            throw ValidationException::withMessages([
                'clock_out' => 'Anda sudah melakukan Clock Out sebelumnya.',
            ]);
        }

        // Calculate distance from branch
        $branch = $employee->branch;
        $distanceMeters = null;

        if ($branch && $branch->hasCoordinates()) {
            $distanceMeters = Haversine::calculate(
                (float) $branch->latitude,
                (float) $branch->longitude,
                $lat,
                $lng
            );
        }

        // Calculate work duration
        $clockIn = CarbonImmutable::parse($attendance->clock_in_at);
        $totalMinutes = abs((int) $now->diffInMinutes($clockIn));

        // Deduct break if shift defines it and worked over 4 hours (240 min)
        $breakMinutes = $attendance->shift ? $attendance->shift->break_minutes : 0;
        $workMinutes = $totalMinutes > 240 ? max(0, $totalMinutes - $breakMinutes) : $totalMinutes;

        // Calculate early leave minutes
        $earlyLeaveMinutes = 0;
        if ($attendance->shift) {
            $shiftEnd = CarbonImmutable::parse($today.' '.$attendance->shift->end_time);
            $earlyToleranceLimit = $shiftEnd->subMinutes($attendance->shift->early_leave_tolerance_min);

            if ($now->lessThan($earlyToleranceLimit)) {
                $earlyLeaveMinutes = abs((int) $shiftEnd->diffInMinutes($now));
            }
        }

        $attendance->update([
            'clock_out_at' => $now,
            'clock_out_lat' => $lat,
            'clock_out_lng' => $lng,
            'clock_out_distance_m' => $distanceMeters,
            'clock_out_photo_path' => $photoPath,
            'work_minutes' => $workMinutes,
            'early_leave_minutes' => $earlyLeaveMinutes,
        ]);

        return $attendance->fresh();
    }
}
