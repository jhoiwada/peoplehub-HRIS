<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Checklist\Actions\InitiateEmployeeChecklistAction;
use App\Domain\Checklist\Actions\UpdateChecklistTaskStatusAction;
use App\Domain\Checklist\Enums\ChecklistType;
use App\Domain\Checklist\Enums\TaskStatus;
use App\Domain\Checklist\Models\EmployeeChecklist;
use App\Domain\Checklist\Models\EmployeeChecklistTask;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Enum;
use Inertia\Inertia;
use Inertia\Response;

class ChecklistController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $user->hasRole('manager') || ($employee && $employee->subordinates()->exists());
        $canManage = $isSuperAdmin || $isHrAdmin || $isManager;

        $companyId = $employee?->company_id ?? Company::first()?->id;

        $buildQuery = function (ChecklistType $type) use ($isSuperAdmin, $isHrAdmin, $isManager, $employee, $companyId) {
            $q = EmployeeChecklist::with(['employee.department', 'employee.position', 'initiator', 'tasks'])
                ->where('type', $type)
                ->orderByRaw("CASE WHEN status = 'in_progress' THEN 1 ELSE 2 END")
                ->orderByDesc('created_at');

            if ($isSuperAdmin || $isHrAdmin) {
                if ($companyId) {
                    $q->where('company_id', $companyId);
                }
            } elseif ($isManager) {
                $q->whereHas('employee', fn ($sub) => $sub->where('manager_id', $employee?->id)->orWhere('id', $employee?->id));
            } else {
                $q->where('employee_id', $employee?->id ?? 0);
            }

            return $q;
        };

        $formatList = fn (EmployeeChecklist $c) => [
            'id' => $c->id,
            'uuid' => $c->uuid,
            'employee_name' => $c->employee->full_name,
            'employee_number' => $c->employee->employee_number,
            'department' => $c->employee->department?->name ?? 'Divisi',
            'position' => $c->employee->position?->name ?? 'Jabatan',
            'type' => $c->type->value,
            'type_label' => $c->type->label(),
            'status' => $c->status->value,
            'status_label' => $c->status->label(),
            'status_variant' => $c->status->badgeVariant(),
            'target_completion_date' => $c->target_completion_date?->format('d M Y'),
            'completed_at' => $c->completed_at?->format('d M Y, H:i'),
            'total_tasks' => $c->tasks->count(),
            'completed_tasks' => $c->tasks->whereIn('status', [TaskStatus::COMPLETED, TaskStatus::WAIVED])->count(),
            'completion_percentage' => $c->completion_percentage,
            'created_at' => $c->created_at->format('d M Y'),
        ];

        $onboarding = $buildQuery(ChecklistType::ONBOARDING)->paginate(10, ['*'], 'onboarding_page')->through($formatList);
        $offboarding = $buildQuery(ChecklistType::OFFBOARDING)->paginate(10, ['*'], 'offboarding_page')->through($formatList);

        return Inertia::render('Checklist/Index', [
            'onboarding' => $onboarding,
            'offboarding' => $offboarding,
            'canManage' => $canManage,
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $user->hasRole('manager');

        if (! ($isSuperAdmin || $isHrAdmin || $isManager)) {
            abort(403, 'Anda tidak memiliki hak untuk menginisiasi checklist karyawan.');
        }

        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $employees = Employee::where('company_id', $companyId)
            ->with(['department', 'position'])
            ->orderBy('full_name')
            ->get()
            ->map(fn (Employee $e) => [
                'id' => $e->id,
                'name' => "{$e->full_name} ({$e->employee_number}) - ".($e->position?->name ?? 'Staf'),
            ]);

        $availableTypes = collect(ChecklistType::cases())->map(fn (ChecklistType $t) => [
            'value' => $t->value,
            'label' => $t->label(),
        ]);

        return Inertia::render('Checklist/Create', [
            'employees' => $employees,
            'availableTypes' => $availableTypes,
        ]);
    }

    public function store(Request $request, InitiateEmployeeChecklistAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $user->hasRole('manager');

        if (! ($isSuperAdmin || $isHrAdmin || $isManager)) {
            abort(403, 'Anda tidak memiliki hak untuk menginisiasi checklist karyawan.');
        }

        $validated = $request->validate([
            'employee_id' => ['required', 'exists:employees,id'],
            'type' => ['required', new Enum(ChecklistType::class)],
            'target_completion_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ], [
            'employee_id.required' => 'Karyawan wajib dipilih.',
            'type.required' => 'Jenis checklist wajib dipilih.',
        ]);

        $employee = Employee::findOrFail($validated['employee_id']);

        $checklist = $action->execute(
            $employee,
            ChecklistType::from($validated['type']),
            $user,
            $validated['target_completion_date'] ?? null,
            $validated['notes'] ?? null
        );

        return redirect()->route('checklists.show', $checklist->uuid)
            ->with('success', "Alur {$checklist->type->label()} untuk {$employee->full_name} berhasil diinisiasi.");
    }

    public function show(EmployeeChecklist $checklist, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $checklist->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = ($isSuperAdmin || $isHrAdmin) || ($employee && $checklist->employee->manager_id === $employee->id);
        $canManage = $isSuperAdmin || $isHrAdmin || $isManager;

        if (! $isOwner && ! $canManage) {
            abort(403, 'Anda tidak memiliki wewenang untuk melihat checklist ini.');
        }

        $checklist->load([
            'employee.department',
            'employee.position',
            'company',
            'initiator',
            'tasks.completedBy',
        ]);

        $tasks = $checklist->tasks->map(fn (EmployeeChecklistTask $t) => [
            'id' => $t->id,
            'uuid' => $t->uuid,
            'category' => $t->category,
            'title' => $t->title,
            'description' => $t->description,
            'is_required' => $t->is_required,
            'status' => $t->status->value,
            'status_label' => $t->status->label(),
            'status_variant' => $t->status->badgeVariant(),
            'completed_by_name' => $t->completedBy?->name,
            'completed_at' => $t->completed_at?->format('d M Y, H:i'),
            'notes' => $t->notes,
            'order' => $t->order,
        ]);

        $tasksByCategory = $tasks->groupBy('category');

        return Inertia::render('Checklist/Show', [
            'checklist' => [
                'id' => $checklist->id,
                'uuid' => $checklist->uuid,
                'type' => $checklist->type->value,
                'type_label' => $checklist->type->label(),
                'status' => $checklist->status->value,
                'status_label' => $checklist->status->label(),
                'status_variant' => $checklist->status->badgeVariant(),
                'target_completion_date' => $checklist->target_completion_date?->format('d M Y'),
                'completed_at' => $checklist->completed_at?->format('d M Y, H:i'),
                'notes' => $checklist->notes,
                'completion_percentage' => $checklist->completion_percentage,
                'created_at' => $checklist->created_at->format('d M Y, H:i'),
                'initiator_name' => $checklist->initiator?->name ?? 'Sistem',
                'employee' => [
                    'id' => $checklist->employee->id,
                    'full_name' => $checklist->employee->full_name,
                    'employee_number' => $checklist->employee->employee_number,
                    'department' => $checklist->employee->department?->name ?? 'Divisi',
                    'position' => $checklist->employee->position?->name ?? 'Jabatan',
                    'join_date' => $checklist->employee->join_date?->format('d M Y') ?? '-',
                    'resign_date' => $checklist->employee->resign_date?->format('d M Y') ?? null,
                ],
            ],
            'tasksByCategory' => $tasksByCategory,
            'canManage' => $canManage,
        ]);
    }

    public function updateTask(
        EmployeeChecklistTask $task,
        Request $request,
        UpdateChecklistTaskStatusAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $checklist = $task->checklist;
        $isOwner = $employee && $checklist->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = ($isSuperAdmin || $isHrAdmin) || ($employee && $checklist->employee->manager_id === $employee->id);

        if (! ($isSuperAdmin || $isHrAdmin || $isManager || $isOwner)) {
            abort(403, 'Anda tidak memiliki wewenang untuk memperbarui tugas ini.');
        }

        $validated = $request->validate([
            'status' => ['required', new Enum(TaskStatus::class)],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $action->execute($task, TaskStatus::from($validated['status']), $user, $validated['notes'] ?? null);

        return redirect()->back()->with('success', 'Status tugas checklist berhasil diperbarui.');
    }
}
