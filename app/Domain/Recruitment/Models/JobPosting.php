<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Models;

use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Recruitment\Enums\JobPostingStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class JobPosting extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'department_id',
        'position_id',
        'job_code',
        'title',
        'employment_type',
        'slots',
        'min_salary',
        'max_salary',
        'requirements',
        'job_description',
        'status',
        'published_at',
        'closed_at',
    ];

    protected $casts = [
        'status' => JobPostingStatus::class,
        'employment_type' => EmploymentStatus::class,
        'slots' => 'integer',
        'min_salary' => 'float',
        'max_salary' => 'float',
        'published_at' => 'datetime',
        'closed_at' => 'datetime',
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

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class, 'position_id');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(JobApplication::class, 'job_posting_id');
    }

    public function isOpen(): bool
    {
        return $this->status === JobPostingStatus::PUBLISHED;
    }
}
