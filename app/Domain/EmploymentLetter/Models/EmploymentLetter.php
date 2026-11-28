<?php

declare(strict_types=1);

namespace App\Domain\EmploymentLetter\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Enums\LetterType;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class EmploymentLetter extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'company_id',
        'employee_id',
        'letter_type',
        'status',
        'purpose',
        'notes',
        'letter_number',
        'issued_at',
        'signer_employee_id',
        'signer_name',
        'signer_position',
        'approved_by',
        'approved_at',
        'rejected_by',
        'rejected_at',
        'rejection_reason',
    ];

    protected $casts = [
        'letter_type' => LetterType::class,
        'status' => LetterStatus::class,
        'issued_at' => 'date',
        'approved_at' => 'datetime',
        'rejected_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (EmploymentLetter $letter) {
            if (empty($letter->uuid)) {
                $letter->uuid = (string) Str::uuid();
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function signer(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'signer_employee_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function rejecter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'rejected_by');
    }
}
