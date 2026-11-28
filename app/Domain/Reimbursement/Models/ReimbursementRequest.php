<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ReimbursementRequest extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'uuid',
        'employee_id',
        'reimbursement_type_id',
        'claim_date',
        'amount',
        'description',
        'receipt_path',
        'receipt_original_name',
        'status',
        'rejection_reason',
        'approved_by_manager_id',
        'approved_by_manager_at',
        'approved_by_finance_id',
        'approved_by_finance_at',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'claim_date' => 'date',
            'amount' => 'decimal:2',
            'status' => ReimbursementStatus::class,
            'approved_by_manager_at' => 'datetime',
            'approved_by_finance_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function type(): BelongsTo
    {
        return $this->belongsTo(ReimbursementType::class, 'reimbursement_type_id');
    }

    public function managerApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_manager_id');
    }

    public function financeApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_finance_id');
    }
}
