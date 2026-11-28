<?php

declare(strict_types=1);

namespace Tests\Unit\Payroll;

use App\Domain\Payroll\Enums\TerCategory;
use App\Domain\Payroll\Support\TerTaxCalculator;

test('ptkp mapping to ter categories a b c is accurate', function () {
    expect(TerTaxCalculator::getCategory('TK/0'))->toBe(TerCategory::A)
        ->and(TerTaxCalculator::getCategory('TK/1'))->toBe(TerCategory::A)
        ->and(TerTaxCalculator::getCategory('K/0'))->toBe(TerCategory::A)
        ->and(TerTaxCalculator::getCategory('TK/2'))->toBe(TerCategory::B)
        ->and(TerTaxCalculator::getCategory('K/1'))->toBe(TerCategory::B)
        ->and(TerTaxCalculator::getCategory('K/2'))->toBe(TerCategory::B)
        ->and(TerTaxCalculator::getCategory('K/3'))->toBe(TerCategory::C);
});

test('ter category a bracket rates match pp 58 2023', function () {
    // Up to 5.4M -> 0%
    expect(TerTaxCalculator::getRate(5400000, TerCategory::A))->toBe(0.0);

    // 6.5M -> 1.0%
    expect(TerTaxCalculator::getRate(6500000, TerCategory::A))->toBe(1.00);

    // 10M -> 2.0%
    expect(TerTaxCalculator::getRate(10000000, TerCategory::A))->toBe(2.00);

    // 15M -> 6.0%
    expect(TerTaxCalculator::getRate(15000000, TerCategory::A))->toBe(6.00);
});

test('ter tax calculation returns category, rate and correct tax amount', function () {
    // Gross Rp 10,000,000 with PTKP TK/0 (Category A -> 2.0% -> Rp 200,000)
    $res = TerTaxCalculator::calculateTax(10000000, 'TK/0');

    expect($res['category'])->toBe('A')
        ->and($res['rate'])->toBe(2.00)
        ->and($res['tax_amount'])->toBe(200000.00);
});
