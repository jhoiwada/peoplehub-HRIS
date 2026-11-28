export type ContractStatusType =
    'active' | 'renewed' | 'promoted' | 'completed' | 'terminated';

export type ContractUrgencyType = 'critical' | 'warning' | 'notice' | 'safe';

export interface ContractSummary {
    id: number;
    uuid: string;
    contract_number: string;
    contract_type_label: string;
    sequence_number: number;
    start_date: string;
    end_date: string;
    base_salary: number;
    status: ContractStatusType;
    status_label: string;
    status_variant: 'neutral' | 'success' | 'info' | 'danger';
    days_remaining: number | null;
    urgency: ContractUrgencyType;
    estimated_compensation: number;
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department_name: string;
        position_name?: string | null;
    };
}

export interface ContractDetail {
    id: number;
    uuid: string;
    contract_number: string;
    contract_type: string;
    contract_type_label: string;
    sequence_number: number;
    start_date: string;
    end_date: string;
    raw_start_date: string;
    raw_end_date?: string | null;
    base_salary: number;
    status: ContractStatusType;
    status_label: string;
    status_variant: 'neutral' | 'success' | 'info' | 'danger';
    days_remaining: number | null;
    urgency: ContractUrgencyType;
    estimated_compensation: number;
    compensation_amount?: number | null;
    notes?: string | null;
    is_active: boolean;
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department_name: string;
        position_name?: string | null;
        join_date?: string | null;
    };
}

export interface ContractHistoryItem {
    id: number;
    uuid: string;
    contract_number: string;
    contract_type_label: string;
    start_date: string;
    end_date: string;
    status_label: string;
    status_variant: 'neutral' | 'success' | 'info' | 'danger';
}
