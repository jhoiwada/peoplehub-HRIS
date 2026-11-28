export interface BulkOvertimeOrderItem {
    id: number;
    uuid: string;
    order_number: string;
    title: string;
    date: string;
    time: string;
    department_name: string;
    project_name?: string | null;
    total_employees: number;
    total_hours: number;
    total_estimated_cost: number;
    compensation_type: string;
    compensation_type_label: string;
    status: string;
    status_label: string;
    status_color: string;
    creator_name?: string | null;
}

export interface OvertimeProjectItem {
    id: number;
    uuid: string;
    code: string;
    name: string;
    department_name: string;
    budget_hours: number;
    used_hours: number;
    remaining_hours: number;
    utilization_pct: number;
    status: string;
    status_label: string;
    status_color: string;
    warning?: 'over_budget' | 'near_budget' | null;
}

export interface AssignedEmployeeItem {
    id: number;
    employee_id: number;
    name: string;
    employee_number: string;
    department: string;
    position: string;
    multiplier_hours: number;
    calculated_amount: number;
    status: string;
}

export interface BulkOvertimeDetail {
    id: number;
    uuid: string;
    order_number: string;
    title: string;
    reason: string;
    date: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    duration_hours: number;
    is_holiday: boolean;
    department_name: string;
    project_name?: string | null;
    project_code?: string | null;
    creator_name?: string | null;
    compensation_type: string;
    compensation_type_label: string;
    status: string;
    status_label: string;
    status_color: string;
    total_employees: number;
    total_hours: number;
    total_estimated_cost: number;
    notes?: string | null;
    created_at?: string | null;
    employees: AssignedEmployeeItem[];
}

export interface DepartmentAggregate {
    department_id: number;
    department_name: string;
    order_count: number;
    employee_count: number;
    total_hours: number;
    total_cost: number;
}

export interface BulkOvertimeAnalyticsData {
    total_orders: number;
    total_employees_assigned: number;
    total_hours: number;
    total_estimated_cost: number;
    over_budget_count: number;
    near_budget_count: number;
    projects: OvertimeProjectItem[];
    departments: DepartmentAggregate[];
}
