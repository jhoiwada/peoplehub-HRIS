<?php

declare(strict_types=1);

namespace App\Domain\Contract\Actions;

use Carbon\CarbonImmutable;

class CalculatePkwtCompensationAction
{
    public function execute(string $startDate, ?string $endDate, float $baseSalary): float
    {
        if (! $endDate || $baseSalary <= 0) {
            return 0.0;
        }

        $start = CarbonImmutable::parse($startDate);
        $end = CarbonImmutable::parse($endDate);

        if ($end->lt($start)) {
            return 0.0;
        }

        // Hitung masa kerja inklusif (tanggal akhir dihitung sebagai hari kerja penuh)
        $inclusiveEnd = $end->addDay();
        $fullMonths = (int) $start->diffInMonths($inclusiveEnd);

        // Tambahkan sisa hari proporsional jika ada
        $monthsAdded = $start->addMonths($fullMonths);
        $remainingDays = $monthsAdded->diffInDays($inclusiveEnd);
        $fraction = $remainingDays > 0 ? ($remainingDays / 30.0) : 0.0;

        $totalMonths = $fullMonths + $fraction;

        if ($totalMonths < 1.0) {
            return 0.0;
        }

        // PP 35/2021 Pasal 15: Kompensasi = (Masa Kerja dalam Bulan / 12) * 1 Bulan Upah
        return round(($totalMonths / 12.0) * $baseSalary, 2);
    }
}
