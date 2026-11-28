export interface ShiftItem {
    id: number;
    code: string;
    name: string;
    color: string;
    start_time: string;
    end_time: string;
    is_overnight: boolean;
    branch_id: number | null;
}

export interface WorkScheduleItem {
    id: number;
    date: string;
    formatted_date: string;
    day_name: string;
    is_off: boolean;
    shift: ShiftItem | null;
}

export interface RosterDaySchedule {
    id: number;
    is_off: boolean;
    shift: {
        id: number;
        code: string;
        name: string;
        color: string;
        start_time: string;
        end_time: string;
    } | null;
}

export interface RosterMatrixRow {
    id: number;
    name: string;
    employee_number: string;
    department: string;
    branch: string;
    days: Record<string, RosterDaySchedule | null>;
}

export interface ShiftSwapRequestItem {
    id: number;
    uuid: string;
    is_requester: boolean;
    requester_name: string;
    requester_date: string;
    requester_shift: string;
    target_name: string;
    target_date: string;
    target_shift: string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    status_label: string;
    status_color: string;
    rejection_reason: string | null;
    approved_by_name: string | null;
    approved_at: string | null;
    created_at: string;
}

export interface PendingSwapApprovalItem {
    id: number;
    uuid: string;
    requester_name: string;
    requester_number: string;
    requester_department: string;
    requester_date: string;
    requester_shift: string;
    target_name: string;
    target_number: string;
    target_department: string;
    target_date: string;
    target_shift: string;
    reason: string;
    status: string;
    status_label: string;
    created_at: string;
}

export interface DayColumn {
    day: number;
    date: string;
    day_name: string;
    is_weekend: boolean;
}

export interface ShiftRosterPageProps {
    branches: Array<{ id: number; name: string; code: string }>;
    departments: Array<{ id: number; name: string; code: string }>;
    shifts: ShiftItem[];
    currentMonth: string;
    monthLabel: string;
    days: DayColumn[];
    rosterMatrix: RosterMatrixRow[];
    personalSchedules: WorkScheduleItem[];
    personalSwapRequests: ShiftSwapRequestItem[];
    pendingApprovals: PendingSwapApprovalItem[];
    canManageRoster: boolean;
    canApproveSwap: boolean;
    filters: {
        branch_id: number | null;
        department_id: number | null;
        month: string;
    };
}
