export type WarningLevelType = 'verbal_warning' | 'sp_1' | 'sp_2' | 'sp_3';
export type ViolationCategoryType =
    'attendance' | 'conduct' | 'performance' | 'compliance' | 'other';
export type DisciplinaryStatusType = 'active' | 'expired' | 'revoked';

export interface DisciplinarySummary {
    id: number;
    uuid: string;
    warning_letter_number: string;
    warning_level: WarningLevelType;
    warning_level_label: string;
    warning_level_variant: 'neutral' | 'warning' | 'danger';
    violation_category: ViolationCategoryType;
    violation_category_label: string;
    incident_date: string;
    issued_date: string;
    valid_until: string;
    subject: string;
    status: DisciplinaryStatusType;
    status_label: string;
    status_variant: 'neutral' | 'warning' | 'danger';
    is_acknowledged: boolean;
    acknowledged_at?: string | null;
    employee?: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    } | null;
}

export interface DisciplinaryDetail {
    id: number;
    uuid: string;
    warning_letter_number: string;
    warning_level: WarningLevelType;
    warning_level_label: string;
    warning_level_variant: 'neutral' | 'warning' | 'danger';
    violation_category: ViolationCategoryType;
    violation_category_label: string;
    incident_date: string;
    issued_date: string;
    valid_until: string;
    subject: string;
    description: string;
    improvement_plan?: string | null;
    status: DisciplinaryStatusType;
    status_label: string;
    status_variant: 'neutral' | 'warning' | 'danger';
    is_acknowledged: boolean;
    acknowledged_at?: string | null;
    employee_notes?: string | null;
    revoked_at?: string | null;
    revocation_reason?: string | null;
    company: {
        name: string;
        legal_name: string;
        address: string;
    };
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
        join_date?: string | null;
    };
    issuer: {
        name: string;
        email: string;
    };
}
