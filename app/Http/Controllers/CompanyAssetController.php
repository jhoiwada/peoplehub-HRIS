<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Asset\Actions\AssignAssetAction;
use App\Domain\Asset\Actions\CreateAssetAction;
use App\Domain\Asset\Actions\ReturnAssetAction;
use App\Domain\Asset\Enums\AssetCategory;
use App\Domain\Asset\Enums\AssetCondition;
use App\Domain\Asset\Models\CompanyAsset;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanyAssetController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        $companyId = $employee?->company_id ?? Company::first()?->id;

        $myAssets = [];
        if ($employee) {
            $myAssets = CompanyAsset::where('current_employee_id', $employee->id)
                ->orderByDesc('assigned_date')
                ->get()
                ->map(fn (CompanyAsset $a) => $this->formatSummary($a));
        }

        $allAssets = [];
        if ($canManage) {
            $query = CompanyAsset::with(['currentHolder.department', 'currentHolder.position'])
                ->orderByRaw("CASE WHEN status = 'available' THEN 1 WHEN status = 'assigned' THEN 2 ELSE 3 END")
                ->orderByDesc('created_at');

            if (! $isSuperAdmin && $companyId) {
                $query->where('company_id', $companyId);
            }

            if ($request->filled('category')) {
                $query->where('category', $request->input('category'));
            }

            if ($request->filled('status')) {
                $query->where('status', $request->input('status'));
            }

            $allAssets = $query->paginate(12, ['*'], 'all_page')
                ->through(fn (CompanyAsset $a) => $this->formatSummary($a, includeHolder: true));
        }

        return Inertia::render('Asset/Index', [
            'myAssets' => $myAssets,
            'allAssets' => $allAssets,
            'canManage' => $canManage,
            'filters' => [
                'category' => $request->input('category', ''),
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
            abort(403, 'Hanya HR Administrator yang dapat mendaftarkan aset baru.');
        }

        return Inertia::render('Asset/Create', [
            'categories' => array_map(fn (AssetCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ], AssetCategory::cases()),
            'conditions' => array_map(fn (AssetCondition $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ], AssetCondition::cases()),
        ]);
    }

    public function store(Request $request, CreateAssetAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mendaftarkan aset baru.');
        }

        $companyId = $user->employee?->company_id ?? Company::first()?->id;
        if (! $companyId) {
            abort(404, 'Data perusahaan tidak ditemukan.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'in:laptop,monitor,phone,vehicle,accessory,other'],
            'asset_code' => ['nullable', 'string', 'max:50', 'unique:company_assets,asset_code'],
            'brand' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'serial_number' => ['nullable', 'string', 'max:100'],
            'purchase_date' => ['nullable', 'date'],
            'purchase_cost' => ['nullable', 'numeric', 'min:0'],
            'condition' => ['required', 'string', 'in:new,good,fair,damaged'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $action->execute($companyId, $validated);

        return redirect()->route('assets.index')
            ->with('success', 'Aset baru berhasil didaftarkan ke katalog inventaris perusahaan.');
    }

    public function show(CompanyAsset $asset, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $asset->current_employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        if (! $isOwner && ! $canManage) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat aset ini.');
        }

        $asset->load([
            'currentHolder.department',
            'currentHolder.position',
            'assignments.employee',
            'assignments.assignedByUser',
        ]);

        $activeEmployees = [];
        if ($canManage) {
            $activeEmployees = Employee::where('status', EmployeeStatus::ACTIVE)
                ->orderBy('full_name')
                ->get(['id', 'full_name', 'employee_number'])
                ->map(fn (Employee $e) => [
                    'id' => $e->id,
                    'label' => sprintf('%s (%s)', $e->full_name, $e->employee_number),
                ]);
        }

        return Inertia::render('Asset/Show', [
            'asset' => [
                'id' => $asset->id,
                'uuid' => $asset->uuid,
                'asset_code' => $asset->asset_code,
                'name' => $asset->name,
                'category' => $asset->category->value,
                'category_label' => $asset->category->label(),
                'brand' => $asset->brand,
                'model' => $asset->model,
                'serial_number' => $asset->serial_number,
                'purchase_date' => $asset->purchase_date?->format('d M Y'),
                'purchase_cost' => $asset->purchase_cost,
                'status' => $asset->status->value,
                'status_label' => $asset->status->label(),
                'status_variant' => $asset->status->badgeVariant(),
                'condition' => $asset->condition->value,
                'condition_label' => $asset->condition->label(),
                'assigned_date' => $asset->assigned_date?->format('d M Y'),
                'notes' => $asset->notes,
                'current_holder' => $asset->currentHolder ? [
                    'id' => $asset->currentHolder->id,
                    'full_name' => $asset->currentHolder->full_name,
                    'employee_number' => $asset->currentHolder->employee_number,
                    'department' => $asset->currentHolder->department?->name ?? 'Divisi',
                    'position' => $asset->currentHolder->position?->name ?? 'Jabatan',
                ] : null,
                'assignments' => $asset->assignments->map(fn ($asg) => [
                    'id' => $asg->id,
                    'employee_name' => $asg->employee->full_name,
                    'assigned_by_name' => $asg->assignedByUser?->name ?? 'Sistem',
                    'assigned_date' => $asg->assigned_date->format('d M Y'),
                    'returned_date' => $asg->returned_date?->format('d M Y'),
                    'initial_condition' => $asg->initial_condition,
                    'return_condition' => $asg->return_condition,
                    'assignment_notes' => $asg->assignment_notes,
                    'return_notes' => $asg->return_notes,
                ]),
            ],
            'canManage' => $canManage,
            'isOwner' => $isOwner,
            'activeEmployees' => $activeEmployees,
        ]);
    }

    public function assign(
        CompanyAsset $asset,
        Request $request,
        AssignAssetAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak berwenang untuk menyerahterimakan aset.');
        }

        $validated = $request->validate([
            'employee_id' => ['required', 'exists:employees,id'],
            'assigned_date' => ['nullable', 'date'],
            'assignment_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $targetEmployee = Employee::findOrFail($validated['employee_id']);

        $action->execute(
            $asset,
            $targetEmployee,
            $user,
            $validated['assigned_date'] ?? null,
            $validated['assignment_notes'] ?? null
        );

        return redirect()->back()->with('success', 'Aset berhasil diserahterimakan kepada '.$targetEmployee->full_name);
    }

    public function returnAsset(
        CompanyAsset $asset,
        Request $request,
        ReturnAssetAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak berwenang untuk memproses pengembalian aset.');
        }

        $validated = $request->validate([
            'return_condition' => ['required', 'string', 'in:new,good,fair,damaged'],
            'returned_date' => ['nullable', 'date'],
            'return_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $action->execute(
            $asset,
            $validated['return_condition'],
            $validated['returned_date'] ?? null,
            $validated['return_notes'] ?? null
        );

        return redirect()->back()->with('success', 'Aset berhasil dikembalikan ke inventaris perusahaan.');
    }

    private function formatSummary(CompanyAsset $a, bool $includeHolder = false): array
    {
        $data = [
            'id' => $a->id,
            'uuid' => $a->uuid,
            'asset_code' => $a->asset_code,
            'name' => $a->name,
            'category' => $a->category->value,
            'category_label' => $a->category->label(),
            'brand' => $a->brand,
            'model' => $a->model,
            'status' => $a->status->value,
            'status_label' => $a->status->label(),
            'status_variant' => $a->status->badgeVariant(),
            'condition' => $a->condition->value,
            'condition_label' => $a->condition->label(),
            'assigned_date' => $a->assigned_date?->format('d M Y'),
        ];

        if ($includeHolder && $a->currentHolder) {
            $data['current_holder'] = [
                'id' => $a->currentHolder->id,
                'full_name' => $a->currentHolder->full_name,
                'employee_number' => $a->currentHolder->employee_number,
                'department' => $a->currentHolder->department?->name ?? 'Divisi',
            ];
        }

        return $data;
    }
}
