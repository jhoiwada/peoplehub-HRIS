export type TransportMode =
    'plane' | 'train' | 'bus' | 'company_car' | 'rental_car' | 'other';

export type BusinessTripStatus =
    | 'draft'
    | 'pending_manager'
    | 'pending_hr_finance'
    | 'approved'
    | 'rejected'
    | 'settled'
    | 'cancelled';

export interface BusinessTripItem {
    id: number;
    uuid: string;
    sppd_number: string | null;
    title: string;
    employee_name: string;
    employee_number: string;
    department: string;
    position: string;
    branch: string;
    company_name: string;
    origin: string;
    destination: string;
    departure_date: string;
    formatted_departure_date: string;
    return_date: string;
    formatted_return_date: string;
    total_days: number;
    transport_mode: TransportMode;
    transport_label: string;
    purpose: string;
    per_diem_daily_rate: number;
    per_diem_total: number;
    estimated_transport_cost: number;
    estimated_accommodation_cost: number;
    estimated_other_cost: number;
    total_estimated_cost: number;
    cash_advance_requested: number;
    actual_cost: number | null;
    balance_difference: number | null;
    settlement_notes: string | null;
    status: BusinessTripStatus;
    status_label: string;
    status_color: string;
    rejection_reason: string | null;
    manager_approved_by_name: string | null;
    manager_approved_at: string | null;
    finance_approved_by_name: string | null;
    finance_approved_at: string | null;
    settled_at: string | null;
    created_at: string;
}

export interface BusinessTripIndexProps {
    personalTrips: BusinessTripItem[];
    stats: {
        active_count: number;
        completed_count: number;
        total_advance: number;
        total_cost: number;
    };
    pendingManagerApprovals: BusinessTripItem[];
    pendingFinanceApprovals: BusinessTripItem[];
    canApprove: boolean;
    isHrFinance: boolean;
}

export interface BusinessTripCreateProps {
    transportModes: Array<{ value: string; label: string }>;
}

export interface BusinessTripShowProps {
    trip: BusinessTripItem;
    canApproveManager: boolean;
    canApproveFinance: boolean;
    canSettle: boolean;
}
