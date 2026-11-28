import { ReactNode } from 'react';

export interface EssAttendanceToday {
    has_clocked_in: boolean;
    has_clocked_out: boolean;
    clock_in_time: string | null;
    clock_out_time: string | null;
    is_late: boolean;
    late_minutes: number;
    shift_name: string;
    shift_hours: string;
}

export interface EssLeaveBalance {
    allocated: number;
    used: number;
    remaining: number;
}

export interface EssLatestPayslip {
    uuid: string;
    period_name: string;
    payment_date: string;
    take_home_pay: number;
}

export interface EssRecentLeave {
    id: number;
    uuid: string;
    type_name: string;
    start_date: string;
    end_date: string;
    duration_days: number;
    status: string;
    status_label: string;
}

export interface EssRecentOvertime {
    id: number;
    uuid: string;
    date: string;
    duration_minutes: number;
    calculated_amount: number;
    status: string;
    status_label: string;
}

export interface EssData {
    employee_name: string;
    employee_number: string;
    position: string;
    department: string;
    attendance_today: EssAttendanceToday;
    leave_balance: EssLeaveBalance;
    latest_payslip: EssLatestPayslip | null;
    recent_leaves: EssRecentLeave[];
    recent_overtimes: EssRecentOvertime[];
}

export interface PendingLeaveItem {
    id: number;
    uuid: string;
    employee_name: string;
    position: string;
    type_name: string;
    start_date: string;
    duration_days: number;
    status_label: string;
}

export interface PendingOvertimeItem {
    id: number;
    uuid: string;
    employee_name: string;
    position: string;
    date: string;
    duration_minutes: number;
    calculated_amount: number;
    reason: string;
}

export interface CurrentPayrollItem {
    id: number;
    name: string;
    payment_date: string;
    status_label: string;
    total_take_home_pay: number;
    is_locked: boolean;
}

export interface DashboardAnnouncement {
    id: number;
    uuid: string;
    title: string;
    content_snippet: string;
    category: string;
    category_label: string;
    is_pinned: boolean;
    published_at: string | null;
    is_read: boolean;
}

export interface ManagementData {
    total_employees: number;
    today_stats: {
        present: number;
        late: number;
        on_leave: number;
        not_checked_in?: number;
        attendance_rate: number;
    };
    pending_leaves_count: number;
    pending_overtimes_count: number;
    total_pending_approvals?: number;
    pending_leaves: PendingLeaveItem[];
    pending_overtimes: PendingOvertimeItem[];
    current_payroll: CurrentPayrollItem | null;
}

export interface DashboardProps {
    canViewManagement: boolean;
    userRole: string;
    ess: EssData | null;
    management: ManagementData | null;
    announcements?: DashboardAnnouncement[];
    currentDateFormatted: string;
    header?: ReactNode;
}
