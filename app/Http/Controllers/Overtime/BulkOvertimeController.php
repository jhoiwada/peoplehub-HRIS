<?php

declare(strict_types=1);

namespace App\Http\Controllers\Overtime;

use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Department;
use App\Domain\Overtime\Actions\CalculateOvertimeBudgetAnalyticsAction;
use App\Domain\Overtime\Actions\CancelBulkOvertimeOrderAction;
use App\Domain\Overtime\Actions\CreateBulkOvertimeOrderAction;
use App\Domain\Overtime\Actions\CreateOvertimeProjectAction;
use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeProjectStatus;
use App\Domain\Overtime\Models\BulkOvertimeOrder;
use App\Domain\Overtime\Models\OvertimeProject;
use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BulkOvertimeController extends Controller
{
    private function authorizeBulkAccess(Request $request): void
    {
        $user = $request->user();

        abort_unless(
            $user !== null && ($user->hasAnyRole(['super_admin', 'hr_admin', 'manager']) || $user->can('attendance.manage')),
            403,
            'Akses ditolak: Hanya atasan atau HR Administrator yang dapat mengelola penugasan lembur massal.'
        );
    }

    public function index(Request $request): Response
    {
        $this->authorizeBulkAccess($request);

        $user = $request->user();
        $companyId = $user->employee?->company_id;

        $ordersQuery = BulkOvertimeOrder::query()
            ->with(['department', 'project', 'creator'])
            ->latest('date');

        if ($companyId) {
            $ordersQuery->where('company_id', $companyId);
        }

        if ($request->filled('status')) {
            $ordersQuery->where('status', $request->input('status'));
        }
        if ($request->filled('department_id')) {
            $ordersQuery->where('department_id', $request->input('department_id'));
        }
        if ($request->filled('search')) {
            $search = $request->input('search');
            $ordersQuery->where(function ($q) use ($search) {
                $q->where('order_number', 'ilike', "%{$search}%")
                    ->orWhere('title', 'ilike', "%{$search}%");
            });
        }

        $orders = $ordersQuery->paginate(15)->through(function (BulkOvertimeOrder $o) {
            return [
                'id' => $o->id,
                'uuid' => $o->uuid,
                'order_number' => $o->order_number,
                'title' => $o->title,
                'date' => $o->date->format('d M Y'),
                'time' => "{$o->start_time} - {$o->end_time}",
                'department_name' => $o->department?->name ?? 'Semua Departemen',
                'project_name' => $o->project?->name,
                'total_employees' => $o->total_employees,
                'total_hours' => (float) $o->total_hours,
                'total_estimated_cost' => (float) $o->total_estimated_cost,
                'compensation_type' => $o->compensation_type->value,
                'compensation_type_label' => $o->compensation_type->label(),
                'status' => $o->status->value,
                'status_label' => $o->status->label(),
                'status_color' => $o->status->color(),
                'creator_name' => $o->creator?->name,
            ];
        });

        // Proyek Lembur Aktif
        $projects = OvertimeProject::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->with('department')
            ->orderBy('name')
            ->get()
            ->map(function (OvertimeProject $p) {
                return [
                    'id' => $p->id,
                    'uuid' => $p->uuid,
                    'code' => $p->code,
                    'name' => $p->name,
                    'department_name' => $p->department?->name ?? 'Lintas Departemen',
                    'budget_hours' => (float) $p->budget_hours,
                    'used_hours' => (float) $p->used_hours,
                    'remaining_hours' => $p->remaining_hours,
                    'utilization_pct' => $p->hours_utilization_pct,
                    'status' => $p->status->value,
                    'status_label' => $p->status->label(),
                    'status_color' => $p->status->color(),
                ];
            });

        $metrics = [
            'total_orders' => BulkOvertimeOrder::count(),
            'active_orders' => BulkOvertimeOrder::where('status', BulkOvertimeStatus::PUBLISHED)->count(),
            'total_hours' => (float) BulkOvertimeOrder::where('status', '!=', BulkOvertimeStatus::CANCELLED)->sum('total_hours'),
            'total_projects' => OvertimeProject::where('status', OvertimeProjectStatus::ACTIVE)->count(),
        ];

        return Inertia::render('Overtime/Bulk/Index', [
            'orders' => $orders,
            'projects' => $projects,
            'metrics' => $metrics,
            'departments' => Department::orderBy('name')->get(['id', 'name', 'code']),
            'statuses' => collect(BulkOvertimeStatus::cases())->map(fn ($s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
            'filters' => $request->only(['status', 'department_id', 'search']),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorizeBulkAccess($request);

        $user = $request->user();
        $companyId = $user->employee?->company_id;

        $employees = Employee::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('status', 'active')
            ->with(['department', 'position'])
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'employee_number', 'department_id', 'position_id'])
            ->map(function ($emp) {
                return [
                    'id' => $emp->id,
                    'name' => $emp->full_name,
                    'employee_number' => $emp->employee_number,
                    'department_id' => $emp->department_id,
                    'department_name' => $emp->department?->name ?? '-',
                    'position_name' => $emp->position?->name ?? '-',
                ];
            });

        $departments = Department::orderBy('name')->get(['id', 'name', 'code']);

        $projects = OvertimeProject::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('status', OvertimeProjectStatus::ACTIVE)
            ->get(['id', 'name', 'code', 'budget_hours', 'used_hours'])
            ->map(function ($p) {
                return [
                    'id' => $p->id,
                    'name' => "{$p->code} - {$p->name}",
                    'remaining_hours' => $p->remaining_hours,
                ];
            });

        return Inertia::render('Overtime/Bulk/Create', [
            'employees' => $employees,
            'departments' => $departments,
            'projects' => $projects,
            'compensation_types' => collect(OvertimeCompensationType::cases())->map(fn ($c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ]),
        ]);
    }

    public function store(Request $request, CreateBulkOvertimeOrderAction $action): RedirectResponse
    {
        $this->authorizeBulkAccess($request);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'reason' => 'required|string|max:2000',
            'department_id' => 'nullable|exists:departments,id',
            'project_id' => 'nullable|exists:overtime_projects,id',
            'date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'is_holiday' => 'nullable|boolean',
            'compensation_type' => 'required|string|in:paid,compensatory_off',
            'employee_ids' => 'required|array|min:1',
            'employee_ids.*' => 'exists:employees,id',
            'notes' => 'nullable|string|max:1000',
        ]);

        $order = $action->execute($validated, $request->user());

        return redirect()->route('overtime.bulk.show', $order->uuid)
            ->with('success', "Surat Perintah Lembur {$order->order_number} berhasil diterbitkan.");
    }

    public function show(Request $request, BulkOvertimeOrder $bulkOvertimeOrder): Response
    {
        $this->authorizeBulkAccess($request);

        $bulkOvertimeOrder->load([
            'department',
            'project',
            'creator',
            'assignedEmployees.employee.department',
            'assignedEmployees.employee.position',
            'assignedEmployees.overtime',
        ]);

        return Inertia::render('Overtime/Bulk/Show', [
            'order' => [
                'id' => $bulkOvertimeOrder->id,
                'uuid' => $bulkOvertimeOrder->uuid,
                'order_number' => $bulkOvertimeOrder->order_number,
                'title' => $bulkOvertimeOrder->title,
                'reason' => $bulkOvertimeOrder->reason,
                'date' => $bulkOvertimeOrder->date->format('d M Y'),
                'start_time' => $bulkOvertimeOrder->start_time,
                'end_time' => $bulkOvertimeOrder->end_time,
                'duration_minutes' => $bulkOvertimeOrder->duration_minutes,
                'duration_hours' => round($bulkOvertimeOrder->duration_minutes / 60, 2),
                'is_holiday' => $bulkOvertimeOrder->is_holiday,
                'department_name' => $bulkOvertimeOrder->department?->name ?? 'Semua Departemen',
                'project_name' => $bulkOvertimeOrder->project?->name,
                'project_code' => $bulkOvertimeOrder->project?->code,
                'creator_name' => $bulkOvertimeOrder->creator?->name,
                'compensation_type' => $bulkOvertimeOrder->compensation_type->value,
                'compensation_type_label' => $bulkOvertimeOrder->compensation_type->label(),
                'status' => $bulkOvertimeOrder->status->value,
                'status_label' => $bulkOvertimeOrder->status->label(),
                'status_color' => $bulkOvertimeOrder->status->color(),
                'total_employees' => $bulkOvertimeOrder->total_employees,
                'total_hours' => (float) $bulkOvertimeOrder->total_hours,
                'total_estimated_cost' => (float) $bulkOvertimeOrder->total_estimated_cost,
                'notes' => $bulkOvertimeOrder->notes,
                'created_at' => $bulkOvertimeOrder->created_at?->format('d M Y H:i'),
                'employees' => $bulkOvertimeOrder->assignedEmployees->map(function ($assigned) {
                    return [
                        'id' => $assigned->id,
                        'employee_id' => $assigned->employee_id,
                        'name' => $assigned->employee?->full_name ?? 'Karyawan',
                        'employee_number' => $assigned->employee?->employee_number ?? '-',
                        'department' => $assigned->employee?->department?->name ?? '-',
                        'position' => $assigned->employee?->position?->name ?? '-',
                        'multiplier_hours' => (float) ($assigned->overtime?->multiplier_hours ?? 0),
                        'calculated_amount' => (float) ($assigned->overtime?->calculated_amount ?? 0),
                        'status' => $assigned->status,
                    ];
                }),
            ],
        ]);
    }

    public function print(Request $request, BulkOvertimeOrder $bulkOvertimeOrder): Response
    {
        $this->authorizeBulkAccess($request);

        $bulkOvertimeOrder->load([
            'department',
            'project',
            'creator',
            'assignedEmployees.employee.department',
            'assignedEmployees.employee.position',
            'assignedEmployees.overtime',
        ]);

        return Inertia::render('Overtime/Bulk/Print', [
            'order' => [
                'order_number' => $bulkOvertimeOrder->order_number,
                'title' => $bulkOvertimeOrder->title,
                'reason' => $bulkOvertimeOrder->reason,
                'date' => $bulkOvertimeOrder->date->format('d F Y'),
                'start_time' => $bulkOvertimeOrder->start_time,
                'end_time' => $bulkOvertimeOrder->end_time,
                'duration_hours' => round($bulkOvertimeOrder->duration_minutes / 60, 2),
                'is_holiday' => $bulkOvertimeOrder->is_holiday,
                'department_name' => $bulkOvertimeOrder->department?->name ?? 'Seluruh Divisi',
                'project_name' => $bulkOvertimeOrder->project?->name,
                'creator_name' => $bulkOvertimeOrder->creator?->name,
                'compensation_type_label' => $bulkOvertimeOrder->compensation_type->label(),
                'total_employees' => $bulkOvertimeOrder->total_employees,
                'total_hours' => (float) $bulkOvertimeOrder->total_hours,
                'total_estimated_cost' => (float) $bulkOvertimeOrder->total_estimated_cost,
                'created_at' => $bulkOvertimeOrder->created_at?->format('d F Y'),
                'employees' => $bulkOvertimeOrder->assignedEmployees->map(function ($assigned, $idx) {
                    return [
                        'no' => $idx + 1,
                        'name' => $assigned->employee?->full_name ?? 'Karyawan',
                        'employee_number' => $assigned->employee?->employee_number ?? '-',
                        'department' => $assigned->employee?->department?->name ?? '-',
                        'position' => $assigned->employee?->position?->name ?? '-',
                        'multiplier_hours' => (float) ($assigned->overtime?->multiplier_hours ?? 0),
                    ];
                }),
            ],
        ]);
    }

    public function cancel(Request $request, BulkOvertimeOrder $bulkOvertimeOrder, CancelBulkOvertimeOrderAction $action): RedirectResponse
    {
        $this->authorizeBulkAccess($request);

        $action->execute($bulkOvertimeOrder);

        return redirect()->back()->with('success', "Surat Perintah Lembur {$bulkOvertimeOrder->order_number} berhasil dibatalkan.");
    }

    public function storeProject(Request $request, CreateOvertimeProjectAction $action): RedirectResponse
    {
        $this->authorizeBulkAccess($request);

        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:overtime_projects,code',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'department_id' => 'nullable|exists:departments,id',
            'budget_hours' => 'required|numeric|min:1',
            'budget_amount' => 'nullable|numeric|min:0',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $project = $action->execute($validated, $request->user());

        return redirect()->back()->with('success', "Proyek lembur {$project->code} - {$project->name} berhasil ditambahkan.");
    }

    public function analytics(Request $request, CalculateOvertimeBudgetAnalyticsAction $action): Response
    {
        $this->authorizeBulkAccess($request);

        $year = $request->filled('year') ? (int) $request->input('year') : Carbon::now()->year;
        $companyId = $request->user()->employee?->company_id;

        $analytics = $action->execute($companyId, $year);

        return Inertia::render('Overtime/Bulk/Analytics', [
            'analytics' => $analytics,
            'current_year' => $year,
            'available_years' => range(Carbon::now()->year - 3, Carbon::now()->year + 1),
        ]);
    }
}
