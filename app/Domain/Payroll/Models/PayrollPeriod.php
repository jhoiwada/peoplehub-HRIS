<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Models;

use App\Domain\Organization\Models\Company;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollPeriod extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'name',
        'start_date',
        'end_date',
        'payment_date',
        'status',
        'total_gross',
        'total_tax',
        'total_take_home_pay',
        'processed_by',
        'approved_by',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'payment_date' => 'date',
            'status' => PayrollPeriodStatus::class,
            'total_gross' => 'decimal:2',
            'total_tax' => 'decimal:2',
            'total_take_home_pay' => 'decimal:2',
            'approved_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function payslips(): HasMany
    {
        return $this->hasMany(Payslip::class);
    }

    public function processor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function isLocked(): bool
    {
        return in_array($this->status, [PayrollPeriodStatus::APPROVED, PayrollPeriodStatus::PAID], true);
    }
}
