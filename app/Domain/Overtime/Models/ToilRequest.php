<?php

namespace App\Domain\Overtime\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Overtime\Enums\ToilDurationType;
use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ToilRequest extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'employee_id',
        'date',
        'duration_type',
        'hours_requested',
        'start_time',
        'end_time',
        'reason',
        'status',
        'rejection_reason',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'date' => 'date',
        'duration_type' => ToilDurationType::class,
        'hours_requested' => 'decimal:2',
        'status' => ToilRequestStatus::class,
        'approved_at' => 'datetime',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
