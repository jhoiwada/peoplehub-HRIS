<?php

declare(strict_types=1);

namespace App\Domain\Checklist\Actions;

use App\Domain\Checklist\Enums\ChecklistStatus;
use App\Domain\Checklist\Enums\TaskStatus;
use App\Domain\Checklist\Models\EmployeeChecklistTask;
use App\Models\User;
use Carbon\CarbonImmutable;

class UpdateChecklistTaskStatusAction
{
    public function execute(
        EmployeeChecklistTask $task,
        TaskStatus $newStatus,
        User $user,
        ?string $notes = null
    ): EmployeeChecklistTask {
        $task->update([
            'status' => $newStatus,
            'completed_by' => $newStatus !== TaskStatus::PENDING ? $user->id : null,
            'completed_at' => $newStatus !== TaskStatus::PENDING ? CarbonImmutable::now() : null,
            'notes' => $notes !== null ? trim($notes) : $task->notes,
        ]);

        $checklist = $task->checklist;

        // Check if all tasks are completed or waived
        $hasPending = $checklist->tasks()
            ->where('status', TaskStatus::PENDING)
            ->exists();

        if (! $hasPending && $checklist->status === ChecklistStatus::IN_PROGRESS) {
            $checklist->update([
                'status' => ChecklistStatus::COMPLETED,
                'completed_at' => CarbonImmutable::now(),
            ]);
        } elseif ($hasPending && $checklist->status === ChecklistStatus::COMPLETED) {
            $checklist->update([
                'status' => ChecklistStatus::IN_PROGRESS,
                'completed_at' => null,
            ]);
        }

        return $task->fresh(['checklist', 'completedBy']);
    }
}
