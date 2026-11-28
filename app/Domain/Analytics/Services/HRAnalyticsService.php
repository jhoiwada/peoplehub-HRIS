<?php

declare(strict_types=1);

namespace App\Domain\Analytics\Services;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Department;
use Carbon\CarbonImmutable;

class HRAnalyticsService
{
    public function getAnalyticsData(?int $companyId = null, ?int $year = null): array
    {
        $year = $year ?? CarbonImmutable::now()->year;

        $headcountSummary = $this->getHeadcountSummary($companyId, $year);
        $turnoverTrends = $this->getTurnoverTrends($companyId, $year);
        $demographics = $this->getDemographics($companyId);
        $departmentBreakdown = $this->getDepartmentBreakdown($companyId, $year);

        return [
            'year' => $year,
            'summary' => $headcountSummary,
            'turnoverTrends' => $turnoverTrends,
            'demographics' => $demographics,
            'departments' => $departmentBreakdown,
        ];
    }

    public function getHeadcountSummary(?int $companyId, int $year): array
    {
        $startOfYear = CarbonImmutable::create($year, 1, 1)->startOfDay();
        $endOfYear = CarbonImmutable::create($year, 12, 31)->endOfDay();
        $now = CarbonImmutable::now();

        $query = Employee::query();
        if ($companyId) {
            $query->where('company_id', $companyId);
        }

        $allEmployees = $query->get();

        $totalActive = $allEmployees->where('status', EmployeeStatus::ACTIVE)->count();

        $joinedThisYear = $allEmployees->filter(function (Employee $emp) use ($startOfYear, $endOfYear) {
            if (! $emp->join_date) {
                return false;
            }
            $joinDate = CarbonImmutable::parse($emp->join_date);

            return $joinDate->betweenIncluded($startOfYear, $endOfYear);
        })->count();

        $leftThisYear = $allEmployees->filter(function (Employee $emp) use ($startOfYear, $endOfYear) {
            if ($emp->status !== EmployeeStatus::RESIGNED && $emp->status !== EmployeeStatus::TERMINATED) {
                return false;
            }
            if ($emp->resign_date) {
                $resignDate = CarbonImmutable::parse($emp->resign_date);

                return $resignDate->betweenIncluded($startOfYear, $endOfYear);
            }

            return $emp->updated_at->betweenIncluded($startOfYear, $endOfYear);
        })->count();

        $beginningHeadcount = $allEmployees->filter(function (Employee $emp) use ($startOfYear) {
            $joinedBefore = $emp->join_date && CarbonImmutable::parse($emp->join_date)->lte($startOfYear);
            $notLeftYet = ! $emp->resign_date || CarbonImmutable::parse($emp->resign_date)->gte($startOfYear);

            return $joinedBefore && $notLeftYet;
        })->count();

        $endingHeadcount = $totalActive;
        $avgHeadcount = ($beginningHeadcount + $endingHeadcount) / 2;
        if ($avgHeadcount <= 0) {
            $avgHeadcount = max(1, $totalActive);
        }

        $turnoverRate = round(($leftThisYear / $avgHeadcount) * 100, 1);
        $retentionRate = max(0.0, round(100 - $turnoverRate, 1));

        return [
            'total_active' => $totalActive,
            'joined_this_year' => $joinedThisYear,
            'left_this_year' => $leftThisYear,
            'turnover_rate' => $turnoverRate,
            'retention_rate' => $retentionRate,
            'avg_headcount' => round($avgHeadcount, 1),
        ];
    }

    public function getTurnoverTrends(?int $companyId, int $year): array
    {
        $query = Employee::query();
        if ($companyId) {
            $query->where('company_id', $companyId);
        }
        $employees = $query->get();

        $months = [];
        $monthNames = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'Mei', 6 => 'Jun',
            7 => 'Jul', 8 => 'Agu', 9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
        ];

        for ($m = 1; $m <= 12; $m++) {
            $startOfMonth = CarbonImmutable::create($year, $m, 1)->startOfMonth();
            $endOfMonth = $startOfMonth->endOfMonth();

            $joined = $employees->filter(function (Employee $emp) use ($startOfMonth, $endOfMonth) {
                if (! $emp->join_date) {
                    return false;
                }
                $join = CarbonImmutable::parse($emp->join_date);

                return $join->betweenIncluded($startOfMonth, $endOfMonth);
            })->count();

            $left = $employees->filter(function (Employee $emp) use ($startOfMonth, $endOfMonth) {
                if ($emp->status !== EmployeeStatus::RESIGNED && $emp->status !== EmployeeStatus::TERMINATED) {
                    return false;
                }
                if ($emp->resign_date) {
                    $resign = CarbonImmutable::parse($emp->resign_date);

                    return $resign->betweenIncluded($startOfMonth, $endOfMonth);
                }

                return $emp->updated_at->betweenIncluded($startOfMonth, $endOfMonth);
            })->count();

            $activeAtMonthEnd = $employees->filter(function (Employee $emp) use ($endOfMonth) {
                $joined = $emp->join_date && CarbonImmutable::parse($emp->join_date)->lte($endOfMonth);
                $stillHere = ! $emp->resign_date || CarbonImmutable::parse($emp->resign_date)->gt($endOfMonth);

                return $joined && $stillHere;
            })->count();

            $rate = $activeAtMonthEnd > 0 ? round(($left / $activeAtMonthEnd) * 100, 1) : 0.0;

            $months[] = [
                'month_num' => $m,
                'month_name' => $monthNames[$m],
                'joined' => $joined,
                'left' => $left,
                'active' => $activeAtMonthEnd,
                'rate' => $rate,
            ];
        }

        return $months;
    }

    public function getDemographics(?int $companyId): array
    {
        $query = Employee::where('status', EmployeeStatus::ACTIVE);
        if ($companyId) {
            $query->where('company_id', $companyId);
        }
        $activeEmployees = $query->get();
        $total = max(1, $activeEmployees->count());

        $genderGroups = [
            'male' => $activeEmployees->where('gender', Gender::MALE)->count(),
            'female' => $activeEmployees->where('gender', Gender::FEMALE)->count(),
        ];
        $genderPercentages = [
            'male' => round(($genderGroups['male'] / $total) * 100, 1),
            'female' => round(($genderGroups['female'] / $total) * 100, 1),
        ];

        $now = CarbonImmutable::now();
        $ageCategories = [
            '< 25' => 0,
            '25 - 34' => 0,
            '35 - 44' => 0,
            '45 - 54' => 0,
            '>= 55' => 0,
        ];

        foreach ($activeEmployees as $emp) {
            if ($emp->birth_date) {
                $age = CarbonImmutable::parse($emp->birth_date)->age;
                if ($age < 25) {
                    $ageCategories['< 25']++;
                } elseif ($age <= 34) {
                    $ageCategories['25 - 34']++;
                } elseif ($age <= 44) {
                    $ageCategories['35 - 44']++;
                } elseif ($age <= 54) {
                    $ageCategories['45 - 54']++;
                } else {
                    $ageCategories['>= 55']++;
                }
            } else {
                $ageCategories['25 - 34']++;
            }
        }

        $employmentStatusCounts = [
            'permanent' => $activeEmployees->where('employment_status', EmploymentStatus::PERMANENT)->count(),
            'contract' => $activeEmployees->where('employment_status', EmploymentStatus::CONTRACT)->count(),
            'probation' => $activeEmployees->where('employment_status', EmploymentStatus::PROBATION)->count(),
            'intern' => $activeEmployees->where('employment_status', EmploymentStatus::INTERN)->count(),
        ];

        $tenureCategories = [
            '< 1 th' => 0,
            '1 - 3 th' => 0,
            '3 - 5 th' => 0,
            '> 5 th' => 0,
        ];

        foreach ($activeEmployees as $emp) {
            if ($emp->join_date) {
                $years = CarbonImmutable::parse($emp->join_date)->diffInYears($now);
                if ($years < 1) {
                    $tenureCategories['< 1 th']++;
                } elseif ($years < 3) {
                    $tenureCategories['1 - 3 th']++;
                } elseif ($years < 5) {
                    $tenureCategories['3 - 5 th']++;
                } else {
                    $tenureCategories['> 5 th']++;
                }
            } else {
                $tenureCategories['< 1 th']++;
            }
        }

        return [
            'total_active' => $activeEmployees->count(),
            'gender' => [
                'counts' => $genderGroups,
                'percentages' => $genderPercentages,
            ],
            'age_distribution' => $ageCategories,
            'contract_status' => $employmentStatusCounts,
            'tenure_distribution' => $tenureCategories,
        ];
    }

    public function getDepartmentBreakdown(?int $companyId, int $year): array
    {
        $deptQuery = Department::query()->where('is_active', true);
        if ($companyId) {
            $deptQuery->where('company_id', $companyId);
        }
        $departments = $deptQuery->get();

        $startOfYear = CarbonImmutable::create($year, 1, 1)->startOfDay();
        $endOfYear = CarbonImmutable::create($year, 12, 31)->endOfDay();

        $result = [];
        foreach ($departments as $dept) {
            $deptEmployees = Employee::where('department_id', $dept->id)->get();

            $activeCount = $deptEmployees->where('status', EmployeeStatus::ACTIVE)->count();

            $joinedCount = $deptEmployees->filter(function (Employee $emp) use ($startOfYear, $endOfYear) {
                return $emp->join_date && CarbonImmutable::parse($emp->join_date)->betweenIncluded($startOfYear, $endOfYear);
            })->count();

            $leftCount = $deptEmployees->filter(function (Employee $emp) use ($startOfYear, $endOfYear) {
                if ($emp->status !== EmployeeStatus::RESIGNED && $emp->status !== EmployeeStatus::TERMINATED) {
                    return false;
                }
                if ($emp->resign_date) {
                    return CarbonImmutable::parse($emp->resign_date)->betweenIncluded($startOfYear, $endOfYear);
                }

                return $emp->updated_at->betweenIncluded($startOfYear, $endOfYear);
            })->count();

            $avgHeadcount = max(1, $activeCount);
            $turnoverRate = round(($leftCount / $avgHeadcount) * 100, 1);

            $result[] = [
                'id' => $dept->id,
                'code' => $dept->code,
                'name' => $dept->name,
                'active_count' => $activeCount,
                'joined_count' => $joinedCount,
                'left_count' => $leftCount,
                'turnover_rate' => $turnoverRate,
            ];
        }

        usort($result, fn ($a, $b) => $b['active_count'] <=> $a['active_count']);

        return $result;
    }
}
