<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Actions;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Domain\Payroll\Models\Payslip;
use App\Domain\Payroll\Support\BpjsCalculator;
use App\Domain\Payroll\Support\TerTaxCalculator;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CalculatePayrollPeriodAction
{
    public function execute(PayrollPeriod $period, ?User $processor = null): PayrollPeriod
    {
        if ($period->isLocked()) {
            throw ValidationException::withMessages([
                'status' => 'Periode penggajian yang telah disetujui (Approved) berstatus terkunci dan tidak dapat dihitung ulang.',
            ]);
        }

        return DB::transaction(function () use ($period, $processor) {
            $employees = Employee::where('company_id', $period->company_id)
                ->where('status', EmployeeStatus::ACTIVE)
                ->with('salary')
                ->get();

            $startDateStr = $period->start_date->format('Y-m-d');
            $endDateStr = $period->end_date->format('Y-m-d');

            foreach ($employees as $employee) {
                $salary = $employee->salary;

                $basicSalary = (float) ($salary?->basic_salary ?? 0);
                $fixedAllowance = (float) ($salary?->fixed_allowance ?? 0);
                $transportAllowance = (float) ($salary?->transport_allowance ?? 0);
                $mealAllowance = (float) ($salary?->meal_allowance ?? 0);
                $variableAllowances = round($transportAllowance + $mealAllowance, 2);

                $overtimeAmount = (float) Overtime::where('employee_id', $employee->id)
                    ->whereBetween('date', [$startDateStr, $endDateStr])
                    ->where('status', OvertimeStatus::APPROVED)
                    ->where('compensation_type', OvertimeCompensationType::PAID)
                    ->sum('calculated_amount');

                $baseWages = round($basicSalary + $fixedAllowance, 2);
                $grossIncome = round($baseWages + $variableAllowances + $overtimeAmount, 2);

                $bpjsHealthActive = $salary ? (bool) $salary->bpjs_health_active : true;
                $bpjsTkActive = $salary ? (bool) $salary->bpjs_tk_active : true;

                $bpjs = BpjsCalculator::calculate(
                    $baseWages,
                    $bpjsHealthActive,
                    $bpjsTkActive
                );

                $ptkpStatus = $employee->ptkp_status ?? 'TK/0';
                $tax = TerTaxCalculator::calculateTax($grossIncome, $ptkpStatus);

                $pph21Amount = $tax['tax_amount'];
                $employeeBpjsTotal = $bpjs['total_employee'];
                $otherDeductions = 0.0;
                $totalDeductions = round($employeeBpjsTotal + $pph21Amount + $otherDeductions, 2);
                $takeHomePay = max(0.0, round($grossIncome - $totalDeductions, 2));

                Payslip::updateOrCreate(
                    [
                        'payroll_period_id' => $period->id,
                        'employee_id' => $employee->id,
                    ],
                    [
                        'basic_salary' => $basicSalary,
                        'fixed_allowance' => $fixedAllowance,
                        'variable_allowances' => $variableAllowances,
                        'overtime_amount' => $overtimeAmount,
                        'gross_income' => $grossIncome,
                        'bpjs_health_company' => $bpjs['health_company'],
                        'bpjs_jkk_company' => $bpjs['jkk_company'],
                        'bpjs_jkm_company' => $bpjs['jkm_company'],
                        'bpjs_jht_company' => $bpjs['jht_company'],
                        'bpjs_jp_company' => $bpjs['jp_company'],
                        'bpjs_health_employee' => $bpjs['health_employee'],
                        'bpjs_jht_employee' => $bpjs['jht_employee'],
                        'bpjs_jp_employee' => $bpjs['jp_employee'],
                        'ptkp_status' => $ptkpStatus,
                        'ter_category' => is_string($tax['category']) ? $tax['category'] : $tax['category']->value,
                        'ter_rate' => $tax['rate'] ?? $tax['rate_percent'] ?? 0.0,
                        'pph21_amount' => $pph21Amount,
                        'other_deductions' => $otherDeductions,
                        'total_deductions' => $totalDeductions,
                        'take_home_pay' => $takeHomePay,
                        'status' => PayslipStatus::DRAFT,
                    ]
                );
            }

            $totalGross = (float) $period->payslips()->sum('gross_income');
            $totalTax = (float) $period->payslips()->sum('pph21_amount');
            $totalThp = (float) $period->payslips()->sum('take_home_pay');

            $period->update([
                'total_gross' => $totalGross,
                'total_tax' => $totalTax,
                'total_take_home_pay' => $totalThp,
                'status' => PayrollPeriodStatus::CALCULATED,
                'processed_by' => $processor?->id ?? $period->processed_by,
            ]);

            return $period->fresh(['payslips.employee']);
        });
    }
}
