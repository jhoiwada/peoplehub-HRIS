<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Support;

class Haversine
{
    private const EARTH_RADIUS_METERS = 6371000;

    /**
     * Calculate the great-circle distance between two GPS coordinates in meters.
     */
    public static function calculate(float $lat1, float $lon1, float $lat2, float $lon2): int
    {
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);

        $a = sin($dLat / 2) * sin($dLat / 2) +
            cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
            sin($dLon / 2) * sin($dLon / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return (int) round(self::EAR_RADIUS_METERS() * $c);
    }

    private static function EAR_RADIUS_METERS(): int
    {
        return self::EARTH_RADIUS_METERS;
    }
}
