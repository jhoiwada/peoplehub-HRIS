<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Models\Employee;
use App\Domain\Training\Actions\ApproveTrainingAction;
use App\Domain\Training\Actions\CompleteTrainingAction;
use App\Domain\Training\Actions\RejectTrainingAction;
use App\Domain\Training\Actions\RequestTrainingAction;
use App\Domain\Training\Enums\TrainingType;
use App\Domain\Training\Models\EmployeeTraining;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeTrainingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $employee && Employee::where('manager_id', $employee->id)->exists();
        $canManage = $isSuperAdmin || $isHrAdmin || $isManager;

        $myTrainings = [];
        if ($employee) {
            $myTrainings = EmployeeTraining::where('employee_id', $employee->id)
                ->orderByDesc('created_at')
                ->paginate(10, ['*'], 'my_page')
                ->through(fn (EmployeeTraining $t) => $this->formatSummary($t));
        }

        $teamTrainings = [];
        if ($canManage) {
            $query = EmployeeTraining::with(['employee.department', 'employee.position', 'approver'])
                ->orderByRaw("CASE WHEN status = 'pending' THEN 1 WHEN status = 'approved' THEN 2 ELSE 3 END")
                ->orderByDesc('created_at');

            if (! $isSuperAdmin && ! $isHrAdmin && $employee) {
                // Manager hanya melihat bawahan langsung
                $subordinateIds = Employee::where('manager_id', $employee->id)->pluck('id');
                $query->whereIn('employee_id', $subordinateIds);
            }

            $teamTrainings = $query->paginate(10, ['*'], 'team_page')
                ->through(fn (EmployeeTraining $t) => $this->formatSummary($t, includeEmployee: true));
        }

        return Inertia::render('Training/Index', [
            'myTrainings' => $myTrainings,
            'teamTrainings' => $teamTrainings,
            'canManage' => $canManage,
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            return redirect()->route('dashboard')->with('error', 'Profil karyawan Anda tidak ditemukan.');
        }

        return Inertia::render('Training/Create', [
            'trainingTypes' => [
                ['value' => TrainingType::INTERNAL->value, 'label' => TrainingType::INTERNAL->label()],
                ['value' => TrainingType::EXTERNAL->value, 'label' => TrainingType::EXTERNAL->label()],
                ['value' => TrainingType::CERTIFICATION->value, 'label' => TrainingType::CERTIFICATION->label()],
            ],
        ]);
    }

    public function store(Request $request, RequestTrainingAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Profil karyawan tidak ditemukan.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'training_type' => ['required', 'string', 'in:internal,external,certification'],
            'provider' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'cost' => ['nullable', 'numeric', 'min:0'],
        ]);

        $action->execute($employee, $validated);

        return redirect()->route('trainings.index')
            ->with('success', 'Permohonan pelatihan & sertifikasi berhasil diajukan dan sedang menunggu persetujuan.');
    }

    public function show(EmployeeTraining $training, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $training->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $employee && $training->employee && $training->employee->manager_id === $employee->id;
        $canManage = $isSuperAdmin || $isHrAdmin || $isManager;

        if (! $isOwner && ! $canManage) {
            abort(403, 'Anda tidak memiliki wewenang untuk melihat data pelatihan ini.');
        }

        $training->load(['employee.department', 'employee.position', 'approver']);

        return Inertia::render('Training/Show', [
            'training' => [
                'id' => $training->id,
                'uuid' => $training->uuid,
                'title' => $training->title,
                'training_type' => $training->training_type->value,
                'training_type_label' => $training->training_type->label(),
                'provider' => $training->provider,
                'location' => $training->location ?? 'Online / Daring',
                'start_date' => $training->start_date->format('d M Y'),
                'end_date' => $training->end_date->format('d M Y'),
                'cost' => $training->cost,
                'status' => $training->status->value,
                'status_label' => $training->status->label(),
                'status_variant' => $training->status->badgeVariant(),
                'rejection_reason' => $training->rejection_reason,
                'certificate_no' => $training->certificate_no,
                'certificate_issued_at' => $training->certificate_issued_at?->format('d M Y'),
                'certificate_expires_at' => $training->certificate_expires_at?->format('d M Y'),
                'is_expired' => $training->isExpired(),
                'is_expiring_soon' => $training->isExpiringSoon(),
                'approver_name' => $training->approver?->name,
                'approved_at' => $training->approved_at?->format('d M Y, H:i'),
                'employee' => [
                    'id' => $training->employee->id,
                    'full_name' => $training->employee->full_name,
                    'employee_number' => $training->employee->employee_number,
                    'department' => $training->employee->department?->name ?? 'Divisi',
                    'position' => $training->employee->position?->name ?? 'Jabatan',
                ],
            ],
            'isOwner' => $isOwner,
            'canManage' => $canManage,
        ]);
    }

    public function approve(
        EmployeeTraining $training,
        Request $request,
        ApproveTrainingAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $employee && $training->employee && $training->employee->manager_id === $employee->id;

        if (! ($isSuperAdmin || $isHrAdmin || $isManager)) {
            abort(403, 'Anda tidak memiliki hak akses untuk menyetujui pelatihan.');
        }

        $action->execute($training, $user);

        return redirect()->back()->with('success', 'Permohonan pelatihan berhasil disetujui.');
    }

    public function reject(
        EmployeeTraining $training,
        Request $request,
        RejectTrainingAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $isManager = $employee && $training->employee && $training->employee->manager_id === $employee->id;

        if (! ($isSuperAdmin || $isHrAdmin || $isManager)) {
            abort(403, 'Anda tidak memiliki hak akses untuk menolak pelatihan.');
        }

        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'min:3', 'max:1000'],
        ], [
            'rejection_reason.required' => 'Alasan penolakan wajib dicantumkan.',
        ]);

        $action->execute($training, $user, $validated['rejection_reason']);

        return redirect()->back()->with('success', 'Permohonan pelatihan telah ditolak.');
    }

    public function complete(
        EmployeeTraining $training,
        Request $request,
        CompleteTrainingAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $training->employee_id === $employee->id;
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! $isOwner && ! $isSuperAdmin && ! $isHrAdmin) {
            abort(403, 'Hanya karyawan pemilik atau HR yang dapat mencatat penyelesaian sertifikasi.');
        }

        $validated = $request->validate([
            'certificate_no' => ['required', 'string', 'max:100'],
            'certificate_issued_at' => ['required', 'date'],
            'certificate_expires_at' => ['nullable', 'date', 'after_or_equal:certificate_issued_at'],
        ]);

        $action->execute(
            $training,
            $validated['certificate_no'],
            $validated['certificate_issued_at'],
            $validated['certificate_expires_at'] ?? null
        );

        return redirect()->back()->with('success', 'Sertifikat pelatihan berhasil dicatat dan status diperbarui menjadi selesai.');
    }

    private function formatSummary(EmployeeTraining $t, bool $includeEmployee = false): array
    {
        $data = [
            'id' => $t->id,
            'uuid' => $t->uuid,
            'title' => $t->title,
            'training_type' => $t->training_type->value,
            'training_type_label' => $t->training_type->label(),
            'provider' => $t->provider,
            'start_date' => $t->start_date->format('d M Y'),
            'end_date' => $t->end_date->format('d M Y'),
            'cost' => $t->cost,
            'status' => $t->status->value,
            'status_label' => $t->status->label(),
            'status_variant' => $t->status->badgeVariant(),
            'is_expired' => $t->isExpired(),
            'is_expiring_soon' => $t->isExpiringSoon(),
            'certificate_no' => $t->certificate_no,
        ];

        if ($includeEmployee && $t->employee) {
            $data['employee'] = [
                'id' => $t->employee->id,
                'full_name' => $t->employee->full_name,
                'employee_number' => $t->employee->employee_number,
                'department' => $t->employee->department?->name ?? 'Divisi',
                'position' => $t->employee->position?->name ?? 'Jabatan',
            ];
        }

        return $data;
    }
}
