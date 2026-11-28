<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Payroll\Enums\PayslipStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payslip extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'payroll_period_id',
        'employee_id',
        'basic_salary',
        'fixed_allowance',
        'variable_allowances',
        'overtime_amount',
        'gross_income',
        'bpjs_health_company',
        'bpjs_jkk_company',
        'bpjs_jkm_company',
        'bpjs_jht_company',
        'bpjs_jp_company',
        'bpjs_health_employee',
        'bpjs_jht_employee',
        'bpjs_jp_employee',
        'ptkp_status',
        'ter_category',
        'ter_rate',
        'pph21_amount',
        'other_deductions',
        'total_deductions',
        'take_home_pay',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'basic_salary' => 'decimal:2',
            'fixed_allowance' => 'decimal:2',
            'variable_allowances' => 'decimal:2',
            'overtime_amount' => 'decimal:2',
            'gross_income' => 'decimal:2',
            'bpjs_health_company' => 'decimal:2',
            'bpjs_jkk_company' => 'decimal:2',
            'bpjs_jkm_company' => 'decimal:2',
            'bpjs_jht_company' => 'decimal:2',
            'bpjs_jp_company' => 'decimal:2',
            'bpjs_health_employee' => 'decimal:2',
            'bpjs_jht_employee' => 'decimal:2',
            'bpjs_jp_employee' => 'decimal:2',
            'ter_rate' => 'decimal:2',
            'pph21_amount' => 'decimal:2',
            'other_deductions' => 'decimal:2',
            'total_deductions' => 'decimal:2',
            'take_home_pay' => 'decimal:2',
            'status' => PayslipStatus::class,
        ];
    }

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function payrollPeriod(): BelongsTo
    {
        return $this->belongsTo(PayrollPeriod::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function getCompanyBpjsTotalAttribute(): float
    {
        return (float) (
            $this->bpjs_health_company +
            $this->bpjs_jkk_company +
            $this->bpjs_jkm_company +
            $this->bpjs_jht_company +
            $this->bpjs_jp_company
        );
    }

    public function getEmployeeBpjsTotalAttribute(): float
    {
        return (float) (
            $this->bpjs_health_employee +
            $this->bpjs_jht_employee +
            $this->bpjs_jp_employee
        );
    }
}
