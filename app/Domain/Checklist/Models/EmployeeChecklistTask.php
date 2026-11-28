<?php

declare(strict_types=1);

namespace App\Domain\Checklist\Models;

use App\Domain\Checklist\Enums\TaskStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class EmployeeChecklistTask extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'employee_checklist_id',
        'category',
        'title',
        'description',
        'is_required',
        'status',
        'completed_by',
        'completed_at',
        'notes',
        'order',
    ];

    protected $casts = [
        'status' => TaskStatus::class,
        'is_required' => 'boolean',
        'completed_at' => 'datetime',
        'order' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (EmployeeChecklistTask $task) {
            if (empty($task->uuid)) {
                $task->uuid = (string) Str::uuid();
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function checklist(): BelongsTo
    {
        return $this->belongsTo(EmployeeChecklist::class, 'employee_checklist_id');
    }

    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }
}
