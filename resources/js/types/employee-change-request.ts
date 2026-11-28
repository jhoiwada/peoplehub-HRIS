export type ChangeRequestStatusValue = 'pending' | 'approved' | 'rejected';

export interface ChangeRequestSummary {
    id: number;
    uuid: string;
    status: ChangeRequestStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'danger';
    changed_fields: string;
    reason: string | null;
    created_at: string;
    employee_name?: string;
    employee_number?: string;
    department?: string;
    position?: string;
}

export interface ChangeRequestDetail {
    id: number;
    uuid: string;
    status: ChangeRequestStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'danger';
    reason: string | null;
    reject_reason: string | null;
    reviewer_name: string | null;
    reviewed_at: string | null;
    created_at: string;
    current_data: Record<string, string | null>;
    proposed_data: Record<string, string | null>;
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    };
}

export interface EmployeeProfileFormData {
    full_name: string;
    employee_number: string;
    phone: string;
    email_personal: string;
    address_domicile: string;
    address_ktp: string;
    bank_name: string;
    bank_account_no: string;
    bank_account_name: string;
}
