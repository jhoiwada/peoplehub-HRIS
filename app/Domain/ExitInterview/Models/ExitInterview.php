<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Models;

use App\Domain\Checklist\Models\EmployeeChecklist;
use App\Domain\Employee\Models\Employee;
use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Enums\ExitReason;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ExitInterview extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'uuid',
        'company_id',
        'employee_id',
        'interviewer_id',
        'offboarding_checklist_id',
        'status',
        'primary_reason',
        'interview_date',
        'scheduled_at',
        'destination_company',
        'new_position',
        'new_salary_increase_pct',
        'rating_role_clarity',
        'rating_work_environment',
        'rating_direct_supervisor',
        'rating_compensation',
        'rating_career_opportunity',
        'rating_overall_experience',
        'would_recommend',
        'willing_to_rejoin',
        'reason_details',
        'best_experience',
        'improvement_suggestions',
        'hr_interview_notes',
        'turnover_risk_mitigation',
        'is_preventable',
        'completed_at',
    ];

    protected $casts = [
        'status' => ExitInterviewStatus::class,
        'primary_reason' => ExitReason::class,
        'interview_date' => 'date',
        'scheduled_at' => 'datetime',
        'completed_at' => 'datetime',
        'new_salary_increase_pct' => 'decimal:2',
        'rating_role_clarity' => 'integer',
        'rating_work_environment' => 'integer',
        'rating_direct_supervisor' => 'integer',
        'rating_compensation' => 'integer',
        'rating_career_opportunity' => 'integer',
        'rating_overall_experience' => 'integer',
        'would_recommend' => 'boolean',
        'willing_to_rejoin' => 'boolean',
        'is_preventable' => 'boolean',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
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

    public function interviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'interviewer_id');
    }

    public function offboardingChecklist(): BelongsTo
    {
        return $this->belongsTo(EmployeeChecklist::class, 'offboarding_checklist_id');
    }

    public function getAverageRatingAttribute(): float
    {
        $ratings = array_filter([
            $this->rating_role_clarity,
            $this->rating_work_environment,
            $this->rating_direct_supervisor,
            $this->rating_compensation,
            $this->rating_career_opportunity,
            $this->rating_overall_experience,
        ], fn ($val) => $val !== null);

        if (empty($ratings)) {
            return 0.0;
        }

        return round(array_sum($ratings) / count($ratings), 1);
    }
}
