<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Models;

use App\Domain\Discipline\Enums\DisciplinaryStatus;
use App\Domain\Discipline\Enums\ViolationCategory;
use App\Domain\Discipline\Enums\WarningLevel;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class DisciplinaryWarning extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'employee_id',
        'issuer_id',
        'warning_letter_number',
        'warning_level',
        'violation_category',
        'incident_date',
        'issued_date',
        'valid_until',
        'subject',
        'description',
        'improvement_plan',
        'status',
        'acknowledged_at',
        'employee_notes',
        'revoked_at',
        'revocation_reason',
    ];

    protected $casts = [
        'warning_level' => WarningLevel::class,
        'violation_category' => ViolationCategory::class,
        'status' => DisciplinaryStatus::class,
        'incident_date' => 'date',
        'issued_date' => 'date',
        'valid_until' => 'date',
        'acknowledged_at' => 'datetime',
        'revoked_at' => 'datetime',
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
        return $this->belongsTo(Company::class, 'company_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function issuer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'issuer_id');
    }

    public function isAcknowledged(): bool
    {
        return $this->acknowledged_at !== null;
    }

    public function isActive(): bool
    {
        if ($this->status === DisciplinaryStatus::REVOKED) {
            return false;
        }

        return CarbonImmutable::now()->startOfDay()->lte($this->valid_until);
    }
}
