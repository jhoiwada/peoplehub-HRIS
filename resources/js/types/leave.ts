export interface LeaveBalanceItem {
    id: number;
    leave_type_name: string;
    leave_type_code: string;
    year: number;
    allocated_days: number;
    used_days: number;
    remaining_days: number;
}

export interface PersonalLeaveRequest {
    id: number;
    uuid: string;
    leave_type_name: string;
    start_date: string;
    end_date: string;
    formatted_period: string;
    total_days: number;
    reason: string;
    status: string;
    status_label: string;
    has_attachment: boolean;
    rejection_reason: string | null;
    created_at: string;
}

export interface PendingApprovalRequest {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department: string;
    leave_type_name: string;
    start_date: string;
    end_date: string;
    formatted_period: string;
    total_days: number;
    reason: string;
    status: string;
    status_label: string;
    created_at: string;
}

export interface LeaveIndexProps {
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
    } | null;
    balances: LeaveBalanceItem[];
    personalRequests: PersonalLeaveRequest[];
    pendingApprovals: PendingApprovalRequest[];
    canApprove: boolean;
    currentYear: number;
}

export interface LeaveTypeItem {
    id: number;
    code: string;
    name: string;
    days_allowed: number;
    is_paid: boolean;
    requires_attachment: boolean;
    deducts_annual_balance: boolean;
}

export interface LeaveCreateProps {
    leaveTypes: LeaveTypeItem[];
    annualBalance: {
        allocated_days: number;
        used_days: number;
        remaining_days: number;
    } | null;
}

export interface ApprovalActionItem {
    id: number;
    user_name: string;
    action: string;
    action_label: string;
    comments: string | null;
    created_at: string;
}

export interface LeaveShowDetail {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department: string;
    position: string;
    leave_type_name: string;
    start_date: string;
    end_date: string;
    formatted_period: string;
    total_days: number;
    reason: string;
    attachment_url: string | null;
    status: string;
    status_label: string;
    rejection_reason: string | null;
    created_at: string;
    approval_actions: ApprovalActionItem[];
}

export interface LeaveShowProps {
    leaveRequest: LeaveShowDetail;
    canApprove: boolean;
}
