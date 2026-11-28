<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Announcement\Models\Announcement;
use App\Domain\Approval\Services\UnifiedApprovalService;
use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Organization\Models\Company;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Domain\Payroll\Models\Payslip;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request, UnifiedApprovalService $approvalService): Response
    {
        $user = $request->user();
        $employee = $user->employee;
        $today = Carbon::today();

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.view');
        $isManager = $user->hasRole('manager') || $user->can('leave.approve') || ($employee && $employee->subordinates()->exists());
        $canViewManagement = $isSuperAdmin || $isHrAdmin || $isManager;

        // 1. Data ESS (Employee Self-Service)
        $essData = null;
        if ($employee) {
            $attendance = Attendance::where('employee_id', $employee->id)
                ->whereDate('date', $today)
                ->first();

            $schedule = WorkSchedule::where('employee_id', $employee->id)
                ->whereDate('date', $today)
                ->with('shift')
                ->first();

            $leaveBalance = LeaveBalance::where('employee_id', $employee->id)
                ->where('year', $today->year)
                ->first();

            $latestPayslip = Payslip::where('employee_id', $employee->id)
                ->where('status', PayslipStatus::PUBLISHED)
                ->with('payrollPeriod')
                ->latest('id')
                ->first();

            $recentLeaves = LeaveRequest::where('employee_id', $employee->id)
                ->with('leaveType')
                ->latest('id')
                ->take(3)
                ->get()
                ->map(fn ($l) => [
                    'id' => $l->id,
                    'uuid' => $l->uuid,
                    'type_name' => $l->leaveType?->name ?? 'Cuti',
                    'start_date' => $l->start_date->format('d M Y'),
                    'end_date' => $l->end_date->format('d M Y'),
                    'duration_days' => $l->duration_days,
                    'status' => $l->status->value,
                    'status_label' => $l->status->label(),
                ]);

            $recentOvertimes = Overtime::where('employee_id', $employee->id)
                ->latest('date')
                ->take(3)
                ->get()
                ->map(fn ($o) => [
                    'id' => $o->id,
                    'uuid' => $o->uuid,
                    'date' => $o->date->format('d M Y'),
                    'duration_minutes' => $o->duration_minutes,
                    'calculated_amount' => (float) $o->calculated_amount,
                    'status' => $o->status->value,
                    'status_label' => $o->status->label(),
                ]);

            $essData = [
                'employee_name' => $employee->full_name,
                'employee_number' => $employee->employee_number,
                'position' => $employee->position?->name ?? 'Staf',
                'department' => $employee->department?->name ?? 'Divisi',
                'attendance_today' => [
                    'has_clocked_in' => (bool) $attendance?->clock_in_at,
                    'has_clocked_out' => (bool) $attendance?->clock_out_at,
                    'clock_in_time' => $attendance?->clock_in_at?->format('H:i'),
                    'clock_out_time' => $attendance?->clock_out_at?->format('H:i'),
                    'is_late' => $attendance?->status === AttendanceStatus::LATE,
                    'late_minutes' => $attendance?->late_minutes ?? 0,
                    'shift_name' => $schedule?->shift?->name ?? 'Shift Reguler Pagi',
                    'shift_hours' => $schedule?->shift ? ($schedule->shift->start_time.' - '.$schedule->shift->end_time) : '08:00 - 17:00',
                ],
                'leave_balance' => [
                    'allocated' => (float) ($leaveBalance?->allocated_days ?? 12),
                    'used' => (float) ($leaveBalance?->used_days ?? 0),
                    'remaining' => (float) ($leaveBalance?->remaining_days ?? 12),
                ],
                'latest_payslip' => $latestPayslip ? [
                    'uuid' => $latestPayslip->uuid,
                    'period_name' => $latestPayslip->payrollPeriod->name,
                    'payment_date' => $latestPayslip->payrollPeriod->payment_date->format('d M Y'),
                    'take_home_pay' => (float) $latestPayslip->take_home_pay,
                ] : null,
                'recent_leaves' => $recentLeaves,
                'recent_overtimes' => $recentOvertimes,
            ];
        }

        // 2. Data Manajemen (HRIS Command Center & Approval Inbox)
        $managementData = null;
        if ($canViewManagement) {
            $companyId = $employee?->company_id ?? Company::first()?->id;

            $totalEmployees = Employee::where('company_id', $companyId)
                ->where('status', EmployeeStatus::ACTIVE)
                ->count();

            $totalPresent = Attendance::whereHas('employee', fn ($q) => $q->where('company_id', $companyId))
                ->whereDate('date', $today)
                ->whereIn('status', [AttendanceStatus::PRESENT, AttendanceStatus::LATE])
                ->count();

            $totalLate = Attendance::whereHas('employee', fn ($q) => $q->where('company_id', $companyId))
                ->whereDate('date', $today)
                ->where('status', AttendanceStatus::LATE)
                ->count();

            $totalOnLeave = Attendance::whereHas('employee', fn ($q) => $q->where('company_id', $companyId))
                ->whereDate('date', $today)
                ->where('status', AttendanceStatus::LEAVE)
                ->count();

            // Inbox Pending Cuti
            $pendingLeavesQuery = LeaveRequest::query()->with(['employee.position', 'leaveType']);
            if ($isSuperAdmin || $isHrAdmin) {
                $pendingLeavesQuery->whereIn('status', [LeaveRequestStatus::PENDING, LeaveRequestStatus::APPROVED_BY_MANAGER]);
            } else {
                $pendingLeavesQuery->where('status', LeaveRequestStatus::PENDING)
                    ->whereHas('employee', fn ($q) => $q->where('manager_id', $employee?->id));
            }
            $pendingLeaves = $pendingLeavesQuery->latest('id')->take(5)->get()->map(fn ($l) => [
                'id' => $l->id,
                'uuid' => $l->uuid,
                'employee_name' => $l->employee->full_name,
                'position' => $l->employee->position?->name ?? 'Staff',
                'type_name' => $l->leaveType?->name ?? 'Cuti',
                'start_date' => $l->start_date->format('d M Y'),
                'duration_days' => $l->duration_days,
                'status_label' => $l->status->label(),
            ]);

            // Inbox Pending Lembur
            $pendingOvertimesQuery = Overtime::query()->with(['employee.position'])->where('status', OvertimeStatus::PENDING);
            if (! ($isSuperAdmin || $isHrAdmin)) {
                $pendingOvertimesQuery->whereHas('employee', fn ($q) => $q->where('manager_id', $employee?->id));
            }
            $pendingOvertimes = $pendingOvertimesQuery->latest('date')->take(5)->get()->map(fn ($o) => [
                'id' => $o->id,
                'uuid' => $o->uuid,
                'employee_name' => $o->employee->full_name,
                'position' => $o->employee->position?->name ?? 'Staff',
                'date' => $o->date->format('d M Y'),
                'duration_minutes' => $o->duration_minutes,
                'calculated_amount' => (float) $o->calculated_amount,
                'reason' => $o->reason,
            ]);

            // Siklus Penggajian Terkini
            $currentPayroll = PayrollPeriod::where('company_id', $companyId)->latest('start_date')->first();

            $managementData = [
                'total_employees' => $totalEmployees,
                'today_stats' => [
                    'present' => $totalPresent,
                    'late' => $totalLate,
                    'on_leave' => $totalOnLeave,
                    'not_checked_in' => max(0, $totalEmployees - $totalPresent - $totalOnLeave),
                    'attendance_rate' => $totalEmployees > 0 ? round(($totalPresent / $totalEmployees) * 100, 1) : 0,
                ],
                'pending_leaves_count' => $pendingLeavesQuery->count(),
                'pending_overtimes_count' => $pendingOvertimesQuery->count(),
                'total_pending_approvals' => $approvalService->countPendingApprovals($user),
                'pending_leaves' => $pendingLeaves,
                'pending_overtimes' => $pendingOvertimes,
                'current_payroll' => $currentPayroll ? [
                    'id' => $currentPayroll->id,
                    'name' => $currentPayroll->name,
                    'payment_date' => $currentPayroll->payment_date->format('d M Y'),
                    'status_label' => $currentPayroll->status->label(),
                    'total_take_home_pay' => (float) $currentPayroll->total_take_home_pay,
                    'is_locked' => $currentPayroll->isLocked(),
                ] : null,
            ];
        }

        // Pengumuman Aktif untuk Seluruh Pengguna
        $announcements = Announcement::active()
            ->forUser($user)
            ->with(['author'])
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->take(4)
            ->get()
            ->map(fn (Announcement $a) => [
                'id' => $a->id,
                'uuid' => $a->uuid,
                'title' => $a->title,
                'content_snippet' => Str::limit(strip_tags($a->content), 120),
                'category' => $a->category->value,
                'category_label' => $a->category->label(),
                'is_pinned' => $a->is_pinned,
                'published_at' => $a->published_at?->format('d M Y'),
                'is_read' => $a->isReadBy($user),
            ]);

        return Inertia::render('Dashboard', [
            'canViewManagement' => $canViewManagement,
            'userRole' => $isSuperAdmin ? 'Super Admin' : ($isHrAdmin ? 'HR Administrator' : ($isManager ? 'Manager' : 'Karyawan')),
            'ess' => $essData,
            'management' => $managementData,
            'announcements' => $announcements,
            'currentDateFormatted' => $today->locale('id')->isoFormat('dddd, D MMMM Y'),
        ]);
    }
}
