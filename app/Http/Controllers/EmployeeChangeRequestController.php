<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Actions\ApproveEmployeeChangeRequestAction;
use App\Domain\Employee\Actions\RejectEmployeeChangeRequestAction;
use App\Domain\Employee\Actions\SubmitEmployeeChangeRequestAction;
use App\Domain\Employee\Models\EmployeeChangeRequest;
use App\Domain\Organization\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeChangeRequestController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        $companyId = $employee?->company_id ?? Company::first()?->id;

        $myRequests = [];
        if ($employee) {
            $myRequests = EmployeeChangeRequest::where('employee_id', $employee->id)
                ->orderByDesc('created_at')
                ->paginate(10, ['*'], 'my_page')
                ->through(fn (EmployeeChangeRequest $r) => $this->formatSummary($r));
        }

        $teamRequests = [];
        if ($canManage) {
            $query = EmployeeChangeRequest::with(['employee.department', 'employee.position', 'reviewer'])
                ->orderByRaw("CASE WHEN status = 'pending' THEN 1 ELSE 2 END")
                ->orderByDesc('created_at');

            if (! $isSuperAdmin && $companyId) {
                $query->where('company_id', $companyId);
            }

            $teamRequests = $query->paginate(10, ['*'], 'team_page')
                ->through(fn (EmployeeChangeRequest $r) => $this->formatSummary($r, includeEmployee: true));
        }

        return Inertia::render('Employee/ChangeRequest/Index', [
            'myRequests' => $myRequests,
            'teamRequests' => $teamRequests,
            'canManage' => $canManage,
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            return redirect()->route('dashboard')->with('error', 'Profil karyawan Anda tidak ditemukan.');
        }

        return Inertia::render('Employee/ChangeRequest/Create', [
            'currentData' => [
                'full_name' => $employee->full_name,
                'employee_number' => $employee->employee_number,
                'phone' => $employee->phone ?? '',
                'email_personal' => $employee->email_personal ?? '',
                'address_domicile' => $employee->address_domicile ?? '',
                'address_ktp' => $employee->address_ktp ?? '',
                'bank_name' => $employee->bank_name ?? '',
                'bank_account_no' => $employee->bank_account_no ?? '',
                'bank_account_name' => $employee->bank_account_name ?? '',
            ],
        ]);
    }

    public function store(Request $request, SubmitEmployeeChangeRequestAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Profil karyawan tidak ditemukan.');
        }

        $validated = $request->validate([
            'phone' => ['nullable', 'string', 'max:20'],
            'email_personal' => ['nullable', 'email', 'max:100'],
            'address_domicile' => ['nullable', 'string', 'max:500'],
            'address_ktp' => ['nullable', 'string', 'max:500'],
            'bank_name' => ['nullable', 'string', 'max:50'],
            'bank_account_no' => ['nullable', 'string', 'max:30'],
            'bank_account_name' => ['nullable', 'string', 'max:100'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $reason = $validated['reason'] ?? null;
        unset($validated['reason']);

        $action->execute($employee, $validated, $reason);

        return redirect()->route('profile.change-requests.index')
            ->with('success', 'Permohonan perubahan data berhasil diajukan dan sedang menunggu verifikasi HR.');
    }

    public function show(EmployeeChangeRequest $changeRequest, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $changeRequest->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        if (! $isOwner && ! $canManage) {
            abort(403, 'Anda tidak memiliki wewenang untuk melihat permohonan ini.');
        }

        $changeRequest->load(['employee.department', 'employee.position', 'reviewer']);

        return Inertia::render('Employee/ChangeRequest/Show', [
            'changeRequest' => [
                'id' => $changeRequest->id,
                'uuid' => $changeRequest->uuid,
                'status' => $changeRequest->status->value,
                'status_label' => $changeRequest->status->label(),
                'status_variant' => $changeRequest->status->badgeVariant(),
                'reason' => $changeRequest->reason,
                'reject_reason' => $changeRequest->reject_reason,
                'reviewer_name' => $changeRequest->reviewer?->name,
                'reviewed_at' => $changeRequest->reviewed_at?->format('d M Y, H:i'),
                'created_at' => $changeRequest->created_at->format('d M Y, H:i'),
                'current_data' => $changeRequest->current_data_json,
                'proposed_data' => $changeRequest->proposed_data_json,
                'employee' => [
                    'id' => $changeRequest->employee->id,
                    'full_name' => $changeRequest->employee->full_name,
                    'employee_number' => $changeRequest->employee->employee_number,
                    'department' => $changeRequest->employee->department?->name ?? 'Divisi',
                    'position' => $changeRequest->employee->position?->name ?? 'Jabatan',
                ],
            ],
            'canManage' => $canManage,
            'isOwner' => $isOwner,
        ]);
    }

    public function approve(
        EmployeeChangeRequest $changeRequest,
        Request $request,
        ApproveEmployeeChangeRequestAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki wewenang untuk menyetujui perubahan data.');
        }

        $action->execute($changeRequest, $user);

        return redirect()->back()->with('success', 'Perubahan data berhasil disetujui dan diterapkan pada profil karyawan.');
    }

    public function reject(
        EmployeeChangeRequest $changeRequest,
        Request $request,
        RejectEmployeeChangeRequestAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki wewenang untuk menolak perubahan data.');
        }

        $validated = $request->validate([
            'reject_reason' => ['required', 'string', 'min:3', 'max:1000'],
        ], [
            'reject_reason.required' => 'Alasan penolakan wajib dicantumkan.',
            'reject_reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($changeRequest, $user, $validated['reject_reason']);

        return redirect()->back()->with('success', 'Permohonan perubahan data berhasil ditolak.');
    }

    private function formatSummary(EmployeeChangeRequest $r, bool $includeEmployee = false): array
    {
        $changedKeys = [];
        foreach ($r->proposed_data_json ?? [] as $key => $val) {
            $old = $r->current_data_json[$key] ?? null;
            if ($val !== $old) {
                $changedKeys[] = $this->translateField($key);
            }
        }

        $data = [
            'id' => $r->id,
            'uuid' => $r->uuid,
            'status' => $r->status->value,
            'status_label' => $r->status->label(),
            'status_variant' => $r->status->badgeVariant(),
            'changed_fields' => implode(', ', $changedKeys),
            'reason' => $r->reason,
            'created_at' => $r->created_at->format('d M Y, H:i'),
        ];

        if ($includeEmployee && $r->employee) {
            $data['employee_name'] = $r->employee->full_name;
            $data['employee_number'] = $r->employee->employee_number;
            $data['department'] = $r->employee->department?->name ?? 'Divisi';
            $data['position'] = $r->employee->position?->name ?? 'Jabatan';
        }

        return $data;
    }

    private function translateField(string $key): string
    {
        $map = [
            'phone' => 'Nomor Telepon',
            'email_personal' => 'Email Pribadi',
            'address_domicile' => 'Alamat Domisili',
            'address_ktp' => 'Alamat KTP',
            'bank_name' => 'Nama Bank',
            'bank_account_no' => 'Nomor Rekening',
            'bank_account_name' => 'Nama Pemilik Rekening',
        ];

        return $map[$key] ?? $key;
    }
}
