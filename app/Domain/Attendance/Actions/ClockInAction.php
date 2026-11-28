<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Enums\AttendanceSource;
use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Attendance\Support\Haversine;
use App\Domain\Employee\Models\Employee;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ClockInAction
{
    /**
     * Perform employee clock-in with server-side geofencing validation and late calculation.
     *
     * @throws ValidationException
     */
    public function execute(
        Employee $employee,
        float $lat,
        float $lng,
        ?string $photoPath = null,
        AttendanceSource $source = AttendanceSource::WEB,
        ?string $ipAddress = null,
        ?string $userAgent = null,
        ?CarbonImmutable $clockInTime = null
    ): Attendance {
        $now = $clockInTime ?? CarbonImmutable::now();
        $today = $now->toDateString();

        // 1. Check duplicate clock in
        $existing = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $today)
            ->first();

        if ($existing && $existing->clock_in_at !== null) {
            throw ValidationException::withMessages([
                'clock_in' => 'Anda sudah melakukan presensi masuk (Clock In) untuk hari ini.',
            ]);
        }

        // 2. Validate GPS geofence against employee branch
        $branch = $employee->branch;
        $distanceMeters = null;

        if ($branch && $branch->hasCoordinates()) {
            $distanceMeters = Haversine::calculate(
                (float) $branch->latitude,
                (float) $branch->longitude,
                $lat,
                $lng
            );

            $radius = $branch->geofence_radius_m ?? 100;
            if ($distanceMeters > $radius) {
                throw ValidationException::withMessages([
                    'location' => "Presensi ditolak: Anda berada di luar radius kantor ({$distanceMeters}m dari batas maksimal {$radius}m pada {$branch->name}).",
                ]);
            }
        }

        // 3. Determine assigned shift
        $schedule = WorkSchedule::with('shift')
            ->where('employee_id', $employee->id)
            ->whereDate('date', $today)
            ->first();

        if ($schedule && $schedule->is_off) {
            throw ValidationException::withMessages([
                'schedule' => 'Hari ini adalah jadwal libur (Off) Anda.',
            ]);
        }

        $shift = $schedule?->shift ?? Shift::where('company_id', $employee->company_id)
            ->where('is_active', true)
            ->first();

        // 4. Calculate late minutes
        $lateMinutes = 0;
        $status = AttendanceStatus::PRESENT;

        if ($shift) {
            $shiftStart = CarbonImmutable::parse($today.' '.$shift->start_time);
            $toleranceLimit = $shiftStart->addMinutes($shift->late_tolerance_min);

            if ($now->greaterThan($toleranceLimit)) {
                $status = AttendanceStatus::LATE;
                $lateMinutes = abs((int) $shiftStart->diffInMinutes($now));
            }
        }

        // 5. Create or update attendance record
        return Attendance::updateOrCreate(
            [
                'employee_id' => $employee->id,
                'date' => $today,
            ],
            [
                'shift_id' => $shift?->id,
                'clock_in_at' => $now,
                'clock_in_lat' => $lat,
                'clock_in_lng' => $lng,
                'clock_in_distance_m' => $distanceMeters,
                'clock_in_photo_path' => $photoPath,
                'source' => $source,
                'status' => $status,
                'late_minutes' => $lateMinutes,
                'ip_address' => $ipAddress,
                'user_agent' => $userAgent,
            ]
        );
    }
}
