<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Support;

use App\Domain\Payroll\Enums\TerCategory;

class TerTaxCalculator
{
    /**
     * Get TER Category (A, B, C) based on employee PTKP status.
     */
    public static function getCategory(string $ptkp): TerCategory
    {
        return TerCategory::fromPtkp($ptkp);
    }

    /**
     * Look up the effective tax rate percentage based on PP No. 58/2023 & PMK 168/2023.
     */
    public static function getRate(float $monthlyGross, TerCategory $category): float
    {
        if ($monthlyGross <= 0) {
            return 0.0;
        }

        return match ($category) {
            TerCategory::A => self::getRateCategoryA($monthlyGross),
            TerCategory::B => self::getRateCategoryB($monthlyGross),
            TerCategory::C => self::getRateCategoryC($monthlyGross),
        };
    }

    /**
     * Calculate monthly PPh 21 amount using the TER scheme.
     */
    public static function calculateTax(float $monthlyGross, string $ptkp): array
    {
        $category = self::getCategory($ptkp);
        $rate = self::getRate($monthlyGross, $category);
        $taxAmount = round($monthlyGross * ($rate / 100), 2);

        return [
            'category' => $category->value,
            'rate' => $rate,
            'tax_amount' => $taxAmount,
        ];
    }

    private static function getRateCategoryA(float $gross): float
    {
        if ($gross <= 5400000) {
            return 0.0;
        }
        if ($gross <= 5650000) {
            return 0.25;
        }
        if ($gross <= 5950000) {
            return 0.50;
        }
        if ($gross <= 6300000) {
            return 0.75;
        }
        if ($gross <= 6750000) {
            return 1.00;
        }
        if ($gross <= 7500000) {
            return 1.25;
        }
        if ($gross <= 8550000) {
            return 1.50;
        }
        if ($gross <= 9650000) {
            return 1.75;
        }
        if ($gross <= 10050000) {
            return 2.00;
        }
        if ($gross <= 10350000) {
            return 2.25;
        }
        if ($gross <= 10700000) {
            return 2.50;
        }
        if ($gross <= 11050000) {
            return 3.00;
        }
        if ($gross <= 11600000) {
            return 3.50;
        }
        if ($gross <= 12500000) {
            return 4.00;
        }
        if ($gross <= 13750000) {
            return 5.00;
        }
        if ($gross <= 15100000) {
            return 6.00;
        }
        if ($gross <= 16950000) {
            return 7.00;
        }
        if ($gross <= 19750000) {
            return 8.00;
        }
        if ($gross <= 24100000) {
            return 9.00;
        }
        if ($gross <= 26450000) {
            return 10.00;
        }
        if ($gross <= 28000000) {
            return 11.00;
        }
        if ($gross <= 30050000) {
            return 12.00;
        }
        if ($gross <= 32400000) {
            return 13.00;
        }
        if ($gross <= 35400000) {
            return 14.00;
        }
        if ($gross <= 39100000) {
            return 15.00;
        }
        if ($gross <= 43850000) {
            return 16.00;
        }
        if ($gross <= 47800000) {
            return 17.00;
        }
        if ($gross <= 51400000) {
            return 18.00;
        }
        if ($gross <= 56300000) {
            return 19.00;
        }
        if ($gross <= 62200000) {
            return 20.00;
        }
        if ($gross <= 68600000) {
            return 21.00;
        }
        if ($gross <= 77500000) {
            return 22.00;
        }
        if ($gross <= 89000000) {
            return 23.00;
        }
        if ($gross <= 103000000) {
            return 24.00;
        }
        if ($gross <= 125000000) {
            return 25.00;
        }
        if ($gross <= 157000000) {
            return 26.00;
        }
        if ($gross <= 206000000) {
            return 27.00;
        }
        if ($gross <= 337000000) {
            return 28.00;
        }
        if ($gross <= 454000000) {
            return 29.00;
        }
        if ($gross <= 550000000) {
            return 30.00;
        }
        if ($gross <= 695000000) {
            return 31.00;
        }
        if ($gross <= 910000000) {
            return 32.00;
        }
        if ($gross <= 1400000000) {
            return 33.00;
        }

        return 34.00;
    }

    private static function getRateCategoryB(float $gross): float
    {
        if ($gross <= 6200000) {
            return 0.0;
        }
        if ($gross <= 6500000) {
            return 0.25;
        }
        if ($gross <= 6850000) {
            return 0.50;
        }
        if ($gross <= 7300000) {
            return 0.75;
        }
        if ($gross <= 9200000) {
            return 1.00;
        }
        if ($gross <= 10750000) {
            return 1.50;
        }
        if ($gross <= 11250000) {
            return 2.00;
        }
        if ($gross <= 11600000) {
            return 2.50;
        }
        if ($gross <= 12600000) {
            return 3.00;
        }
        if ($gross <= 13600000) {
            return 4.00;
        }
        if ($gross <= 14950000) {
            return 5.00;
        }
        if ($gross <= 16400000) {
            return 6.00;
        }
        if ($gross <= 18450000) {
            return 7.00;
        }
        if ($gross <= 21850000) {
            return 8.00;
        }
        if ($gross <= 26000000) {
            return 9.00;
        }
        if ($gross <= 27700000) {
            return 10.00;
        }
        if ($gross <= 29350000) {
            return 11.00;
        }
        if ($gross <= 31450000) {
            return 12.00;
        }
        if ($gross <= 33950000) {
            return 13.00;
        }
        if ($gross <= 37100000) {
            return 14.00;
        }
        if ($gross <= 41100000) {
            return 15.00;
        }
        if ($gross <= 45800000) {
            return 16.00;
        }
        if ($gross <= 49500000) {
            return 17.00;
        }
        if ($gross <= 53800000) {
            return 18.00;
        }
        if ($gross <= 58500000) {
            return 19.00;
        }
        if ($gross <= 64000000) {
            return 20.00;
        }
        if ($gross <= 71000000) {
            return 21.00;
        }
        if ($gross <= 80000000) {
            return 22.00;
        }
        if ($gross <= 93000000) {
            return 23.00;
        }
        if ($gross <= 109000000) {
            return 24.00;
        }
        if ($gross <= 129000000) {
            return 25.00;
        }
        if ($gross <= 163000000) {
            return 26.00;
        }
        if ($gross <= 211000000) {
            return 27.00;
        }
        if ($gross <= 374000000) {
            return 28.00;
        }
        if ($gross <= 459000000) {
            return 29.00;
        }
        if ($gross <= 555000000) {
            return 30.00;
        }
        if ($gross <= 704000000) {
            return 31.00;
        }
        if ($gross <= 957000000) {
            return 32.00;
        }
        if ($gross <= 1405000000) {
            return 33.00;
        }

        return 34.00;
    }

    private static function getRateCategoryC(float $gross): float
    {
        if ($gross <= 6600000) {
            return 0.0;
        }
        if ($gross <= 6950000) {
            return 0.25;
        }
        if ($gross <= 7350000) {
            return 0.50;
        }
        if ($gross <= 7800000) {
            return 0.75;
        }
        if ($gross <= 8850000) {
            return 1.00;
        }
        if ($gross <= 9800000) {
            return 1.25;
        }
        if ($gross <= 10950000) {
            return 1.50;
        }
        if ($gross <= 11200000) {
            return 1.75;
        }
        if ($gross <= 12050000) {
            return 2.00;
        }
        if ($gross <= 12950000) {
            return 3.00;
        }
        if ($gross <= 14150000) {
            return 4.00;
        }
        if ($gross <= 15550000) {
            return 5.00;
        }
        if ($gross <= 17050000) {
            return 6.00;
        }
        if ($gross <= 19500000) {
            return 7.00;
        }
        if ($gross <= 22700000) {
            return 8.00;
        }
        if ($gross <= 26600000) {
            return 9.00;
        }
        if ($gross <= 28100000) {
            return 10.00;
        }
        if ($gross <= 30100000) {
            return 11.00;
        }
        if ($gross <= 32600000) {
            return 12.00;
        }
        if ($gross <= 35400000) {
            return 13.00;
        }
        if ($gross <= 38900000) {
            return 14.00;
        }
        if ($gross <= 43000000) {
            return 15.00;
        }
        if ($gross <= 47400000) {
            return 16.00;
        }
        if ($gross <= 51200000) {
            return 17.00;
        }
        if ($gross <= 55800000) {
            return 18.00;
        }
        if ($gross <= 60400000) {
            return 19.00;
        }
        if ($gross <= 66700000) {
            return 20.00;
        }
        if ($gross <= 74500000) {
            return 21.00;
        }
        if ($gross <= 83200000) {
            return 22.00;
        }
        if ($gross <= 95600000) {
            return 23.00;
        }
        if ($gross <= 110000000) {
            return 24.00;
        }
        if ($gross <= 134000000) {
            return 25.00;
        }
        if ($gross <= 169000000) {
            return 26.00;
        }
        if ($gross <= 221000000) {
            return 27.00;
        }
        if ($gross <= 390000000) {
            return 28.00;
        }
        if ($gross <= 463000000) {
            return 29.00;
        }
        if ($gross <= 561000000) {
            return 30.00;
        }
        if ($gross <= 709000000) {
            return 31.00;
        }
        if ($gross <= 965000000) {
            return 32.00;
        }
        if ($gross <= 1419000000) {
            return 33.00;
        }

        return 34.00;
    }
}
