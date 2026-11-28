<?php

declare(strict_types=1);

namespace App\Domain\Checklist\Models;

use App\Domain\Checklist\Enums\ChecklistStatus;
use App\Domain\Checklist\Enums\ChecklistType;
use App\Domain\Checklist\Enums\TaskStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class EmployeeChecklist extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'company_id',
        'employee_id',
        'type',
        'status',
        'initiated_by',
        'target_completion_date',
        'completed_at',
        'notes',
    ];

    protected $casts = [
        'type' => ChecklistType::class,
        'status' => ChecklistStatus::class,
        'target_completion_date' => 'date',
        'completed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (EmployeeChecklist $checklist) {
            if (empty($checklist->uuid)) {
                $checklist->uuid = (string) Str::uuid();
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

    public function initiator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'initiated_by');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(EmployeeChecklistTask::class, 'employee_checklist_id')->orderBy('order');
    }

    public function getCompletionPercentageAttribute(): int
    {
        $total = $this->tasks()->count();
        if ($total === 0) {
            return 100;
        }

        $done = $this->tasks()->whereIn('status', [TaskStatus::COMPLETED, TaskStatus::WAIVED])->count();

        return (int) round(($done / $total) * 100);
    }
}
