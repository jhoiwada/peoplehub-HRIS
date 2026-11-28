<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Models;

use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class BulkOvertimeOrder extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'uuid',
        'company_id',
        'department_id',
        'project_id',
        'created_by',
        'order_number',
        'title',
        'reason',
        'date',
        'start_time',
        'end_time',
        'duration_minutes',
        'is_holiday',
        'compensation_type',
        'status',
        'total_employees',
        'total_hours',
        'total_estimated_cost',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'duration_minutes' => 'integer',
        'is_holiday' => 'boolean',
        'compensation_type' => OvertimeCompensationType::class,
        'status' => BulkOvertimeStatus::class,
        'total_employees' => 'integer',
        'total_hours' => 'decimal:2',
        'total_estimated_cost' => 'decimal:2',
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

    public function project(): BelongsTo
    {
        return $this->belongsTo(OvertimeProject::class, 'project_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignedEmployees(): HasMany
    {
        return $this->hasMany(BulkOvertimeEmployee::class, 'bulk_overtime_order_id');
    }

    public function overtimes(): HasMany
    {
        return $this->hasMany(Overtime::class, 'bulk_overtime_order_id');
    }
}
