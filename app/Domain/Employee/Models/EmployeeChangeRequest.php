<?php

declare(strict_types=1);

namespace App\Domain\Employee\Models;

use App\Domain\Employee\Enums\ChangeRequestStatus;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class EmployeeChangeRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'company_id',
        'employee_id',
        'current_data_json',
        'proposed_data_json',
        'reason',
        'status',
        'reviewed_by',
        'reviewed_at',
        'reject_reason',
    ];

    protected $casts = [
        'status' => ChangeRequestStatus::class,
        'current_data_json' => 'array',
        'proposed_data_json' => 'array',
        'reviewed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (EmployeeChangeRequest $req) {
            if (empty($req->uuid)) {
                $req->uuid = (string) Str::uuid();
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

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
