<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Discipline\Actions\AcknowledgeDisciplinaryWarningAction;
use App\Domain\Discipline\Actions\IssueDisciplinaryWarningAction;
use App\Domain\Discipline\Actions\RevokeDisciplinaryWarningAction;
use App\Domain\Discipline\Enums\ViolationCategory;
use App\Domain\Discipline\Enums\WarningLevel;
use App\Domain\Discipline\Models\DisciplinaryWarning;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DisciplinaryWarningController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        $companyId = $employee?->company_id ?? Company::first()?->id;

        $myWarnings = [];
        if ($employee) {
            $myWarnings = DisciplinaryWarning::where('employee_id', $employee->id)
                ->orderByDesc('issued_date')
                ->get()
                ->map(fn (DisciplinaryWarning $w) => $this->formatSummary($w));
        }

        $allWarnings = [];
        if ($canManage) {
            $query = DisciplinaryWarning::with(['employee.department', 'employee.position', 'issuer'])
                ->orderByDesc('issued_date');

            if (! $isSuperAdmin && $companyId) {
                $query->where('company_id', $companyId);
            }

            if ($request->filled('level')) {
                $query->where('warning_level', $request->input('level'));
            }

            if ($request->filled('status')) {
                $query->where('status', $request->input('status'));
            }

            $allWarnings = $query->paginate(12, ['*'], 'all_page')
                ->through(fn (DisciplinaryWarning $w) => $this->formatSummary($w, includeEmployee: true));
        }

        return Inertia::render('Discipline/Index', [
            'myWarnings' => $myWarnings,
            'allWarnings' => $allWarnings,
            'canManage' => $canManage,
            'filters' => [
                'level' => $request->input('level', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat menerbitkan surat peringatan disiplin.');
        }

        $activeEmployees = Employee::where('status', EmployeeStatus::ACTIVE)
            ->with(['department', 'position'])
            ->orderBy('full_name')
            ->get()
            ->map(fn (Employee $e) => [
                'id' => $e->id,
                'label' => sprintf('%s (%s) - %s', $e->full_name, $e->employee_number, $e->department?->name ?? 'Divisi'),
            ]);

        return Inertia::render('Discipline/Create', [
            'activeEmployees' => $activeEmployees,
            'warningLevels' => array_map(fn (WarningLevel $l) => [
                'value' => $l->value,
                'label' => $l->label(),
            ], WarningLevel::cases()),
            'violationCategories' => array_map(fn (ViolationCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ], ViolationCategory::cases()),
        ]);
    }

    public function store(Request $request, IssueDisciplinaryWarningAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat menerbitkan surat peringatan.');
        }

        $validated = $request->validate([
            'employee_id' => ['required', 'exists:employees,id'],
            'warning_level' => ['required', 'string', 'in:verbal_warning,sp_1,sp_2,sp_3'],
            'violation_category' => ['required', 'string', 'in:attendance,conduct,performance,compliance,other'],
            'incident_date' => ['required', 'date'],
            'issued_date' => ['required', 'date'],
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'improvement_plan' => ['nullable', 'string', 'max:3000'],
            'warning_letter_number' => ['nullable', 'string', 'max:100', 'unique:disciplinary_warnings,warning_letter_number'],
        ]);

        $targetEmployee = Employee::findOrFail($validated['employee_id']);

        $action->execute($targetEmployee, $user, $validated);

        return redirect()->route('discipline.index')
            ->with('success', 'Surat Peringatan resmi berhasil diterbitkan untuk '.$targetEmployee->full_name);
    }

    public function show(DisciplinaryWarning $warning, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $warning->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        if (! $isOwner && ! $canManage) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat surat peringatan ini.');
        }

        $warning->load(['employee.department', 'employee.position', 'issuer', 'company']);

        return Inertia::render('Discipline/Show', [
            'warning' => $this->formatDetail($warning),
            'canManage' => $canManage,
            'isOwner' => $isOwner,
        ]);
    }

    public function print(DisciplinaryWarning $warning, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $warning->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        if (! $isOwner && ! $canManage) {
            abort(403, 'Anda tidak memiliki hak akses untuk mencetak surat ini.');
        }

        $warning->load(['employee.department', 'employee.position', 'issuer', 'company']);

        return Inertia::render('Discipline/Print', [
            'warning' => $this->formatDetail($warning),
        ]);
    }

    public function acknowledge(
        DisciplinaryWarning $warning,
        Request $request,
        AcknowledgeDisciplinaryWarningAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        if (! $employee || $warning->employee_id !== $employee->id) {
            abort(403, 'Anda bukan karyawan yang dituju pada surat peringatan ini.');
        }

        $validated = $request->validate([
            'employee_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $action->execute($warning, $employee, $validated['employee_notes'] ?? null);

        return redirect()->back()
            ->with('success', 'Konfirmasi tanda terima surat peringatan berhasil disimpan.');
    }

    public function revoke(
        DisciplinaryWarning $warning,
        Request $request,
        RevokeDisciplinaryWarningAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mencabut surat peringatan.');
        }

        $validated = $request->validate([
            'revocation_reason' => ['required', 'string', 'max:2000'],
        ]);

        $action->execute($warning, $validated['revocation_reason']);

        return redirect()->back()
            ->with('success', 'Surat peringatan resmi berhasil dicabut/dibatalkan.');
    }

    private function formatSummary(DisciplinaryWarning $w, bool $includeEmployee = false): array
    {
        $data = [
            'id' => $w->id,
            'uuid' => $w->uuid,
            'warning_letter_number' => $w->warning_letter_number,
            'warning_level' => $w->warning_level->value,
            'warning_level_label' => $w->warning_level->label(),
            'warning_level_variant' => $w->warning_level->badgeVariant(),
            'violation_category' => $w->violation_category->value,
            'violation_category_label' => $w->violation_category->label(),
            'incident_date' => $w->incident_date->format('d M Y'),
            'issued_date' => $w->issued_date->format('d M Y'),
            'valid_until' => $w->valid_until->format('d M Y'),
            'subject' => $w->subject,
            'status' => $w->status->value,
            'status_label' => $w->status->label(),
            'status_variant' => $w->status->badgeVariant(),
            'is_acknowledged' => $w->isAcknowledged(),
            'acknowledged_at' => $w->acknowledged_at?->format('d M Y H:i'),
        ];

        if ($includeEmployee && $w->employee) {
            $data['employee'] = [
                'id' => $w->employee->id,
                'full_name' => $w->employee->full_name,
                'employee_number' => $w->employee->employee_number,
                'department' => $w->employee->department?->name ?? 'Divisi',
                'position' => $w->employee->position?->name ?? 'Jabatan',
            ];
        }

        return $data;
    }

    private function formatDetail(DisciplinaryWarning $w): array
    {
        return [
            'id' => $w->id,
            'uuid' => $w->uuid,
            'warning_letter_number' => $w->warning_letter_number,
            'warning_level' => $w->warning_level->value,
            'warning_level_label' => $w->warning_level->label(),
            'warning_level_variant' => $w->warning_level->badgeVariant(),
            'violation_category' => $w->violation_category->value,
            'violation_category_label' => $w->violation_category->label(),
            'incident_date' => $w->incident_date->format('d M Y'),
            'issued_date' => $w->issued_date->format('d M Y'),
            'valid_until' => $w->valid_until->format('d M Y'),
            'subject' => $w->subject,
            'description' => $w->description,
            'improvement_plan' => $w->improvement_plan,
            'status' => $w->status->value,
            'status_label' => $w->status->label(),
            'status_variant' => $w->status->badgeVariant(),
            'is_acknowledged' => $w->isAcknowledged(),
            'acknowledged_at' => $w->acknowledged_at?->format('d M Y H:i'),
            'employee_notes' => $w->employee_notes,
            'revoked_at' => $w->revoked_at?->format('d M Y H:i'),
            'revocation_reason' => $w->revocation_reason,
            'company' => [
                'name' => $w->company?->name ?? 'PT PeopleHub Prima Solusi',
                'legal_name' => $w->company?->legal_name ?? 'PT PeopleHub Prima Solusi',
                'address' => $w->company?->address ?? 'Sudirman Central Business District, Jakarta',
            ],
            'employee' => [
                'id' => $w->employee->id,
                'full_name' => $w->employee->full_name,
                'employee_number' => $w->employee->employee_number,
                'department' => $w->employee->department?->name ?? 'Divisi',
                'position' => $w->employee->position?->name ?? 'Jabatan',
                'join_date' => $w->employee->join_date?->format('d M Y'),
            ],
            'issuer' => [
                'name' => $w->issuer?->name ?? 'HR Administrator',
                'email' => $w->issuer?->email ?? '-',
            ],
        ];
    }
}
