<?php

declare(strict_types=1);

namespace Tests\Unit\Payroll;

use App\Domain\Payroll\Support\BpjsCalculator;

test('bpjs calculation respects statutory rates and caps', function () {
    // Salary Rp 10,000,000
    $base = 10000000.0;
    $res = BpjsCalculator::calculate($base);

    // Health: 4% company (400,000), 1% employee (100,000)
    expect($res['health_company'])->toBe(400000.00)
        ->and($res['health_employee'])->toBe(100000.00);

    // JKK: 0.24% company (24,000)
    expect($res['jkk_company'])->toBe(24000.00);

    // JKM: 0.30% company (30,000)
    expect($res['jkm_company'])->toBe(30000.00);

    // JHT: 3.7% company (370,000), 2.0% employee (200,000)
    expect($res['jht_company'])->toBe(370000.00)
        ->and($res['jht_employee'])->toBe(200000.00);

    // JP: 2.0% company (200,000), 1.0% employee (100,000)
    expect($res['jp_company'])->toBe(200000.00)
        ->and($res['jp_employee'])->toBe(100000.00);

    // Total employee deduction: 100,000 (health) + 200,000 (jht) + 100,000 (jp) = 400,000
    expect($res['total_employee'])->toBe(400000.00);
});

test('bpjs caps are enforced for high salaries above 12 million', function () {
    // High salary Rp 20,000,000
    $base = 20000000.0;
    $res = BpjsCalculator::calculate($base);

    // Health capped at 12,000,000 -> 4% = 480,000, 1% = 120,000
    expect($res['health_company'])->toBe(480000.00)
        ->and($res['health_employee'])->toBe(120000.00);

    // JP capped at 10,042,300 -> 2% = 200,846, 1% = 100,423
    expect($res['jp_company'])->toBe(200846.00)
        ->and($res['jp_employee'])->toBe(100423.00);

    // JHT has no cap: 20,000,000 * 2% = 400,000
    expect($res['jht_employee'])->toBe(400000.00);
});
