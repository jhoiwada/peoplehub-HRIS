<?php

declare(strict_types=1);

namespace App\Domain\Performance\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Domain\Performance\Enums\AppraisalStatus;
use App\Domain\Performance\Enums\PerformanceGrade;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class PerformanceAppraisal extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'period_id',
        'employee_id',
        'manager_id',
        'status',
        'self_score',
        'manager_score',
        'final_score',
        'final_grade',
        'self_notes',
        'manager_notes',
        'completed_at',
    ];

    protected $casts = [
        'status' => AppraisalStatus::class,
        'final_grade' => PerformanceGrade::class,
        'self_score' => 'float',
        'manager_score' => 'float',
        'final_score' => 'float',
        'completed_at' => 'datetime',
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
        return $this->belongsTo(Company::class);
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(AppraisalPeriod::class, 'period_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function manager(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'manager_id');
    }

    public function kpiItems(): HasMany
    {
        return $this->hasMany(AppraisalKpiItem::class, 'appraisal_id');
    }
}
