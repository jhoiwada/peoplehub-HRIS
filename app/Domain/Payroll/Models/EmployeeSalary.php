<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Models;

use App\Domain\Employee\Models\Employee;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeSalary extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'basic_salary',
        'fixed_allowance',
        'transport_allowance',
        'meal_allowance',
        'bpjs_health_active',
        'bpjs_tk_active',
    ];

    protected function casts(): array
    {
        return [
            'basic_salary' => 'decimal:2',
            'fixed_allowance' => 'decimal:2',
            'transport_allowance' => 'decimal:2',
            'meal_allowance' => 'decimal:2',
            'bpjs_health_active' => 'boolean',
            'bpjs_tk_active' => 'boolean',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function getTotalFixedSalaryAttribute(): float
    {
        return (float) $this->basic_salary + (float) $this->fixed_allowance;
    }
}
