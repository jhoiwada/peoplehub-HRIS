<?php

namespace App\Domain\Overtime\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Overtime\Enums\ToilLedgerType;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ToilLedger extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'employee_id',
        'overtime_id',
        'toil_request_id',
        'type',
        'hours',
        'balance_after',
        'effective_date',
        'expires_at',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'type' => ToilLedgerType::class,
        'hours' => 'decimal:2',
        'balance_after' => 'decimal:2',
        'effective_date' => 'date',
        'expires_at' => 'date',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function overtime(): BelongsTo
    {
        return $this->belongsTo(Overtime::class);
    }

    public function toilRequest(): BelongsTo
    {
        return $this->belongsTo(ToilRequest::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
