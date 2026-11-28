export type ChecklistTypeValue = 'onboarding' | 'offboarding';
export type ChecklistStatusValue = 'in_progress' | 'completed' | 'cancelled';
export type TaskStatusValue = 'pending' | 'completed' | 'waived';

export interface ChecklistSummary {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department: string;
    position: string;
    type: ChecklistTypeValue;
    type_label: string;
    status: ChecklistStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'danger';
    target_completion_date: string | null;
    completed_at: string | null;
    total_tasks: number;
    completed_tasks: number;
    completion_percentage: number;
    created_at: string;
}

export interface ChecklistTask {
    id: number;
    uuid: string;
    category: string;
    title: string;
    description: string | null;
    is_required: boolean;
    status: TaskStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'secondary';
    completed_by_name: string | null;
    completed_at: string | null;
    notes: string | null;
    order: number;
}

export interface ChecklistDetail {
    id: number;
    uuid: string;
    type: ChecklistTypeValue;
    type_label: string;
    status: ChecklistStatusValue;
    status_label: string;
    status_variant: 'warning' | 'success' | 'danger';
    target_completion_date: string | null;
    completed_at: string | null;
    notes: string | null;
    completion_percentage: number;
    created_at: string;
    initiator_name: string;
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
        join_date: string;
        resign_date: string | null;
    };
}
