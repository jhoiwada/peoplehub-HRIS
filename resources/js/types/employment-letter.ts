export type LetterTypeValue = 'active_employment' | 'experience_paklaring';
export type LetterStatusValue = 'pending' | 'approved' | 'rejected';

export interface LetterTypeOption {
    value: LetterTypeValue;
    label: string;
    code: string;
}

export interface SignerOption {
    id: number;
    name: string;
    position: string;
}

export interface LetterSummary {
    id: number;
    uuid: string;
    letter_type: LetterTypeValue;
    letter_type_label: string;
    letter_type_code: string;
    status: LetterStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'danger';
    purpose: string;
    letter_number: string | null;
    issued_at: string | null;
    created_at: string;
    employee_name?: string;
    employee_number?: string;
    department?: string;
    position?: string;
}

export interface LetterEmployee {
    id: number;
    full_name: string;
    employee_number: string;
    department: string;
    position: string;
    join_date: string;
    resign_date?: string | null;
    status: string;
}

export interface LetterDetail {
    id: number;
    uuid: string;
    company_name: string;
    letter_type: LetterTypeValue;
    letter_type_label: string;
    letter_type_code: string;
    status: LetterStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'danger';
    purpose: string;
    notes: string | null;
    letter_number: string | null;
    issued_at: string | null;
    issued_at_raw: string | null;
    signer_name: string;
    signer_position: string;
    signer_id: number | null;
    approver_name: string | null;
    approved_at: string | null;
    rejecter_name: string | null;
    rejected_at: string | null;
    rejection_reason: string | null;
    created_at: string;
    employee: LetterEmployee;
}

export interface LetterPrintData {
    uuid: string;
    letter_number: string;
    letter_type: LetterTypeValue;
    letter_type_label: string;
    purpose: string;
    notes: string | null;
    issued_date_formatted: string;
    company: {
        name: string;
        legal_name: string;
        address: string;
        phone: string;
        logo_url: string | null;
    };
    employee: {
        full_name: string;
        employee_number: string;
        national_id: string;
        department: string;
        position: string;
        branch: string;
        join_date_formatted: string;
        resign_date_formatted: string | null;
        is_active: boolean;
    };
    signer: {
        name: string;
        position: string;
    };
}
