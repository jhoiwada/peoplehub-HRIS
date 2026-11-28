<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Models\Employee;
use App\Domain\EmploymentLetter\Actions\ApproveEmploymentLetterAction;
use App\Domain\EmploymentLetter\Actions\RejectEmploymentLetterAction;
use App\Domain\EmploymentLetter\Actions\RequestEmploymentLetterAction;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Enums\LetterType;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use App\Http\Requests\StoreEmploymentLetterRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmploymentLetterController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $user->hasRole('manager') || ($employee && $employee->subordinates()->exists());
        $canApprove = $isSuperAdmin || $isHrAdmin || $isManager;

        $myLetters = [];
        if ($employee) {
            $myLetters = EmploymentLetter::where('employee_id', $employee->id)
                ->with(['company', 'signer', 'approver'])
                ->orderByDesc('created_at')
                ->paginate(10, ['*'], 'my_page')
                ->through(fn (EmploymentLetter $l) => $this->formatLetterSummary($l));
        }

        $teamLetters = [];
        if ($canApprove) {
            $query = EmploymentLetter::with(['employee.department', 'employee.position', 'company', 'signer', 'approver'])
                ->orderByRaw("CASE WHEN status = 'pending' THEN 1 ELSE 2 END")
                ->orderByDesc('created_at');

            if (! ($isSuperAdmin || $isHrAdmin)) {
                $query->whereHas('employee', fn ($q) => $q->where('manager_id', $employee?->id));
            }

            $teamLetters = $query->paginate(10, ['*'], 'team_page')
                ->through(fn (EmploymentLetter $l) => $this->formatLetterSummary($l, includeEmployee: true));
        }

        $types = collect(LetterType::cases())->map(fn (LetterType $t) => [
            'value' => $t->value,
            'label' => $t->label(),
            'code' => $t->code(),
        ]);

        return Inertia::render('EmploymentLetter/Index', [
            'myLetters' => $myLetters,
            'teamLetters' => $teamLetters,
            'canApprove' => $canApprove,
            'availableTypes' => $types,
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            return redirect()->route('employment-letters.index')->with('error', 'Akun Anda belum terhubung dengan profil karyawan.');
        }

        $types = collect(LetterType::cases())->map(fn (LetterType $t) => [
            'value' => $t->value,
            'label' => $t->label(),
            'code' => $t->code(),
        ]);

        return Inertia::render('EmploymentLetter/Create', [
            'employee' => [
                'id' => $employee->id,
                'full_name' => $employee->full_name,
                'employee_number' => $employee->employee_number,
                'department' => $employee->department?->name ?? 'Divisi',
                'position' => $employee->position?->name ?? 'Jabatan',
                'join_date' => $employee->join_date?->format('d M Y') ?? '-',
                'status' => $employee->status?->value ?? 'active',
            ],
            'availableTypes' => $types,
        ]);
    }

    public function store(StoreEmploymentLetterRequest $request, RequestEmploymentLetterAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Profil karyawan tidak ditemukan.');
        }

        $action->execute(
            $employee,
            LetterType::from($request->validated('letter_type')),
            $request->validated('purpose'),
            $request->validated('notes')
        );

        return redirect()->route('employment-letters.index')->with('success', 'Permohonan surat keterangan berhasil diajukan.');
    }

    public function show(EmploymentLetter $employmentLetter, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $employmentLetter->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = ($isSuperAdmin || $isHrAdmin) || ($employee && $employmentLetter->employee->manager_id === $employee->id);
        $canApprove = $isSuperAdmin || $isHrAdmin || $isManager;

        if (! $isOwner && ! $canApprove) {
            abort(403, 'Anda tidak memiliki hak untuk melihat surat keterangan ini.');
        }

        $employmentLetter->load([
            'company',
            'employee.department',
            'employee.position',
            'signer.position',
            'approver',
            'rejecter',
        ]);

        $signers = [];
        if ($canApprove) {
            $signers = Employee::where('company_id', $employmentLetter->company_id)
                ->where('status', 'active')
                ->with('position')
                ->get()
                ->map(fn (Employee $emp) => [
                    'id' => $emp->id,
                    'name' => $emp->full_name,
                    'position' => $emp->position?->name ?? 'Pejabat Perusahaan',
                ]);
        }

        return Inertia::render('EmploymentLetter/Show', [
            'letter' => $this->formatLetterDetail($employmentLetter),
            'canApprove' => $canApprove,
            'isOwner' => $isOwner,
            'signers' => $signers,
        ]);
    }

    public function approve(
        Request $request,
        EmploymentLetter $employmentLetter,
        ApproveEmploymentLetterAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = ($isSuperAdmin || $isHrAdmin) || ($employee && $employmentLetter->employee->manager_id === $employee->id);

        if (! ($isSuperAdmin || $isHrAdmin || $isManager)) {
            abort(403, 'Anda tidak memiliki wewenang untuk menyetujui surat ini.');
        }

        $validated = $request->validate([
            'letter_number' => ['nullable', 'string', 'max:100'],
            'issued_at' => ['nullable', 'date'],
            'signer_employee_id' => ['nullable', 'exists:employees,id'],
        ]);

        $signer = null;
        if (! empty($validated['signer_employee_id'])) {
            $signer = Employee::find($validated['signer_employee_id']);
        }

        $letter = $action->execute(
            $employmentLetter,
            $user,
            $validated['letter_number'] ?? null,
            $validated['issued_at'] ?? null,
            $signer
        );

        return redirect()->back()->with('success', 'Surat keterangan resmi berhasil disetujui: '.$letter->letter_number);
    }

    public function reject(
        Request $request,
        EmploymentLetter $employmentLetter,
        RejectEmploymentLetterAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = ($isSuperAdmin || $isHrAdmin) || ($employee && $employmentLetter->employee->manager_id === $employee->id);

        if (! ($isSuperAdmin || $isHrAdmin || $isManager)) {
            abort(403, 'Anda tidak memiliki wewenang untuk menolak surat ini.');
        }

        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:1000'],
        ], [
            'reason.required' => 'Alasan penolakan wajib dicantumkan.',
            'reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($employmentLetter, $user, $validated['reason']);

        return redirect()->back()->with('success', 'Permohonan surat keterangan berhasil ditolak.');
    }

    public function print(EmploymentLetter $employmentLetter, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $employmentLetter->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = ($isSuperAdmin || $isHrAdmin) || ($employee && $employmentLetter->employee->manager_id === $employee->id);

        if (! $isOwner && ! $isSuperAdmin && ! $isHrAdmin && ! $isManager) {
            abort(403, 'Anda tidak memiliki hak untuk mencetak surat keterangan ini.');
        }

        if ($employmentLetter->status !== LetterStatus::APPROVED) {
            abort(400, 'Surat keterangan belum disetujui.');
        }

        $employmentLetter->load([
            'company',
            'employee.department',
            'employee.position',
            'employee.branch',
            'signer.position',
            'approver',
        ]);

        return Inertia::render('EmploymentLetter/Print', [
            'letter' => $this->formatLetterPrintData($employmentLetter),
        ]);
    }

    private function formatLetterSummary(EmploymentLetter $l, bool $includeEmployee = false): array
    {
        $data = [
            'id' => $l->id,
            'uuid' => $l->uuid,
            'letter_type' => $l->letter_type->value,
            'letter_type_label' => $l->letter_type->label(),
            'letter_type_code' => $l->letter_type->code(),
            'status' => $l->status->value,
            'status_label' => $l->status->label(),
            'status_variant' => $l->status->badgeVariant(),
            'purpose' => $l->purpose,
            'letter_number' => $l->letter_number,
            'issued_at' => $l->issued_at?->format('d M Y'),
            'created_at' => $l->created_at->format('d M Y, H:i'),
        ];

        if ($includeEmployee && $l->employee) {
            $data['employee_name'] = $l->employee->full_name;
            $data['employee_number'] = $l->employee->employee_number;
            $data['department'] = $l->employee->department?->name ?? 'Divisi';
            $data['position'] = $l->employee->position?->name ?? 'Jabatan';
        }

        return $data;
    }

    private function formatLetterDetail(EmploymentLetter $l): array
    {
        return [
            'id' => $l->id,
            'uuid' => $l->uuid,
            'company_name' => $l->company->name ?? 'PeopleHub Enterprise',
            'letter_type' => $l->letter_type->value,
            'letter_type_label' => $l->letter_type->label(),
            'letter_type_code' => $l->letter_type->code(),
            'status' => $l->status->value,
            'status_label' => $l->status->label(),
            'status_variant' => $l->status->badgeVariant(),
            'purpose' => $l->purpose,
            'notes' => $l->notes,
            'letter_number' => $l->letter_number,
            'issued_at' => $l->issued_at?->format('d M Y'),
            'issued_at_raw' => $l->issued_at?->toDateString(),
            'signer_name' => $l->signer_name ?? ($l->signer?->full_name ?? '-'),
            'signer_position' => $l->signer_position ?? ($l->signer?->position?->name ?? 'HR Manager'),
            'signer_id' => $l->signer_employee_id,
            'approver_name' => $l->approver?->name,
            'approved_at' => $l->approved_at?->format('d M Y, H:i'),
            'rejecter_name' => $l->rejecter?->name,
            'rejected_at' => $l->rejected_at?->format('d M Y, H:i'),
            'rejection_reason' => $l->rejection_reason,
            'created_at' => $l->created_at->format('d M Y, H:i'),
            'employee' => [
                'id' => $l->employee->id,
                'full_name' => $l->employee->full_name,
                'employee_number' => $l->employee->employee_number,
                'department' => $l->employee->department?->name ?? 'Divisi',
                'position' => $l->employee->position?->name ?? 'Jabatan',
                'join_date' => $l->employee->join_date?->format('d M Y') ?? '-',
                'resign_date' => $l->employee->resign_date?->format('d M Y') ?? null,
                'status' => $l->employee->status?->value ?? 'active',
            ],
        ];
    }

    private function formatLetterPrintData(EmploymentLetter $l): array
    {
        $joinDate = $l->employee->join_date ? CarbonImmutable::parse($l->employee->join_date) : null;
        $resignDate = $l->employee->resign_date ? CarbonImmutable::parse($l->employee->resign_date) : null;
        $issuedDate = $l->issued_at ? CarbonImmutable::parse($l->issued_at) : CarbonImmutable::now();

        return [
            'uuid' => $l->uuid,
            'letter_number' => $l->letter_number ?? '-',
            'letter_type' => $l->letter_type->value,
            'letter_type_label' => $l->letter_type->label(),
            'purpose' => $l->purpose,
            'notes' => $l->notes,
            'issued_date_formatted' => $issuedDate->translatedFormat('d F Y'),
            'company' => [
                'name' => $l->company->name ?? 'PT PeopleHub Solusindo Indonesia',
                'legal_name' => $l->company->legal_name ?? $l->company->name ?? 'PT PeopleHub Solusindo Indonesia',
                'address' => $l->company->address ?? 'Jl. Jenderal Sudirman Kav. 52-53, Senayan, Jakarta Selatan 12190',
                'phone' => $l->company->phone ?? '+62 21 5088 1234',
                'logo_url' => $l->company->logo_path ?? null,
            ],
            'employee' => [
                'full_name' => $l->employee->full_name,
                'employee_number' => $l->employee->employee_number,
                'national_id' => $l->employee->national_id ? '****************' : '-',
                'department' => $l->employee->department?->name ?? '-',
                'position' => $l->employee->position?->name ?? '-',
                'branch' => $l->employee->branch?->name ?? 'Head Office Jakarta',
                'join_date_formatted' => $joinDate?->translatedFormat('d F Y') ?? '-',
                'resign_date_formatted' => $resignDate?->translatedFormat('d F Y') ?? null,
                'is_active' => $l->employee->status?->value === 'active',
            ],
            'signer' => [
                'name' => $l->signer_name ?? 'Budi Santoso, S.H., M.M.',
                'position' => $l->signer_position ?? 'Head of People & Culture',
            ],
        ];
    }
}
