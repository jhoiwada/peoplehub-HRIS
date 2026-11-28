<?php

declare(strict_types=1);

namespace App\Domain\Training\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Enums\TrainingType;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class EmployeeTraining extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'employee_id',
        'title',
        'training_type',
        'provider',
        'location',
        'start_date',
        'end_date',
        'cost',
        'status',
        'rejection_reason',
        'certificate_no',
        'certificate_issued_at',
        'certificate_expires_at',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'training_type' => TrainingType::class,
        'status' => TrainingStatus::class,
        'start_date' => 'date',
        'end_date' => 'date',
        'certificate_issued_at' => 'date',
        'certificate_expires_at' => 'date',
        'approved_at' => 'datetime',
        'cost' => 'float',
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

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function isExpired(): bool
    {
        if (! $this->certificate_expires_at) {
            return false;
        }

        return CarbonImmutable::parse($this->certificate_expires_at)->isPast();
    }

    public function isExpiringSoon(int $days = 60): bool
    {
        if (! $this->certificate_expires_at || $this->isExpired()) {
            return false;
        }

        $now = CarbonImmutable::now();
        $expires = CarbonImmutable::parse($this->certificate_expires_at);

        return $expires->diffInDays($now) <= $days;
    }
}
