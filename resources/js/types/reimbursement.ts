export interface ReimbursementTypeItem {
    id: number;
    code: string;
    name: string;
    description: string | null;
    max_amount_per_claim: number | null;
    requires_receipt: boolean;
}

export interface MyClaimItem {
    id: number;
    uuid: string;
    type_name: string;
    type_code: string;
    claim_date: string;
    amount: number;
    description: string;
    status:
        'pending' | 'approved_by_manager' | 'approved' | 'rejected' | 'paid';
    status_label: string;
    has_receipt: boolean;
}

export interface PendingApprovalClaimItem {
    id: number;
    uuid: string;
    employee_name: string;
    position: string;
    type_name: string;
    claim_date: string;
    amount: number;
    status:
        'pending' | 'approved_by_manager' | 'approved' | 'rejected' | 'paid';
    status_label: string;
}

export interface ReimbursementStats {
    total_submitted_month: number;
    pending_count: number;
    total_paid_month: number;
}

export interface ClaimDetail {
    id: number;
    uuid: string;
    employee: {
        name: string;
        number: string;
        position: string;
        department: string;
        branch: string;
        bank_name: string | null;
        bank_account_no: string | null;
    };
    type_name: string;
    type_code: string;
    claim_date: string;
    amount: number;
    description: string;
    receipt_url: string | null;
    receipt_name: string | null;
    status:
        'pending' | 'approved_by_manager' | 'approved' | 'rejected' | 'paid';
    status_label: string;
    rejection_reason: string | null;
    manager_approver: string | null;
    manager_approved_at: string | null;
    finance_approver: string | null;
    finance_approved_at: string | null;
    paid_at: string | null;
    created_at: string;
}
