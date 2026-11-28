<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Models;

use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Overtime\Enums\OvertimeProjectStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class OvertimeProject extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'uuid',
        'company_id',
        'department_id',
        'code',
        'name',
        'description',
        'budget_hours',
        'budget_amount',
        'used_hours',
        'used_amount',
        'start_date',
        'end_date',
        'status',
    ];

    protected $casts = [
        'budget_hours' => 'decimal:2',
        'budget_amount' => 'decimal:2',
        'used_hours' => 'decimal:2',
        'used_amount' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'status' => OvertimeProjectStatus::class,
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function bulkOrders(): HasMany
    {
        return $this->hasMany(BulkOvertimeOrder::class, 'project_id');
    }

    public function overtimes(): HasMany
    {
        return $this->hasMany(Overtime::class, 'overtime_project_id');
    }

    public function getHoursUtilizationPctAttribute(): float
    {
        if ((float) $this->budget_hours <= 0) {
            return 0.0;
        }

        return round(((float) $this->used_hours / (float) $this->budget_hours) * 100, 1);
    }

    public function getRemainingHoursAttribute(): float
    {
        return max(0.0, round((float) $this->budget_hours - (float) $this->used_hours, 2));
    }
}
