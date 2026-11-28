<?php

declare(strict_types=1);

namespace App\Domain\Approval\Services;

use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\ShiftSwapStatus;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Domain\Attendance\Models\ShiftSwapRequest;
use App\Domain\Employee\Enums\ChangeRequestStatus;
use App\Domain\Employee\Models\EmployeeChangeRequest;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Models\ToilRequest;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Models\EmployeeTraining;
use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class UnifiedApprovalService
{
    public function canApprove(User $user): bool
    {
        if ($user->hasAnyRole(['super_admin', 'hr_admin', 'manager', 'payroll_officer']) || $user->can('leave.approve') || $user->can('attendance.manage')) {
            return true;
        }

        return (bool) $user->employee?->subordinates()->exists();
    }

    public function countPendingApprovals(User $user): int
    {
        $ctx = $this->resolveAuthorityContext($user);
        if (! $ctx['canApprove']) {
            return 0;
        }

        $total = 0;
        $total += $this->leavePendingQuery($ctx)->count();
        $total += $this->overtimePendingQuery($ctx)->count();
        $total += $this->correctionPendingQuery($ctx)->count();
        $total += $this->reimbursementPendingQuery($ctx)->count();
        $total += $this->businessTripPendingQuery($ctx)->count();
        $total += $this->toilPendingQuery($ctx)->count();
        $total += $this->shiftSwapPendingQuery($ctx)->count();
        $total += $this->trainingPendingQuery($ctx)->count();

        if ($ctx['isHrOrSuper']) {
            $total += EmploymentLetter::where('status', LetterStatus::PENDING)->count();
            $total += EmployeeChangeRequest::where('status', ChangeRequestStatus::PENDING)->count();
        }

        return $total;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function getPendingApprovals(User $user): array
    {
        $ctx = $this->resolveAuthorityContext($user);
        if (! $ctx['canApprove']) {
            return [];
        }

        $items = [];

        foreach ($this->leavePendingQuery($ctx)->with(['employee.department', 'leaveType'])->latest('id')->limit(30)->get() as $leave) {
            $items[] = [
                'id' => 'leave-'.$leave->uuid,
                'uuid' => $leave->uuid,
                'category' => 'leave',
                'category_label' => 'Cuti & Izin',
                'employee_name' => $leave->employee?->full_name ?? '-',
                'employee_number' => $leave->employee?->employee_number ?? '-',
                'department' => $leave->employee?->department?->name ?? '-',
                'title' => ($leave->leaveType?->name ?? 'Cuti').' ('.$leave->total_days.' hari)',
                'subtitle' => $leave->start_date->format('d M Y').' s.d. '.$leave->end_date->format('d M Y').' | '.$leave->reason,
                'submitted_at' => $leave->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $leave->created_at?->timestamp ?? 0,
                'status_label' => $leave->status->label(),
                'approve_route' => route('leave.approve', $leave->uuid),
                'reject_route' => route('leave.reject', $leave->uuid),
                'reject_field' => 'reason',
                'detail_route' => route('leave.show', $leave->uuid),
            ];
        }

        foreach ($this->overtimePendingQuery($ctx)->with('employee.department')->latest('id')->limit(30)->get() as $ot) {
            $hours = round($ot->duration_minutes / 60, 1);
            $items[] = [
                'id' => 'overtime-'.$ot->uuid,
                'uuid' => $ot->uuid,
                'category' => 'overtime',
                'category_label' => 'Lembur',
                'employee_name' => $ot->employee?->full_name ?? '-',
                'employee_number' => $ot->employee?->employee_number ?? '-',
                'department' => $ot->employee?->department?->name ?? '-',
                'title' => 'Lembur '.$hours.' jam ('.$ot->date->format('d M Y').')',
                'subtitle' => $ot->start_time.' - '.$ot->end_time.' | '.$ot->reason,
                'submitted_at' => $ot->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $ot->created_at?->timestamp ?? 0,
                'status_label' => $ot->status->label(),
                'approve_route' => route('overtime.approve', $ot->uuid),
                'reject_route' => route('overtime.reject', $ot->uuid),
                'reject_field' => 'reason',
                'detail_route' => route('overtime.show', $ot->uuid),
            ];
        }

        foreach ($this->correctionPendingQuery($ctx)->with('employee.department')->latest('id')->limit(30)->get() as $corr) {
            $items[] = [
                'id' => 'correction-'.$corr->uuid,
                'uuid' => $corr->uuid,
                'category' => 'correction',
                'category_label' => 'Koreksi Presensi',
                'employee_name' => $corr->employee?->full_name ?? '-',
                'employee_number' => $corr->employee?->employee_number ?? '-',
                'department' => $corr->employee?->department?->name ?? '-',
                'title' => 'Koreksi Kehadiran '.$corr->date->format('d M Y'),
                'subtitle' => $corr->reason,
                'submitted_at' => $corr->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $corr->created_at?->timestamp ?? 0,
                'status_label' => $corr->status->label(),
                'approve_route' => route('attendance.corrections.approve', $corr->uuid),
                'reject_route' => route('attendance.corrections.reject', $corr->uuid),
                'reject_field' => 'rejection_reason',
                'detail_route' => route('attendance.corrections.show', $corr->uuid),
            ];
        }

        foreach ($this->reimbursementPendingQuery($ctx)->with(['employee.department', 'reimbursementType'])->latest('id')->limit(30)->get() as $rmb) {
            $amount = 'Rp '.number_format((float) $rmb->amount, 0, ',', '.');
            $items[] = [
                'id' => 'reimbursement-'.$rmb->uuid,
                'uuid' => $rmb->uuid,
                'category' => 'reimbursement',
                'category_label' => 'Klaim Biaya',
                'employee_name' => $rmb->employee?->full_name ?? '-',
                'employee_number' => $rmb->employee?->employee_number ?? '-',
                'department' => $rmb->employee?->department?->name ?? '-',
                'title' => ($rmb->reimbursementType?->name ?? 'Klaim').' ('.$amount.')',
                'subtitle' => $rmb->claim_date->format('d M Y').' | '.$rmb->description,
                'submitted_at' => $rmb->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $rmb->created_at?->timestamp ?? 0,
                'status_label' => $rmb->status->label(),
                'approve_route' => route('reimbursement.approve', $rmb->uuid),
                'reject_route' => route('reimbursement.reject', $rmb->uuid),
                'reject_field' => 'rejection_reason',
                'detail_route' => route('reimbursement.show', $rmb->uuid),
            ];
        }

        foreach ($this->businessTripPendingQuery($ctx)->with('employee.department')->latest('id')->limit(30)->get() as $trip) {
            $approveRoute = $trip->status === BusinessTripStatus::PENDING_HR_FINANCE
                ? route('business-trips.approve-finance', $trip->uuid)
                : route('business-trips.approve-manager', $trip->uuid);

            $items[] = [
                'id' => 'trip-'.$trip->uuid,
                'uuid' => $trip->uuid,
                'category' => 'business_trip',
                'category_label' => 'Perjalanan Dinas',
                'employee_name' => $trip->employee?->full_name ?? '-',
                'employee_number' => $trip->employee?->employee_number ?? '-',
                'department' => $trip->employee?->department?->name ?? '-',
                'title' => $trip->title.' ('.$trip->origin.' -> '.$trip->destination.')',
                'subtitle' => $trip->departure_date->format('d M').' - '.$trip->return_date->format('d M Y').' | '.$trip->purpose,
                'submitted_at' => $trip->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $trip->created_at?->timestamp ?? 0,
                'status_label' => $trip->status->label(),
                'approve_route' => $approveRoute,
                'reject_route' => route('business-trips.reject', $trip->uuid),
                'reject_field' => 'reason',
                'detail_route' => route('business-trips.show', $trip->uuid),
            ];
        }

        foreach ($this->toilPendingQuery($ctx)->with('employee.department')->latest('id')->limit(20)->get() as $toil) {
            $items[] = [
                'id' => 'toil-'.$toil->uuid,
                'uuid' => $toil->uuid,
                'category' => 'toil',
                'category_label' => 'Istirahat TOIL',
                'employee_name' => $toil->employee?->full_name ?? '-',
                'employee_number' => $toil->employee?->employee_number ?? '-',
                'department' => $toil->employee?->department?->name ?? '-',
                'title' => 'Tukar TOIL '.$toil->hours_requested.' jam ('.$toil->date->format('d M Y').')',
                'subtitle' => $toil->reason,
                'submitted_at' => $toil->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $toil->created_at?->timestamp ?? 0,
                'status_label' => $toil->status->label(),
                'approve_route' => route('overtime.toil.approve', $toil->uuid),
                'reject_route' => route('overtime.toil.reject', $toil->uuid),
                'reject_field' => 'reason',
                'detail_route' => route('overtime.toil.index'),
            ];
        }

        foreach ($this->shiftSwapPendingQuery($ctx)->with('requester.department')->latest('id')->limit(20)->get() as $swap) {
            $items[] = [
                'id' => 'swap-'.$swap->uuid,
                'uuid' => $swap->uuid,
                'category' => 'shift_swap',
                'category_label' => 'Tukar Shift',
                'employee_name' => $swap->requester?->full_name ?? '-',
                'employee_number' => $swap->requester?->employee_number ?? '-',
                'department' => $swap->requester?->department?->name ?? '-',
                'title' => 'Permohonan Tukar Shift Kerja',
                'subtitle' => $swap->reason,
                'submitted_at' => $swap->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $swap->created_at?->timestamp ?? 0,
                'status_label' => $swap->status->label(),
                'approve_route' => route('attendance.roster.swap.approve', $swap->uuid),
                'reject_route' => route('attendance.roster.swap.reject', $swap->uuid),
                'reject_field' => 'reason',
                'detail_route' => route('attendance.roster.index'),
            ];
        }

        foreach ($this->trainingPendingQuery($ctx)->with('employee.department')->latest('id')->limit(20)->get() as $training) {
            $items[] = [
                'id' => 'training-'.$training->uuid,
                'uuid' => $training->uuid,
                'category' => 'training',
                'category_label' => 'Pelatihan',
                'employee_name' => $training->employee?->full_name ?? '-',
                'employee_number' => $training->employee?->employee_number ?? '-',
                'department' => $training->employee?->department?->name ?? '-',
                'title' => $training->title.' ('.$training->provider.')',
                'subtitle' => ($training->start_date?->format('d M Y') ?? '-').' | '.$training->location,
                'submitted_at' => $training->created_at?->format('d M Y H:i') ?? '-',
                'sort_ts' => $training->created_at?->timestamp ?? 0,
                'status_label' => $training->status->label(),
                'approve_route' => route('trainings.approve', $training->uuid),
                'reject_route' => route('trainings.reject', $training->uuid),
                'reject_field' => 'rejection_reason',
                'detail_route' => route('trainings.show', $training->uuid),
            ];
        }

        if ($ctx['isHrOrSuper']) {
            foreach (EmploymentLetter::where('status', LetterStatus::PENDING)->with('employee.department')->latest('id')->limit(20)->get() as $letter) {
                $items[] = [
                    'id' => 'letter-'.$letter->uuid,
                    'uuid' => $letter->uuid,
                    'category' => 'letter',
                    'category_label' => 'Surat Kerja',
                    'employee_name' => $letter->employee?->full_name ?? '-',
                    'employee_number' => $letter->employee?->employee_number ?? '-',
                    'department' => $letter->employee?->department?->name ?? '-',
                    'title' => $letter->letter_type->label(),
                    'subtitle' => $letter->purpose,
                    'submitted_at' => $letter->created_at?->format('d M Y H:i') ?? '-',
                    'sort_ts' => $letter->created_at?->timestamp ?? 0,
                    'status_label' => $letter->status->label(),
                    'approve_route' => route('employment-letters.approve', $letter->uuid),
                    'reject_route' => route('employment-letters.reject', $letter->uuid),
                    'reject_field' => 'reason',
                    'detail_route' => route('employment-letters.show', $letter->uuid),
                ];
            }

            foreach (EmployeeChangeRequest::where('status', ChangeRequestStatus::PENDING)->with('employee.department')->latest('id')->limit(20)->get() as $chg) {
                $items[] = [
                    'id' => 'change-'.$chg->uuid,
                    'uuid' => $chg->uuid,
                    'category' => 'change_request',
                    'category_label' => 'Ubah Data Profil',
                    'employee_name' => $chg->employee?->full_name ?? '-',
                    'employee_number' => $chg->employee?->employee_number ?? '-',
                    'department' => $chg->employee?->department?->name ?? '-',
                    'title' => 'Permohonan Pembaruan Data Mandiri',
                    'subtitle' => $chg->reason,
                    'submitted_at' => $chg->created_at?->format('d M Y H:i') ?? '-',
                    'sort_ts' => $chg->created_at?->timestamp ?? 0,
                    'status_label' => $chg->status->label(),
                    'approve_route' => route('profile.change-requests.approve', $chg->uuid),
                    'reject_route' => route('profile.change-requests.reject', $chg->uuid),
                    'reject_field' => 'reject_reason',
                    'detail_route' => route('profile.change-requests.show', $chg->uuid),
                ];
            }
        }

        usort($items, fn (array $a, array $b) => $b['sort_ts'] <=> $a['sort_ts']);

        return $items;
    }

    /**
     * Unified list of the logged-in employee's own recent submissions across modules.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getMySubmissions(User $user): array
    {
        $employeeId = $user->employee?->id;
        if (! $employeeId) {
            return [];
        }

        $items = [];

        foreach (LeaveRequest::where('employee_id', $employeeId)->with('leaveType')->latest('id')->limit(10)->get() as $leave) {
            $items[] = [
                'id' => 'my-leave-'.$leave->uuid,
                'category_label' => 'Cuti & Izin',
                'title' => ($leave->leaveType?->name ?? 'Cuti').' ('.$leave->total_days.' hari)',
                'subtitle' => $leave->start_date->format('d M Y').' s.d. '.$leave->end_date->format('d M Y'),
                'status' => $leave->status->value,
                'status_label' => $leave->status->label(),
                'submitted_at' => $leave->created_at?->format('d M Y') ?? '-',
                'sort_ts' => $leave->created_at?->timestamp ?? 0,
                'detail_route' => route('leave.show', $leave->uuid),
            ];
        }

        foreach (Overtime::where('employee_id', $employeeId)->latest('id')->limit(10)->get() as $ot) {
            $items[] = [
                'id' => 'my-ot-'.$ot->uuid,
                'category_label' => 'Lembur',
                'title' => 'Lembur '.round($ot->duration_minutes / 60, 1).' jam',
                'subtitle' => $ot->date->format('d M Y').' | '.$ot->reason,
                'status' => $ot->status->value,
                'status_label' => $ot->status->label(),
                'submitted_at' => $ot->created_at?->format('d M Y') ?? '-',
                'sort_ts' => $ot->created_at?->timestamp ?? 0,
                'detail_route' => route('overtime.show', $ot->uuid),
            ];
        }

        foreach (AttendanceCorrection::where('employee_id', $employeeId)->latest('id')->limit(10)->get() as $corr) {
            $items[] = [
                'id' => 'my-corr-'.$corr->uuid,
                'category_label' => 'Koreksi Presensi',
                'title' => 'Koreksi '.$corr->date->format('d M Y'),
                'subtitle' => $corr->reason,
                'status' => $corr->status->value,
                'status_label' => $corr->status->label(),
                'submitted_at' => $corr->created_at?->format('d M Y') ?? '-',
                'sort_ts' => $corr->created_at?->timestamp ?? 0,
                'detail_route' => route('attendance.corrections.show', $corr->uuid),
            ];
        }

        foreach (ReimbursementRequest::where('employee_id', $employeeId)->with('reimbursementType')->latest('id')->limit(10)->get() as $rmb) {
            $items[] = [
                'id' => 'my-rmb-'.$rmb->uuid,
                'category_label' => 'Klaim Biaya',
                'title' => ($rmb->reimbursementType?->name ?? 'Klaim').' (Rp '.number_format((float) $rmb->amount, 0, ',', '.').')',
                'subtitle' => $rmb->claim_date->format('d M Y').' | '.$rmb->description,
                'status' => $rmb->status->value,
                'status_label' => $rmb->status->label(),
                'submitted_at' => $rmb->created_at?->format('d M Y') ?? '-',
                'sort_ts' => $rmb->created_at?->timestamp ?? 0,
                'detail_route' => route('reimbursement.show', $rmb->uuid),
            ];
        }

        foreach (BusinessTrip::where('employee_id', $employeeId)->latest('id')->limit(10)->get() as $trip) {
            $items[] = [
                'id' => 'my-trip-'.$trip->uuid,
                'category_label' => 'Perjalanan Dinas',
                'title' => $trip->title,
                'subtitle' => $trip->origin.' -> '.$trip->destination,
                'status' => $trip->status->value,
                'status_label' => $trip->status->label(),
                'submitted_at' => $trip->created_at?->format('d M Y') ?? '-',
                'sort_ts' => $trip->created_at?->timestamp ?? 0,
                'detail_route' => route('business-trips.show', $trip->uuid),
            ];
        }

        usort($items, fn (array $a, array $b) => $b['sort_ts'] <=> $a['sort_ts']);

        return $items;
    }

    /**
     * @return array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}
     */
    private function resolveAuthorityContext(User $user): array
    {
        $isHrOrSuper = $user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');
        $isFinance = $user->hasAnyRole(['super_admin', 'payroll_officer']);
        $employeeId = $user->employee?->id;
        $hasSubordinates = (bool) $user->employee?->subordinates()->exists();
        $isManager = $user->hasRole('manager') || $user->can('leave.approve') || $hasSubordinates;

        return [
            'isHrOrSuper' => $isHrOrSuper,
            'isFinance' => $isFinance,
            'isManager' => $isManager,
            'employeeId' => $employeeId,
            'canApprove' => $isHrOrSuper || $isFinance || $isManager,
        ];
    }

    /**
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     * @return Builder<TModel>
     */
    private function scopeSubordinatesOrEmpty(Builder $query, array $ctx, string $relation = 'employee'): Builder
    {
        if (! $ctx['employeeId']) {
            return $query->whereRaw('1 = 0');
        }

        return $query->whereHas($relation, fn (Builder $q) => $q->where('manager_id', $ctx['employeeId']));
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function leavePendingQuery(array $ctx): Builder
    {
        $query = LeaveRequest::query();
        if ($ctx['isHrOrSuper']) {
            return $query->whereIn('status', [LeaveRequestStatus::PENDING, LeaveRequestStatus::APPROVED_BY_MANAGER]);
        }

        return $this->scopeSubordinatesOrEmpty($query->where('status', LeaveRequestStatus::PENDING), $ctx);
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function overtimePendingQuery(array $ctx): Builder
    {
        $query = Overtime::query()->where('status', OvertimeStatus::PENDING);
        if ($ctx['isHrOrSuper']) {
            return $query;
        }

        return $this->scopeSubordinatesOrEmpty($query, $ctx);
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function correctionPendingQuery(array $ctx): Builder
    {
        $query = AttendanceCorrection::query()->where('status', CorrectionStatus::PENDING);
        if ($ctx['isHrOrSuper']) {
            return $query;
        }

        return $this->scopeSubordinatesOrEmpty($query, $ctx);
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function reimbursementPendingQuery(array $ctx): Builder
    {
        $query = ReimbursementRequest::query();
        if ($ctx['isHrOrSuper'] || $ctx['isFinance']) {
            return $query->whereIn('status', [ReimbursementStatus::PENDING, ReimbursementStatus::APPROVED_BY_MANAGER]);
        }

        return $this->scopeSubordinatesOrEmpty($query->where('status', ReimbursementStatus::PENDING), $ctx);
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function businessTripPendingQuery(array $ctx): Builder
    {
        $query = BusinessTrip::query();
        if ($ctx['isHrOrSuper'] || $ctx['isFinance']) {
            return $query->whereIn('status', [BusinessTripStatus::PENDING_MANAGER, BusinessTripStatus::PENDING_HR_FINANCE]);
        }

        return $this->scopeSubordinatesOrEmpty($query->where('status', BusinessTripStatus::PENDING_MANAGER), $ctx);
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function toilPendingQuery(array $ctx): Builder
    {
        $query = ToilRequest::query()->where('status', ToilRequestStatus::PENDING);
        if ($ctx['isHrOrSuper']) {
            return $query;
        }

        return $this->scopeSubordinatesOrEmpty($query, $ctx);
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function shiftSwapPendingQuery(array $ctx): Builder
    {
        $query = ShiftSwapRequest::query()->where('status', ShiftSwapStatus::PENDING);
        if ($ctx['isHrOrSuper']) {
            return $query;
        }

        return $this->scopeSubordinatesOrEmpty($query, $ctx, 'requester');
    }

    /**
     * @param  array{isHrOrSuper: bool, isFinance: bool, isManager: bool, employeeId: int|null, canApprove: bool}  $ctx
     */
    private function trainingPendingQuery(array $ctx): Builder
    {
        $query = EmployeeTraining::query()->where('status', TrainingStatus::PENDING);
        if ($ctx['isHrOrSuper']) {
            return $query;
        }

        return $this->scopeSubordinatesOrEmpty($query, $ctx);
    }
}
