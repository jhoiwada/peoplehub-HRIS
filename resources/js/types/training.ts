export interface TrainingSummary {
    id: number;
    uuid: string;
    title: string;
    training_type: 'internal' | 'external' | 'certification';
    training_type_label: string;
    provider: string;
    start_date: string;
    end_date: string;
    cost: number;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    status_label: string;
    status_variant: 'warning' | 'info' | 'danger' | 'success';
    is_expired: boolean;
    is_expiring_soon: boolean;
    certificate_no?: string | null;
    employee?: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    };
}

export interface TrainingDetail {
    id: number;
    uuid: string;
    title: string;
    training_type: 'internal' | 'external' | 'certification';
    training_type_label: string;
    provider: string;
    location: string;
    start_date: string;
    end_date: string;
    cost: number;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    status_label: string;
    status_variant: 'warning' | 'info' | 'danger' | 'success';
    rejection_reason?: string | null;
    certificate_no?: string | null;
    certificate_issued_at?: string | null;
    certificate_expires_at?: string | null;
    is_expired: boolean;
    is_expiring_soon: boolean;
    approver_name?: string | null;
    approved_at?: string | null;
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    };
}
