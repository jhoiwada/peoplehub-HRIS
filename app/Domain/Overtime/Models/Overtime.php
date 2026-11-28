<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Overtime extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'employee_id',
        'date',
        'start_time',
        'end_time',
        'duration_minutes',
        'is_holiday',
        'multiplier_hours',
        'hourly_rate',
        'calculated_amount',
        'compensation_type',
        'reason',
        'status',
        'rejection_reason',
        'approved_by',
        'approved_at',
        'bulk_overtime_order_id',
        'overtime_project_id',
    ];

    protected $casts = [
        'date' => 'date',
        'duration_minutes' => 'integer',
        'is_holiday' => 'boolean',
        'multiplier_hours' => 'decimal:2',
        'hourly_rate' => 'decimal:2',
        'calculated_amount' => 'decimal:2',
        'compensation_type' => OvertimeCompensationType::class,
        'status' => OvertimeStatus::class,
        'approved_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Overtime $overtime) {
            if (empty($overtime->uuid)) {
                $overtime->uuid = (string) Str::uuid();
            }
        });
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function bulkOvertimeOrder(): BelongsTo
    {
        return $this->belongsTo(BulkOvertimeOrder::class, 'bulk_overtime_order_id');
    }

    public function overtimeProject(): BelongsTo
    {
        return $this->belongsTo(OvertimeProject::class, 'overtime_project_id');
    }
}
