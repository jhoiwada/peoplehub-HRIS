export type ToilLedgerType = 'credit' | 'debit' | 'expired' | 'adjustment';
export type ToilRequestStatus =
    'pending' | 'approved' | 'rejected' | 'cancelled';
export type ToilDurationType = 'full_day' | 'half_day' | 'custom_hours';

export interface ToilBalanceData {
    balance_hours: number;
    total_earned_hours: number;
    total_used_hours: number;
    total_expired_hours: number;
    estimated_days: number;
}

export interface ToilLedgerItem {
    id: number;
    uuid: string;
    type: ToilLedgerType;
    type_label: string;
    hours: number;
    balance_after: number;
    effective_date: string;
    formatted_effective_date: string;
    expires_at: string | null;
    formatted_expires_at: string | null;
    notes: string | null;
    created_at: string;
}

export interface ToilRequestItem {
    id: number;
    uuid: string;
    date: string;
    formatted_date: string;
    duration_type: ToilDurationType;
    duration_label: string;
    hours_requested: number;
    start_time: string | null;
    end_time: string | null;
    reason: string;
    status: ToilRequestStatus;
    status_label: string;
    status_color: string;
    rejection_reason: string | null;
    approved_by_name: string | null;
    approved_at: string | null;
    created_at: string;
}

export interface ToilApprovalItem {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department: string;
    position: string;
    date: string;
    formatted_date: string;
    duration_type: ToilDurationType;
    duration_label: string;
    hours_requested: number;
    start_time: string | null;
    end_time: string | null;
    reason: string;
    status: string;
    status_label: string;
    created_at: string;
}

export interface ToilPageProps {
    balance: ToilBalanceData;
    ledgers: ToilLedgerItem[];
    personalRequests: ToilRequestItem[];
    pendingApprovals: ToilApprovalItem[];
    canApprove: boolean;
}
