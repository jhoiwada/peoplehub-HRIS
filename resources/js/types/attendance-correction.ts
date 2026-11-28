export type CorrectionType = 'clock_in' | 'clock_out' | 'both';
export type CorrectionStatus = 'pending' | 'approved' | 'rejected';

export interface CorrectionItem {
    id: number;
    uuid: string;
    employee_name?: string;
    employee_number?: string;
    department?: string;
    position?: string;
    date: string;
    correction_type: CorrectionType;
    correction_type_label: string;
    requested_clock_in: string | null;
    requested_clock_out: string | null;
    current_clock_in?: string | null;
    current_clock_out?: string | null;
    reason: string;
    has_attachment?: boolean;
    attachment_url?: string | null;
    status: CorrectionStatus;
    status_label: string;
    approved_by_name?: string | null;
    approved_at?: string | null;
    rejection_reason?: string | null;
    created_at: string;
}

export interface TypeOption {
    value: string;
    label: string;
}

export interface ExistingAttendanceInfo {
    id: number;
    clock_in_at: string | null;
    clock_out_at: string | null;
    shift_name: string;
}
