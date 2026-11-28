<?php

declare(strict_types=1);

namespace Tests\Unit\Overtime;

use App\Domain\Overtime\Support\OvertimeRateCalculator;

test('workday overtime calculates 1.5x for first hour and 2x for remaining hours', function () {
    // 1 hour (60 min) -> 1 * 1.5 = 1.5
    expect(OvertimeRateCalculator::calculateMultiplier(60, false))->toBe(1.50);

    // 2 hours (120 min) -> 1 * 1.5 + 1 * 2 = 3.5
    expect(OvertimeRateCalculator::calculateMultiplier(120, false))->toBe(3.50);

    // 3 hours (180 min) -> 1 * 1.5 + 2 * 2 = 5.5
    expect(OvertimeRateCalculator::calculateMultiplier(180, false))->toBe(5.50);

    // 90 minutes (1.5 hours) -> 1 * 1.5 + 0.5 * 2 = 2.5
    expect(OvertimeRateCalculator::calculateMultiplier(90, false))->toBe(2.50);
});

test('holiday overtime calculates 2x first 8 hours, 3x for 9th hour, 4x beyond', function () {
    // 4 hours (240 min) -> 4 * 2 = 8.0
    expect(OvertimeRateCalculator::calculateMultiplier(240, true))->toBe(8.00);

    // 8 hours (480 min) -> 8 * 2 = 16.0
    expect(OvertimeRateCalculator::calculateMultiplier(480, true))->toBe(16.00);

    // 9 hours (540 min) -> 16 + 1 * 3 = 19.0
    expect(OvertimeRateCalculator::calculateMultiplier(540, true))->toBe(19.00);

    // 10 hours (600 min) -> 16 + 3 + 1 * 4 = 23.0
    expect(OvertimeRateCalculator::calculateMultiplier(600, true))->toBe(23.00);
});

test('calculates hourly rate as 1/173 of monthly wages', function () {
    // Basic salary Rp 8,650,000 / 173 = Rp 50,000 / hour
    $monthlyWages = 8650000.0;
    expect(OvertimeRateCalculator::calculateHourlyRate($monthlyWages))->toBe(50000.00);

    // Total compensation for 3 hours on workday (5.5 multiplier hours x Rp 50,000 = Rp 275,000)
    $amount = OvertimeRateCalculator::calculateAmount(5.50, 50000.00);
    expect($amount)->toBe(275000.00);
});
