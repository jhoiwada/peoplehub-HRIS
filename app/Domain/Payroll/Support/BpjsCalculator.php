<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Support;

class BpjsCalculator
{
    public const HEALTH_WAGE_CAP = 12000000.0;

    public const JP_WAGE_CAP = 10042300.0;

    /**
     * Calculate BPJS Kesehatan and BPJS Ketenagakerjaan contributions.
     *
     * @param  float  $baseWages  Fixed wages (Gaji Pokok + Tunjangan Tetap)
     * @param  bool  $healthActive  Whether BPJS Kesehatan is active
     * @param  bool  $tkActive  Whether BPJS Ketenagakerjaan is active
     * @return array Breakdown of company and employee portions
     */
    public static function calculate(float $baseWages, bool $healthActive = true, bool $tkActive = true): array
    {
        // 1. BPJS Kesehatan (Cap: Rp 12.000.000)
        $healthWageBasis = min($baseWages, self::HEALTH_WAGE_CAP);
        $healthCompany = $healthActive ? round($healthWageBasis * 0.04, 2) : 0.0;
        $healthEmployee = $healthActive ? round($healthWageBasis * 0.01, 2) : 0.0;

        // 2. BPJS Ketenagakerjaan
        // JKK: 0.24% (Perusahaan)
        $jkkCompany = $tkActive ? round($baseWages * 0.0024, 2) : 0.0;
        // JKM: 0.30% (Perusahaan)
        $jkmCompany = $tkActive ? round($baseWages * 0.0030, 2) : 0.0;
        // JHT: 3.7% (Perusahaan), 2.0% (Karyawan)
        $jhtCompany = $tkActive ? round($baseWages * 0.037, 2) : 0.0;
        $jhtEmployee = $tkActive ? round($baseWages * 0.02, 2) : 0.0;

        // JP: 2.0% (Perusahaan), 1.0% (Karyawan) (Cap: Rp 10.042.300)
        $jpWageBasis = min($baseWages, self::JP_WAGE_CAP);
        $jpCompany = $tkActive ? round($jpWageBasis * 0.02, 2) : 0.0;
        $jpEmployee = $tkActive ? round($jpWageBasis * 0.01, 2) : 0.0;

        $totalCompany = $healthCompany + $jkkCompany + $jkmCompany + $jhtCompany + $jpCompany;
        $totalEmployee = $healthEmployee + $jhtEmployee + $jpEmployee;

        return [
            'health_company' => $healthCompany,
            'health_employee' => $healthEmployee,
            'jkk_company' => $jkkCompany,
            'jkm_company' => $jkmCompany,
            'jht_company' => $jhtCompany,
            'jht_employee' => $jhtEmployee,
            'jp_company' => $jpCompany,
            'jp_employee' => $jpEmployee,
            'total_company' => round($totalCompany, 2),
            'total_employee' => round($totalEmployee, 2),
        ];
    }
}
