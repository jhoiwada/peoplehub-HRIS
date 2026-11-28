export interface PersonalOvertime {
    id: number;
    uuid: string;
    date: string;
    formatted_date: string;
    day_name: string;
    start_time: string;
    end_time: string;
    duration_hours: number;
    multiplier_hours: number;
    is_holiday: boolean;
    compensation_label: string;
    reason: string;
    status: string;
    status_label: string;
    rejection_reason: string | null;
    created_at: string;
}

export interface PendingOvertime {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department: string;
    date: string;
    formatted_date: string;
    start_time: string;
    end_time: string;
    duration_hours: number;
    multiplier_hours: number;
    is_holiday: boolean;
    reason: string;
    created_at: string;
}

export interface MonthlyOvertimeStats {
    total_hours: number;
    total_multiplier_hours: number;
    approved_count: number;
}

export interface OvertimeIndexProps {
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
    } | null;
    personalOvertimes: PersonalOvertime[];
    monthlyStats: MonthlyOvertimeStats;
    pendingApprovals: PendingOvertime[];
    canApprove: boolean;
}

export interface OvertimeShowDetail {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department: string;
    position: string;
    date: string;
    formatted_date: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    duration_hours: number;
    multiplier_hours: number;
    is_holiday: boolean;
    compensation_label: string;
    reason: string;
    status: string;
    status_label: string;
    rejection_reason: string | null;
    approved_by_name: string | null;
    approved_at: string | null;
    created_at: string;
}

export interface OvertimeShowProps {
    overtime: OvertimeShowDetail;
    canApprove: boolean;
}
