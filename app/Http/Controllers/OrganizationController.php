<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function chart(Request $request): Response
    {
        $user = $request->user();
        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $employees = Employee::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('status', 'active')
            ->with(['branch:id,uuid,name', 'department:id,uuid,name', 'position:id,uuid,name'])
            ->orderBy('full_name')
            ->get()
            ->map(fn (Employee $e): array => [
                'id' => $e->id,
                'uuid' => $e->uuid,
                'full_name' => $e->full_name,
                'employee_number' => $e->employee_number,
                'manager_id' => $e->manager_id,
                'branch_id' => $e->branch_id,
                'branch_name' => $e->branch?->name ?? '-',
                'department_id' => $e->department_id,
                'department_name' => $e->department?->name ?? '-',
                'position_name' => $e->position?->name ?? 'Staf',
            ]);

        $branches = Branch::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'uuid', 'name']);

        $departments = Department::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'uuid', 'name']);

        return Inertia::render('Organization/Chart', [
            'employees' => $employees,
            'branches' => $branches,
            'departments' => $departments,
            'currentEmployeeId' => $user->employee?->id,
        ]);
    }

    public function masterIndex(Request $request): Response
    {
        $user = $request->user();
        abort_unless(
            $user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can('organization.view'),
            403,
            'Anda tidak memiliki hak akses untuk mengelola master organisasi.'
        );

        $companyId = $user->employee?->company_id ?? Company::first()?->id;
        $canManage = $user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can('organization.update');

        $branches = Branch::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->withCount('employees')
            ->orderBy('name')
            ->get()
            ->map(fn (Branch $b): array => [
                'id' => $b->id,
                'uuid' => $b->uuid,
                'code' => $b->code,
                'name' => $b->name,
                'address' => $b->address,
                'latitude' => $b->latitude !== null ? (float) $b->latitude : null,
                'longitude' => $b->longitude !== null ? (float) $b->longitude : null,
                'geofence_radius_m' => $b->geofence_radius_m,
                'timezone' => $b->timezone,
                'is_active' => $b->is_active,
                'employees_count' => $b->employees_count,
            ]);

        $departments = Department::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->with('parent:id,name')
            ->withCount('employees')
            ->orderBy('name')
            ->get()
            ->map(fn (Department $d): array => [
                'id' => $d->id,
                'uuid' => $d->uuid,
                'code' => $d->code,
                'name' => $d->name,
                'parent_id' => $d->parent_id,
                'parent_name' => $d->parent?->name,
                'is_active' => $d->is_active,
                'employees_count' => $d->employees_count,
            ]);

        $positions = Position::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->with(['department:id,name', 'grade:id,name,level'])
            ->withCount('employees')
            ->orderBy('name')
            ->get()
            ->map(fn (Position $p): array => [
                'id' => $p->id,
                'uuid' => $p->uuid,
                'code' => $p->code,
                'name' => $p->name,
                'department_id' => $p->department_id,
                'department_name' => $p->department?->name ?? '-',
                'grade_id' => $p->grade_id,
                'grade_name' => $p->grade?->name ?? '-',
                'is_active' => $p->is_active,
                'employees_count' => $p->employees_count,
            ]);

        $grades = Grade::query()
            ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->orderBy('level')
            ->get(['id', 'code', 'name', 'level']);

        return Inertia::render('Organization/Master', [
            'branches' => $branches,
            'departments' => $departments,
            'positions' => $positions,
            'grades' => $grades,
            'canManage' => $canManage,
        ]);
    }

    public function storeBranch(Request $request): RedirectResponse
    {
        $companyId = $this->authorizeMutation($request, 'organization.create');

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', Rule::unique('branches', 'code')->where('company_id', $companyId)],
            'name' => ['required', 'string', 'max:120'],
            'address' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'geofence_radius_m' => ['required', 'integer', 'min:25', 'max:5000'],
            'timezone' => ['required', 'string', Rule::in(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'])],
            'is_active' => ['boolean'],
        ]);

        Branch::create([
            ...$validated,
            'company_id' => $companyId,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', 'Cabang baru berhasil ditambahkan.');
    }

    public function updateBranch(Request $request, Branch $branch): RedirectResponse
    {
        $this->authorizeMutation($request, 'organization.update');

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', Rule::unique('branches', 'code')->where('company_id', $branch->company_id)->ignore($branch->id)],
            'name' => ['required', 'string', 'max:120'],
            'address' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'geofence_radius_m' => ['required', 'integer', 'min:25', 'max:5000'],
            'timezone' => ['required', 'string', Rule::in(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'])],
            'is_active' => ['boolean'],
        ]);

        $branch->update($validated);

        return back()->with('success', 'Data cabang dan geofence berhasil diperbarui.');
    }

    public function destroyBranch(Request $request, Branch $branch): RedirectResponse
    {
        $this->authorizeMutation($request, 'organization.delete');

        $count = $branch->employees()->count();
        if ($count > 0) {
            return back()->withErrors(['delete' => "Cabang {$branch->name} tidak dapat dihapus karena masih menampung {$count} karyawan."]);
        }

        $branch->delete();

        return back()->with('success', 'Cabang berhasil dihapus.');
    }

    public function storeDepartment(Request $request): RedirectResponse
    {
        $companyId = $this->authorizeMutation($request, 'organization.create');

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', Rule::unique('departments', 'code')->where('company_id', $companyId)],
            'name' => ['required', 'string', 'max:120'],
            'parent_id' => ['nullable', 'exists:departments,id'],
            'is_active' => ['boolean'],
        ]);

        Department::create([
            ...$validated,
            'company_id' => $companyId,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', 'Divisi baru berhasil ditambahkan.');
    }

    public function updateDepartment(Request $request, Department $department): RedirectResponse
    {
        $this->authorizeMutation($request, 'organization.update');

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', Rule::unique('departments', 'code')->where('company_id', $department->company_id)->ignore($department->id)],
            'name' => ['required', 'string', 'max:120'],
            'parent_id' => ['nullable', 'exists:departments,id'],
            'is_active' => ['boolean'],
        ]);

        $parentId = isset($validated['parent_id']) ? (int) $validated['parent_id'] : null;
        if ($parentId !== null && ($parentId === $department->id || $this->wouldCreateDepartmentCycle($department->id, $parentId))) {
            return back()->withErrors(['parent_id' => 'Induk divisi tidak boleh merujuk ke dirinya sendiri atau sub-divisinya.']);
        }

        $department->update($validated);

        return back()->with('success', 'Data divisi berhasil diperbarui.');
    }

    public function destroyDepartment(Request $request, Department $department): RedirectResponse
    {
        $this->authorizeMutation($request, 'organization.delete');

        $count = $department->employees()->count();
        if ($count > 0) {
            return back()->withErrors(['delete' => "Divisi {$department->name} masih memiliki {$count} karyawan terdaftar."]);
        }

        $department->delete();

        return back()->with('success', 'Divisi berhasil dihapus.');
    }

    public function storePosition(Request $request): RedirectResponse
    {
        $companyId = $this->authorizeMutation($request, 'organization.create');

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', Rule::unique('positions', 'code')->where('company_id', $companyId)],
            'name' => ['required', 'string', 'max:120'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'grade_id' => ['nullable', 'exists:grades,id'],
            'is_active' => ['boolean'],
        ]);

        Position::create([
            ...$validated,
            'company_id' => $companyId,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', 'Jabatan baru berhasil ditambahkan.');
    }

    public function updatePosition(Request $request, Position $position): RedirectResponse
    {
        $this->authorizeMutation($request, 'organization.update');

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', Rule::unique('positions', 'code')->where('company_id', $position->company_id)->ignore($position->id)],
            'name' => ['required', 'string', 'max:120'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'grade_id' => ['nullable', 'exists:grades,id'],
            'is_active' => ['boolean'],
        ]);

        $position->update($validated);

        return back()->with('success', 'Data jabatan berhasil diperbarui.');
    }

    public function destroyPosition(Request $request, Position $position): RedirectResponse
    {
        $this->authorizeMutation($request, 'organization.delete');

        $count = $position->employees()->count();
        if ($count > 0) {
            return back()->withErrors(['delete' => "Jabatan {$position->name} masih dipegang oleh {$count} karyawan."]);
        }

        $position->delete();

        return back()->with('success', 'Jabatan berhasil dihapus.');
    }

    private function authorizeMutation(Request $request, string $permission): int
    {
        $user = $request->user();
        abort_unless(
            $user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can($permission),
            403,
            'Anda tidak memiliki izin untuk mengubah master organisasi.'
        );

        return (int) ($user->employee?->company_id ?? Company::firstOrFail()->id);
    }

    private function wouldCreateDepartmentCycle(int $departmentId, int $candidateParentId): bool
    {
        $visited = [$departmentId];
        $cursor = $candidateParentId;

        while ($cursor !== null) {
            if (in_array($cursor, $visited, true)) {
                return true;
            }
            $visited[] = $cursor;
            $cursor = Department::where('id', $cursor)->value('parent_id');
        }

        return false;
    }
}
