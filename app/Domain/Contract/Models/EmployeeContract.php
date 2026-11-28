<?php

declare(strict_types=1);

namespace App\Domain\Contract\Models;

use App\Domain\Contract\Actions\CalculatePkwtCompensationAction;
use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class EmployeeContract extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'employee_id',
        'contract_number',
        'contract_type',
        'sequence_number',
        'start_date',
        'end_date',
        'base_salary',
        'status',
        'compensation_amount',
        'notes',
    ];

    protected $casts = [
        'contract_type' => EmploymentStatus::class,
        'status' => ContractStatus::class,
        'start_date' => 'date',
        'end_date' => 'date',
        'base_salary' => 'float',
        'compensation_amount' => 'float',
        'sequence_number' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
        });
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function daysRemaining(): ?int
    {
        if (! $this->end_date || $this->status !== ContractStatus::ACTIVE) {
            return null;
        }

        $now = CarbonImmutable::now()->startOfDay();
        $end = CarbonImmutable::parse($this->end_date)->startOfDay();

        return (int) $now->diffInDays($end, false);
    }

    public function urgency(): string
    {
        if (! $this->end_date || $this->status !== ContractStatus::ACTIVE) {
            return 'safe';
        }

        $remaining = $this->daysRemaining();

        if ($remaining <= 30) {
            return 'critical'; // < 30 hari atau sudah lewat
        } elseif ($remaining <= 60) {
            return 'warning'; // 31 - 60 hari
        } elseif ($remaining <= 90) {
            return 'notice'; // 61 - 90 hari
        }

        return 'safe';
    }

    public function calculateEstimatedCompensation(): float
    {
        if (! $this->end_date || $this->contract_type === EmploymentStatus::PERMANENT) {
            return 0.0;
        }

        $calc = new CalculatePkwtCompensationAction;

        return $calc->execute(
            $this->start_date->toDateString(),
            $this->end_date->toDateString(),
            (float) $this->base_salary
        );
    }
}
