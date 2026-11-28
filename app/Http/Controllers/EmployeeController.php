<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\FamilyRelationship;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\EmployeeFamily;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    private function authorizeAbility(Request $request, string $permission): void
    {
        $user = $request->user();

        abort_unless(
            $user !== null && ($user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can($permission)),
            403,
            'Akses ditolak: Anda tidak memiliki wewenang untuk mengakses modul direktori karyawan.'
        );
    }

    public function index(Request $request): Response
    {
        $this->authorizeAbility($request, 'employee.view');

        $query = Employee::with(['company', 'branch', 'department', 'position', 'manager']);

        if ($request->filled('search')) {
            $search = strtolower(trim((string) $request->input('search')));
            $query->where(function ($q) use ($search) {
                $q->where(DB::raw('LOWER(full_name)'), 'like', "%{$search}%")
                    ->orWhere(DB::raw('LOWER(employee_number)'), 'like', "%{$search}%");
            });
        }

        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->input('branch_id'));
        }

        if ($request->filled('department_id')) {
            $query->where('department_id', $request->input('department_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $employees = $query->latest('id')->paginate(10)->withQueryString();

        return Inertia::render('Employees/Index', [
            'employees' => $employees,
            'filters' => $request->only(['search', 'branch_id', 'department_id', 'status']),
            'branches' => Branch::where('is_active', true)->select('id', 'code', 'name')->get(),
            'departments' => Department::where('is_active', true)->select('id', 'code', 'name')->get(),
            'statuses' => array_map(fn ($status) => [
                'value' => $status->value,
                'label' => ucfirst($status->value),
            ], EmployeeStatus::cases()),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorizeAbility($request, 'employee.create');

        return Inertia::render('Employees/Create', [
            'companies' => Company::where('is_active', true)->select('id', 'name')->get(),
            'branches' => Branch::where('is_active', true)->select('id', 'company_id', 'code', 'name')->get(),
            'departments' => Department::where('is_active', true)->select('id', 'company_id', 'code', 'name')->get(),
            'positions' => Position::where('is_active', true)->select('id', 'company_id', 'department_id', 'code', 'name')->get(),
            'managers' => Employee::where('status', EmployeeStatus::ACTIVE->value)->select('id', 'full_name', 'employee_number')->get(),
            'genders' => array_map(fn ($g) => ['value' => $g->value, 'label' => ucfirst($g->value)], Gender::cases()),
            'employmentStatuses' => array_map(fn ($e) => ['value' => $e->value, 'label' => ucfirst($e->value)], EmploymentStatus::cases()),
            'employeeStatuses' => array_map(fn ($s) => ['value' => $s->value, 'label' => ucfirst($s->value)], EmployeeStatus::cases()),
            'familyRelationships' => array_map(fn ($r) => ['value' => $r->value, 'label' => ucfirst($r->value)], FamilyRelationship::cases()),
            'ptkpOptions' => [
                'TK/0', 'TK/1', 'TK/2', 'TK/3',
                'K/0', 'K/1', 'K/2', 'K/3',
                'K/I/0', 'K/I/1', 'K/I/2', 'K/I/3',
            ],
        ]);
    }

    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $familiesData = $validated['families'] ?? [];
        unset($validated['families']);

        $employee = Employee::create($validated);

        if (! empty($familiesData)) {
            foreach ($familiesData as $family) {
                if (! empty($family['name'])) {
                    EmployeeFamily::create([
                        'employee_id' => $employee->id,
                        'name' => $family['name'],
                        'relationship' => $family['relationship'],
                        'birth_date' => $family['birth_date'] ?? null,
                        'is_dependent' => $family['is_dependent'] ?? false,
                        'is_emergency_contact' => $family['is_emergency_contact'] ?? false,
                        'phone' => $family['phone'] ?? null,
                    ]);
                }
            }
        }

        activity('employee')
            ->performedOn($employee)
            ->causedBy($request->user())
            ->log('Menambahkan profil karyawan baru: '.$employee->full_name);

        return redirect()->route('employees.show', $employee)
            ->with('success', 'Profil karyawan berhasil ditambahkan.');
    }

    public function show(Request $request, Employee $employee): Response
    {
        $user = $request->user();
        $canViewDirectory = $user !== null && ($user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can('employee.view'));
        $isOwnProfile = $user !== null && $user->employee_id === $employee->id;

        abort_unless(
            $canViewDirectory || $isOwnProfile,
            403,
            'Akses ditolak: Anda tidak memiliki wewenang untuk melihat profil karyawan ini.'
        );

        $employee->load([
            'company',
            'branch',
            'department',
            'position',
            'manager',
            'subordinates',
            'user',
            'families',
            'documents.uploader',
            'histories.creator',
        ]);

        $employee->append([
            'masked_national_id',
            'masked_bank_account_no',
            'has_tax_id',
            'has_bpjs_health_no',
            'has_bpjs_employment_no',
        ]);

        $canRevealPii = $user !== null && $user->hasAnyRole(['super_admin', 'hr_admin']);

        return Inertia::render('Employees/Show', [
            'employee' => $employee,
            'canRevealPii' => $canRevealPii,
        ]);
    }

    public function revealPii(Request $request, Employee $employee): JsonResponse
    {
        $user = $request->user();
        abort_unless(
            $user !== null && $user->hasAnyRole(['super_admin', 'hr_admin']),
            403,
            'Akses ditolak: Anda tidak memiliki wewenang untuk membuka data pribadi karyawan.'
        );

        activity('employee_pii')
            ->performedOn($employee)
            ->causedBy($user)
            ->log('Membuka data sensitif NIK/NPWP/Bank karyawan: '.$employee->full_name);

        return response()->json([
            'national_id' => $employee->national_id,
            'tax_id' => $employee->tax_id,
            'bank_account_no' => $employee->bank_account_no,
            'bpjs_health_no' => $employee->bpjs_health_no,
            'bpjs_employment_no' => $employee->bpjs_employment_no,
        ]);
    }

    public function edit(Request $request, Employee $employee): Response
    {
        $this->authorizeAbility($request, 'employee.update');

        $employee->makeVisible([
            'national_id',
            'tax_id',
            'bank_account_no',
            'bpjs_health_no',
            'bpjs_employment_no',
        ]);

        return Inertia::render('Employees/Edit', [
            'employee' => $employee,
            'companies' => Company::where('is_active', true)->select('id', 'name')->get(),
            'branches' => Branch::where('is_active', true)->select('id', 'company_id', 'code', 'name')->get(),
            'departments' => Department::where('is_active', true)->select('id', 'company_id', 'code', 'name')->get(),
            'positions' => Position::where('is_active', true)->select('id', 'company_id', 'department_id', 'code', 'name')->get(),
            'managers' => Employee::where('status', EmployeeStatus::ACTIVE->value)
                ->where('id', '!=', $employee->id)
                ->select('id', 'full_name', 'employee_number')
                ->get(),
            'genders' => array_map(fn ($g) => ['value' => $g->value, 'label' => ucfirst($g->value)], Gender::cases()),
            'employmentStatuses' => array_map(fn ($e) => ['value' => $e->value, 'label' => ucfirst($e->value)], EmploymentStatus::cases()),
            'employeeStatuses' => array_map(fn ($s) => ['value' => $s->value, 'label' => ucfirst($s->value)], EmployeeStatus::cases()),
            'ptkpOptions' => [
                'TK/0', 'TK/1', 'TK/2', 'TK/3',
                'K/0', 'K/1', 'K/2', 'K/3',
                'K/I/0', 'K/I/1', 'K/I/2', 'K/I/3',
            ],
        ]);
    }

    public function update(UpdateEmployeeRequest $request, Employee $employee): RedirectResponse
    {
        $employee->update($request->validated());

        activity('employee')
            ->performedOn($employee)
            ->causedBy($request->user())
            ->log('Memperbarui profil karyawan: '.$employee->full_name);

        return redirect()->route('employees.show', $employee)
            ->with('success', 'Data profil karyawan berhasil diperbarui.');
    }

    public function destroy(Request $request, Employee $employee): RedirectResponse
    {
        $this->authorizeAbility($request, 'employee.delete');

        $name = $employee->full_name;
        $employee->delete();

        activity('employee')
            ->performedOn($employee)
            ->causedBy($request->user())
            ->log('Menonaktifkan karyawan (soft delete): '.$name);

        return redirect()->route('employees.index')
            ->with('success', 'Karyawan '.$name.' berhasil dinonaktifkan.');
    }
}
