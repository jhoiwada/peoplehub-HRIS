export interface KpiItem {
    id: number;
    uuid: string;
    title: string;
    description?: string;
    weight: number;
    target?: string;
    achievement?: string;
    self_rating?: number;
    manager_rating?: number;
    comments?: string;
}

export interface AppraisalSummary {
    id: number;
    uuid: string;
    period_name: string;
    status: 'self_review' | 'manager_review' | 'completed';
    status_label: string;
    status_variant: 'warning' | 'info' | 'success';
    final_score?: number;
    final_grade?: 'A' | 'B' | 'C' | 'D';
    due_date?: string;
    manager_name?: string;
    employee?: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    };
}

export interface AppraisalDetail {
    id: number;
    uuid: string;
    status: 'self_review' | 'manager_review' | 'completed';
    status_label: string;
    status_variant: 'warning' | 'info' | 'success';
    self_score?: number;
    manager_score?: number;
    final_score?: number;
    final_grade?: 'A' | 'B' | 'C' | 'D';
    final_grade_label?: string;
    self_notes?: string;
    manager_notes?: string;
    completed_at?: string;
    created_at: string;
    period: {
        id: number;
        name: string;
        due_date: string;
    };
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    };
    manager?: {
        id: number;
        full_name: string;
        position: string;
    } | null;
    kpi_items: KpiItem[];
}
