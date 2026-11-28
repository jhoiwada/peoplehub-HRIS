<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Attendance\Actions\ApproveAttendanceCorrectionAction;
use App\Domain\Attendance\Actions\RejectAttendanceCorrectionAction;
use App\Domain\Attendance\Actions\SubmitAttendanceCorrectionAction;
use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\CorrectionType;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Http\Requests\StoreAttendanceCorrectionRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceCorrectionController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('attendance.manage');
        $isManager = $user->hasRole('manager') || ($employee && $employee->subordinates()->exists());
        $canApprove = $isSuperAdmin || $isHrAdmin || $isManager;

        // 1. My Corrections
        $myCorrections = [];
        if ($employee) {
            $myCorrections = AttendanceCorrection::where('employee_id', $employee->id)
                ->with(['attendance.shift', 'approver'])
                ->orderByDesc('date')
                ->paginate(10, ['*'], 'my_page')
                ->through(fn ($c) => [
                    'id' => $c->id,
                    'uuid' => $c->uuid,
                    'date' => $c->date->format('d M Y'),
                    'correction_type' => $c->correction_type->value,
                    'correction_type_label' => $c->correction_type->label(),
                    'requested_clock_in' => $c->requested_clock_in_at?->format('H:i'),
                    'requested_clock_out' => $c->requested_clock_out_at?->format('H:i'),
                    'reason' => $c->reason,
                    'status' => $c->status->value,
                    'status_label' => $c->status->label(),
                    'created_at' => $c->created_at->format('d M Y, H:i'),
                ]);
        }

        // 2. Team Approvals
        $teamCorrections = [];
        if ($canApprove) {
            $query = AttendanceCorrection::with(['employee.department', 'employee.position', 'attendance.shift'])
                ->orderByRaw("CASE WHEN status = 'pending' THEN 1 ELSE 2 END")
                ->orderByDesc('date');

            if (! ($isSuperAdmin || $isHrAdmin)) {
                $query->whereHas('employee', fn ($q) => $q->where('manager_id', $employee?->id));
            }

            $teamCorrections = $query->paginate(10, ['*'], 'team_page')
                ->through(fn ($c) => [
                    'id' => $c->id,
                    'uuid' => $c->uuid,
                    'employee_name' => $c->employee->full_name,
                    'employee_number' => $c->employee->employee_number,
                    'department' => $c->employee->department?->name ?? 'Divisi',
                    'date' => $c->date->format('d M Y'),
                    'correction_type' => $c->correction_type->value,
                    'correction_type_label' => $c->correction_type->label(),
                    'requested_clock_in' => $c->requested_clock_in_at?->format('H:i'),
                    'requested_clock_out' => $c->requested_clock_out_at?->format('H:i'),
                    'reason' => $c->reason,
                    'has_attachment' => (bool) $c->attachment_path,
                    'status' => $c->status->value,
                    'status_label' => $c->status->label(),
                    'created_at' => $c->created_at->format('d M Y, H:i'),
                ]);
        }

        return Inertia::render('Attendance/Correction/Index', [
            'myCorrections' => $myCorrections,
            'teamCorrections' => $teamCorrections,
            'canApprove' => $canApprove,
        ]);
    }

    public function create(Request $request): Response
    {
        $employee = $request->user()->employee;
        abort_unless($employee !== null, 403, 'Hanya karyawan terdaftar yang dapat mengajukan koreksi.');

        $prefilledDate = $request->input('date', CarbonImmutable::now()->toDateString());
        $existingAttendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $prefilledDate)
            ->with('shift')
            ->first();

        $types = collect(CorrectionType::cases())->map(fn ($t) => [
            'value' => $t->value,
            'label' => $t->label(),
        ]);

        return Inertia::render('Attendance/Correction/Create', [
            'prefilledDate' => $prefilledDate,
            'existingAttendance' => $existingAttendance ? [
                'id' => $existingAttendance->id,
                'clock_in_at' => $existingAttendance->clock_in_at?->format('H:i'),
                'clock_out_at' => $existingAttendance->clock_out_at?->format('H:i'),
                'shift_name' => $existingAttendance->shift?->name ?? 'Reguler',
            ] : null,
            'types' => $types,
        ]);
    }

    public function store(
        StoreAttendanceCorrectionRequest $request,
        SubmitAttendanceCorrectionAction $action
    ): RedirectResponse {
        $employee = $request->user()->employee;

        $attachmentPath = null;
        if ($request->hasFile('attachment')) {
            $attachmentPath = $request->file('attachment')->store('attendance-corrections', 'public');
        }

        $action->execute(
            employee: $employee,
            date: $request->input('date'),
            correctionType: $request->input('correction_type'),
            requestedClockInAt: $request->input('requested_clock_in_at'),
            requestedClockOutAt: $request->input('requested_clock_out_at'),
            reason: $request->input('reason'),
            attachmentPath: $attachmentPath,
        );

        return redirect()->route('attendance.corrections.index')
            ->with('success', 'Permohonan koreksi absensi berhasil diajukan dan sedang menunggu verifikasi.');
    }

    public function show(AttendanceCorrection $correction, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $correction->employee_id === $employee->id;
        $isManager = $employee && $correction->employee->manager_id === $employee->id;
        $isHrOrAdmin = $user->hasRole('super_admin') || $user->hasRole('hr_admin') || $user->can('attendance.manage');

        abort_unless($isOwner || $isManager || $isHrOrAdmin, 403, 'Anda tidak memiliki hak akses untuk permohonan ini.');

        $canAct = ($isManager || $isHrOrAdmin) && $correction->status === CorrectionStatus::PENDING && ! $isOwner;
        if ($user->hasRole('super_admin') && $correction->status === CorrectionStatus::PENDING) {
            $canAct = true;
        }

        $correction->loadMissing(['employee.department', 'employee.position', 'attendance.shift', 'approver']);

        return Inertia::render('Attendance/Correction/Show', [
            'correction' => [
                'id' => $correction->id,
                'uuid' => $correction->uuid,
                'employee_name' => $correction->employee->full_name,
                'employee_number' => $correction->employee->employee_number,
                'department' => $correction->employee->department?->name ?? 'Divisi',
                'position' => $correction->employee->position?->name ?? 'Staf',
                'date' => $correction->date->format('d M Y'),
                'correction_type' => $correction->correction_type->value,
                'correction_type_label' => $correction->correction_type->label(),
                'requested_clock_in' => $correction->requested_clock_in_at?->format('H:i'),
                'requested_clock_out' => $correction->requested_clock_out_at?->format('H:i'),
                'current_clock_in' => $correction->attendance?->clock_in_at?->format('H:i') ?? 'Belum ada',
                'current_clock_out' => $correction->attendance?->clock_out_at?->format('H:i') ?? 'Belum ada',
                'reason' => $correction->reason,
                'attachment_url' => $correction->attachment_path ? Storage::disk('public')->url($correction->attachment_path) : null,
                'status' => $correction->status->value,
                'status_label' => $correction->status->label(),
                'approved_by_name' => $correction->approver?->name,
                'approved_at' => $correction->approved_at?->format('d M Y, H:i'),
                'rejection_reason' => $correction->rejection_reason,
                'created_at' => $correction->created_at->format('d M Y, H:i'),
            ],
            'canAct' => $canAct,
        ]);
    }

    public function approve(
        AttendanceCorrection $correction,
        Request $request,
        ApproveAttendanceCorrectionAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isManager = $employee && $correction->employee->manager_id === $employee->id;
        $isHrOrAdmin = $user->hasRole('super_admin') || $user->hasRole('hr_admin') || $user->can('attendance.manage');

        abort_unless($isManager || $isHrOrAdmin, 403, 'Anda tidak memiliki hak untuk menyetujui koreksi ini.');

        $action->execute($correction, $user);

        return redirect()->route('attendance.corrections.show', $correction->uuid)
            ->with('success', 'Permohonan koreksi absensi berhasil disetujui dan catatan kehadiran telah diperbarui.');
    }

    public function reject(
        AttendanceCorrection $correction,
        Request $request,
        RejectAttendanceCorrectionAction $action
    ): RedirectResponse {
        $user = $request->user();
        $employee = $user->employee;

        $isManager = $employee && $correction->employee->manager_id === $employee->id;
        $isHrOrAdmin = $user->hasRole('super_admin') || $user->hasRole('hr_admin') || $user->can('attendance.manage');

        abort_unless($isManager || $isHrOrAdmin, 403, 'Anda tidak memiliki hak untuk menolak koreksi ini.');

        $request->validate([
            'rejection_reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'rejection_reason.required' => 'Alasan penolakan wajib diisi.',
            'rejection_reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($correction, $user, $request->input('rejection_reason'));

        return redirect()->route('attendance.corrections.show', $correction->uuid)
            ->with('success', 'Permohonan koreksi absensi telah ditolak.');
    }
}
