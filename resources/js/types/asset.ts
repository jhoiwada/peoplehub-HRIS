export type AssetCategoryType =
    'laptop' | 'monitor' | 'phone' | 'vehicle' | 'accessory' | 'other';
export type AssetStatusType =
    'available' | 'assigned' | 'maintenance' | 'disposed';
export type AssetCondition = 'new' | 'good' | 'fair' | 'damaged';

export interface AssetSummary {
    id: number;
    uuid: string;
    asset_code: string;
    name: string;
    category: AssetCategoryType;
    category_label: string;
    brand?: string | null;
    model?: string | null;
    status: AssetStatusType;
    status_label: string;
    status_variant: 'success' | 'info' | 'warning' | 'neutral';
    condition: AssetCondition;
    condition_label: string;
    assigned_date?: string | null;
    current_holder?: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
    } | null;
}

export interface AssetAssignmentHistory {
    id: number;
    employee_name: string;
    assigned_by_name: string;
    assigned_date: string;
    returned_date?: string | null;
    initial_condition: string;
    return_condition?: string | null;
    assignment_notes?: string | null;
    return_notes?: string | null;
}

export interface AssetDetail {
    id: number;
    uuid: string;
    asset_code: string;
    name: string;
    category:
        'laptop' | 'monitor' | 'phone' | 'vehicle' | 'accessory' | 'other';
    category_label: string;
    brand?: string | null;
    model?: string | null;
    serial_number?: string | null;
    purchase_date?: string | null;
    purchase_cost: number;
    status: 'available' | 'assigned' | 'maintenance' | 'disposed';
    status_label: string;
    status_variant: 'success' | 'info' | 'warning' | 'neutral';
    condition: 'new' | 'good' | 'fair' | 'damaged';
    condition_label: string;
    assigned_date?: string | null;
    notes?: string | null;
    current_holder?: {
        id: number;
        full_name: string;
        employee_number: string;
        department: string;
        position: string;
    } | null;
    assignments: AssetAssignmentHistory[];
}
