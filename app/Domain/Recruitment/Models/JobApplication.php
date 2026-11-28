<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Recruitment\Enums\ApplicationStage;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class JobApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'job_posting_id',
        'applicant_name',
        'email',
        'phone',
        'resume_url',
        'expected_salary',
        'current_stage',
        'interview_notes',
        'rejection_reason',
        'hired_employee_id',
    ];

    protected $casts = [
        'current_stage' => ApplicationStage::class,
        'expected_salary' => 'float',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
        });
    }

    public function jobPosting(): BelongsTo
    {
        return $this->belongsTo(JobPosting::class, 'job_posting_id');
    }

    public function hiredEmployee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'hired_employee_id');
    }

    public function isHired(): bool
    {
        return $this->current_stage === ApplicationStage::HIRED;
    }

    public function isConverted(): bool
    {
        return $this->hired_employee_id !== null;
    }
}
