<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Actions;

use App\Domain\Attendance\Models\WorkSchedule;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignRosterScheduleAction
{
    /**
     * Bulk assign work schedules / shift rosters for employees across a date range.
     *
     * @param  array<int>  $employeeIds
     * @param  array<int, array{shift_id: int|null, is_off: bool}>|null  $pattern
     *
     * @throws ValidationException
     */
    public function execute(
        array $employeeIds,
        CarbonImmutable $startDate,
        CarbonImmutable $endDate,
        ?int $fixedShiftId = null,
        bool $isOff = false,
        ?array $pattern = null
    ): int {
        if ($endDate->lt($startDate)) {
            throw ValidationException::withMessages([
                'end_date' => 'Tanggal akhir jadwal tidak boleh sebelum tanggal mulai.',
            ]);
        }

        if (empty($employeeIds)) {
            throw ValidationException::withMessages([
                'employee_ids' => 'Pilih minimal satu karyawan untuk penugasan roster.',
            ]);
        }

        return DB::transaction(function () use ($employeeIds, $startDate, $endDate, $fixedShiftId, $isOff, $pattern) {
            $totalAssigned = 0;
            $daysCount = $startDate->diffInDays($endDate) + 1;

            foreach ($employeeIds as $employeeId) {
                for ($i = 0; $i < $daysCount; $i++) {
                    $currentDate = $startDate->addDays($i);

                    if (! empty($pattern)) {
                        $patternItem = $pattern[$i % count($pattern)];
                        $targetShiftId = $patternItem['shift_id'] ?? null;
                        $targetIsOff = (bool) ($patternItem['is_off'] ?? false);
                    } else {
                        $targetShiftId = $fixedShiftId;
                        $targetIsOff = $isOff;
                    }

                    WorkSchedule::updateOrCreate(
                        [
                            'employee_id' => $employeeId,
                            'date' => $currentDate->toDateString(),
                        ],
                        [
                            'shift_id' => $targetIsOff ? null : $targetShiftId,
                            'is_off' => $targetIsOff,
                        ]
                    );

                    $totalAssigned++;
                }
            }

            return $totalAssigned;
        });
    }
}
