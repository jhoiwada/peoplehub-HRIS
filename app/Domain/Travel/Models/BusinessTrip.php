<?php

declare(strict_types=1);

namespace App\Domain\Travel\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Enums\TransportMode;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusinessTrip extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'employee_id',
        'sppd_number',
        'title',
        'origin',
        'destination',
        'departure_date',
        'return_date',
        'total_days',
        'transport_mode',
        'purpose',
        'per_diem_daily_rate',
        'per_diem_total',
        'estimated_transport_cost',
        'estimated_accommodation_cost',
        'estimated_other_cost',
        'total_estimated_cost',
        'cash_advance_requested',
        'status',
        'rejection_reason',
        'manager_approved_by',
        'manager_approved_at',
        'finance_approved_by',
        'finance_approved_at',
        'actual_cost',
        'settlement_notes',
        'settled_at',
        'settled_by',
    ];

    protected $casts = [
        'departure_date' => 'date',
        'return_date' => 'date',
        'total_days' => 'integer',
        'transport_mode' => TransportMode::class,
        'status' => BusinessTripStatus::class,
        'per_diem_daily_rate' => 'decimal:2',
        'per_diem_total' => 'decimal:2',
        'estimated_transport_cost' => 'decimal:2',
        'estimated_accommodation_cost' => 'decimal:2',
        'estimated_other_cost' => 'decimal:2',
        'total_estimated_cost' => 'decimal:2',
        'cash_advance_requested' => 'decimal:2',
        'actual_cost' => 'decimal:2',
        'manager_approved_at' => 'datetime',
        'finance_approved_at' => 'datetime',
        'settled_at' => 'datetime',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function managerApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'manager_approved_by');
    }

    public function financeApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'finance_approved_by');
    }

    public function settler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'settled_by');
    }
}
