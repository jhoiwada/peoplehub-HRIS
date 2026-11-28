<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Models;

use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Shift extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'branch_id',
        'code',
        'name',
        'color',
        'start_time',
        'end_time',
        'is_overnight',
        'break_minutes',
        'late_tolerance_min',
        'early_leave_tolerance_min',
        'is_active',
    ];

    protected $casts = [
        'is_overnight' => 'boolean',
        'break_minutes' => 'integer',
        'late_tolerance_min' => 'integer',
        'early_leave_tolerance_min' => 'integer',
        'is_active' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function workSchedules(): HasMany
    {
        return $this->hasMany(WorkSchedule::class);
    }
}
