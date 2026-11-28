<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Contract\Actions\CreateContractAction;
use App\Domain\Contract\Actions\ExtendContractAction;
use App\Domain\Contract\Actions\PromoteToPermanentAction;
use App\Domain\Contract\Actions\TerminateContractAction;
use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContractMonitoringController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki hak akses untuk membuka monitoring kontrak kerja.');
        }

        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $now = CarbonImmutable::now()->startOfDay();
        $in30Days = $now->addDays(30);
        $in60Days = $now->addDays(60);
        $in90Days = $now->addDays(90);

        // Ringkasan KPI
        $baseActiveQuery = EmployeeContract::where('company_id', $companyId)
            ->where('status', ContractStatus::ACTIVE)
            ->whereNotNull('end_date');

        $totalActivePkwt = (clone $baseActiveQuery)->count();

        $criticalCount = (clone $baseActiveQuery)
            ->where('end_date', '<=', $in30Days->toDateString())
            ->count();

        $warningCount = (clone $baseActiveQuery)
            ->where('end_date', '>', $in30Days->toDateString())
            ->where('end_date', '<=', $in60Days->toDateString())
            ->count();

        $noticeCount = (clone $baseActiveQuery)
            ->where('end_date', '>', $in60Days->toDateString())
            ->where('end_date', '<=', $in90Days->toDateString())
            ->count();

        // Query Utama untuk Tabel
        $query = EmployeeContract::with(['employee.department', 'employee.position'])
            ->where('company_id', $companyId)
            ->orderByRaw("CASE WHEN status = 'active' THEN 1 ELSE 2 END")
            ->orderBy('end_date');

        if ($request->filled('urgency')) {
            $urgency = $request->input('urgency');
            if ($urgency === 'critical') {
                $query->where('status', ContractStatus::ACTIVE)
                    ->whereNotNull('end_date')
                    ->where('end_date', '<=', $in30Days->toDateString());
            } elseif ($urgency === 'warning') {
                $query->where('status', ContractStatus::ACTIVE)
                    ->where('end_date', '>', $in30Days->toDateString())
                    ->where('end_date', '<=', $in60Days->toDateString());
            } elseif ($urgency === 'notice') {
                $query->where('status', ContractStatus::ACTIVE)
                    ->where('end_date', '>', $in60Days->toDateString())
                    ->where('end_date', '<=', $in90Days->toDateString());
            }
        }

        if ($request->filled('department_id')) {
            $deptId = $request->input('department_id');
            $query->whereHas('employee', fn ($q) => $q->where('department_id', $deptId));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $contracts = $query->paginate(12)->through(fn (EmployeeContract $c) => [
            'id' => $c->id,
            'uuid' => $c->uuid,
            'contract_number' => $c->contract_number,
            'contract_type_label' => $c->contract_type->label(),
            'sequence_number' => $c->sequence_number,
            'start_date' => $c->start_date->format('d M Y'),
            'end_date' => $c->end_date?->format('d M Y') ?? 'Tetap (PKWTT)',
            'base_salary' => $c->base_salary,
            'status' => $c->status->value,
            'status_label' => $c->status->label(),
            'status_variant' => $c->status->badgeVariant(),
            'days_remaining' => $c->daysRemaining(),
            'urgency' => $c->urgency(),
            'estimated_compensation' => $c->calculateEstimatedCompensation(),
            'employee' => [
                'id' => $c->employee->id,
                'full_name' => $c->employee->full_name,
                'employee_number' => $c->employee->employee_number,
                'department_name' => $c->employee->department?->name ?? 'Divisi',
                'position_name' => $c->employee->position?->name ?? 'Jabatan',
            ],
        ]);

        $departments = Department::where('company_id', $companyId)->orderBy('name')->get(['id', 'name']);

        return Inertia::render('Contract/Index', [
            'contracts' => $contracts,
            'metrics' => [
                'total_active_pkwt' => $totalActivePkwt,
                'critical_count' => $criticalCount,
                'warning_count' => $warningCount,
                'notice_count' => $noticeCount,
            ],
            'departments' => $departments,
            'filters' => [
                'urgency' => $request->input('urgency', ''),
                'department_id' => $request->input('department_id', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mendaftarkan kontrak kerja.');
        }

        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $employees = Employee::where('company_id', $companyId)
            ->where('status', EmployeeStatus::ACTIVE)
            ->with(['department', 'position'])
            ->orderBy('full_name')
            ->get()
            ->map(fn (Employee $e) => [
                'id' => $e->id,
                'label' => sprintf('%s (%s) - %s', $e->full_name, $e->employee_number, $e->department?->name ?? 'Divisi'),
                'current_status' => $e->employment_status->label(),
            ]);

        return Inertia::render('Contract/Create', [
            'employees' => $employees,
            'contractTypes' => array_map(fn (EmploymentStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ], EmploymentStatus::cases()),
        ]);
    }

    public function store(Request $request, CreateContractAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mendaftarkan kontrak.');
        }

        $validated = $request->validate([
            'employee_id' => ['required', 'exists:employees,id'],
            'contract_type' => ['required', 'string', 'in:contract,probation,intern,permanent'],
            'sequence_number' => ['nullable', 'integer', 'min:1'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after:start_date'],
            'base_salary' => ['required', 'numeric', 'min:0'],
            'contract_number' => ['nullable', 'string', 'max:100', 'unique:employee_contracts,contract_number'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $employee = Employee::findOrFail($validated['employee_id']);

        $action->execute($employee, $validated);

        return redirect()->route('contracts.index')
            ->with('success', 'Kontrak kerja baru berhasil didaftarkan untuk '.$employee->full_name);
    }

    public function show(EmployeeContract $contract, Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat melihat detail kontrak kerja.');
        }

        $contract->load(['employee.department', 'employee.position', 'company']);

        // Riwayat kontrak lain dari karyawan yang sama
        $history = EmployeeContract::where('employee_id', $contract->employee_id)
            ->where('id', '!=', $contract->id)
            ->orderByDesc('start_date')
            ->get()
            ->map(fn (EmployeeContract $h) => [
                'id' => $h->id,
                'uuid' => $h->uuid,
                'contract_number' => $h->contract_number,
                'contract_type_label' => $h->contract_type->label(),
                'start_date' => $h->start_date->format('d M Y'),
                'end_date' => $h->end_date?->format('d M Y') ?? 'Tetap',
                'status_label' => $h->status->label(),
                'status_variant' => $h->status->badgeVariant(),
            ]);

        return Inertia::render('Contract/Show', [
            'contract' => [
                'id' => $contract->id,
                'uuid' => $contract->uuid,
                'contract_number' => $contract->contract_number,
                'contract_type' => $contract->contract_type->value,
                'contract_type_label' => $contract->contract_type->label(),
                'sequence_number' => $contract->sequence_number,
                'start_date' => $contract->start_date->format('d M Y'),
                'end_date' => $contract->end_date?->format('d M Y') ?? 'Tetap (PKWTT)',
                'raw_start_date' => $contract->start_date->toDateString(),
                'raw_end_date' => $contract->end_date?->toDateString(),
                'base_salary' => $contract->base_salary,
                'status' => $contract->status->value,
                'status_label' => $contract->status->label(),
                'status_variant' => $contract->status->badgeVariant(),
                'days_remaining' => $contract->daysRemaining(),
                'urgency' => $contract->urgency(),
                'estimated_compensation' => $contract->calculateEstimatedCompensation(),
                'compensation_amount' => $contract->compensation_amount,
                'notes' => $contract->notes,
                'is_active' => $contract->status === ContractStatus::ACTIVE,
                'employee' => [
                    'id' => $contract->employee->id,
                    'full_name' => $contract->employee->full_name,
                    'employee_number' => $contract->employee->employee_number,
                    'department_name' => $contract->employee->department?->name ?? 'Divisi',
                    'position_name' => $contract->employee->position?->name ?? 'Jabatan',
                    'join_date' => $contract->employee->join_date?->format('d M Y'),
                ],
            ],
            'history' => $history,
        ]);
    }

    public function extend(
        EmployeeContract $contract,
        Request $request,
        ExtendContractAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat memperpanjang kontrak.');
        }

        $validated = $request->validate([
            'new_start_date' => ['required', 'date'],
            'new_end_date' => ['required', 'date', 'after:new_start_date'],
            'new_base_salary' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $newContract = $action->execute($contract, $validated);

        return redirect()->route('contracts.show', $newContract->uuid)
            ->with('success', 'Kontrak PKWT berhasil diperpanjang (Adendum Ke-'.$newContract->sequence_number.').');
    }

    public function promote(
        EmployeeContract $contract,
        Request $request,
        PromoteToPermanentAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mengangkat karyawan tetap.');
        }

        $validated = $request->validate([
            'effective_date' => ['nullable', 'date'],
            'base_salary' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $newContract = $action->execute($contract, $validated);

        return redirect()->route('contracts.show', $newContract->uuid)
            ->with('success', 'Karyawan '.$contract->employee->full_name.' berhasil diangkat menjadi Karyawan Tetap (PKWTT).');
    }

    public function terminate(
        EmployeeContract $contract,
        Request $request,
        TerminateContractAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat menyelesaikan kontrak.');
        }

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:completed,terminated'],
            'compensation_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $action->execute(
            $contract,
            $validated['status'],
            isset($validated['compensation_amount']) ? (float) $validated['compensation_amount'] : null,
            $validated['notes'] ?? null
        );

        return redirect()->back()
            ->with('success', 'Status kontrak berhasil diperbarui dan catatan uang kompensasi tersimpan.');
    }
}
