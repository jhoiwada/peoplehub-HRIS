<?php

namespace App\Domain\Overtime\Models;

use App\Domain\Employee\Models\Employee;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ToilBalance extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'employee_id',
        'balance_hours',
        'total_earned_hours',
        'total_used_hours',
        'total_expired_hours',
    ];

    protected $casts = [
        'balance_hours' => 'decimal:2',
        'total_earned_hours' => 'decimal:2',
        'total_used_hours' => 'decimal:2',
        'total_expired_hours' => 'decimal:2',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
