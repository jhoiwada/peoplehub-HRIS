<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Support;

class OvertimeRateCalculator
{
    /**
     * Calculate overtime multiplier hours according to Kepmenakertrans No. 102/2004 & PP 35/2021.
     *
     * @param  int  $durationMinutes  Total overtime duration in minutes
     * @param  bool  $isHoliday  Whether overtime is performed on weekend or official public holiday
     * @return float Multiplier hours used for pay calculation
     */
    public static function calculateMultiplier(int $durationMinutes, bool $isHoliday = false): float
    {
        if ($durationMinutes <= 0) {
            return 0.0;
        }

        $totalHours = $durationMinutes / 60.0;

        if (! $isHoliday) {
            // Workday: 1st hour x 1.5, subsequent hours x 2.0
            if ($totalHours <= 1.0) {
                return round($totalHours * 1.5, 2);
            }

            $firstHourMultiplier = 1.0 * 1.5;
            $subsequentHoursMultiplier = ($totalHours - 1.0) * 2.0;

            return round($firstHourMultiplier + $subsequentHoursMultiplier, 2);
        }

        // Weekend / Public Holiday:
        // First 8 hours x 2.0
        // 9th hour x 3.0
        // 10th hour and beyond x 4.0
        if ($totalHours <= 8.0) {
            return round($totalHours * 2.0, 2);
        }

        $multiplier = 8.0 * 2.0; // 16.0

        if ($totalHours <= 9.0) {
            $multiplier += ($totalHours - 8.0) * 3.0;
        } else {
            $multiplier += 1.0 * 3.0; // 9th hour = 3.0
            $multiplier += ($totalHours - 9.0) * 4.0;
        }

        return round($multiplier, 2);
    }

    /**
     * Calculate statutory hourly rate (1/173 of monthly fixed wages).
     */
    public static function calculateHourlyRate(float $monthlyFixedWages): float
    {
        if ($monthlyFixedWages <= 0) {
            return 0.0;
        }

        return round($monthlyFixedWages / 173.0, 2);
    }

    /**
     * Calculate total overtime pay compensation.
     */
    public static function calculateAmount(float $multiplierHours, float $hourlyRate): float
    {
        return round($multiplierHours * $hourlyRate, 2);
    }
}
