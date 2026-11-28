export type TicketCategory =
    | 'facility'
    | 'payroll_benefit'
    | 'hr_policy'
    | 'workplace_grievance'
    | 'harassment_bullying'
    | 'fraud_ethics'
    | 'other';

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TicketStatus =
    | 'submitted'
    | 'assigned'
    | 'in_investigation'
    | 'waiting_employee'
    | 'resolved'
    | 'closed'
    | 'rejected';

export interface HelpdeskTicketItem {
    id: number;
    uuid: string;
    ticket_number: string;
    is_anonymous: boolean;
    reporter_display: string;
    department: string;
    category: TicketCategory;
    category_label: string;
    category_color: string;
    is_whistleblowing: boolean;
    priority: TicketPriority;
    priority_label: string;
    priority_color: string;
    status: TicketStatus;
    status_label: string;
    status_color: string;
    subject: string;
    description: string;
    sla_due_at: string | null;
    is_overdue: boolean;
    assigned_to_name: string | null;
    assigned_to_id: number | null;
    resolved_by_name: string | null;
    resolved_at: string | null;
    resolution_notes: string | null;
    closed_by_name: string | null;
    closed_at: string | null;
    created_at: string;
}

export interface TicketMessageItem {
    id: number;
    uuid: string;
    sender_type: 'employee' | 'hr_investigator' | 'system';
    sender_name: string;
    user_name?: string;
    message: string;
    is_internal_note: boolean;
    created_at: string;
    is_own: boolean;
}

export interface HelpdeskIndexProps {
    personalTickets: HelpdeskTicketItem[];
    allTickets: HelpdeskTicketItem[];
    stats: {
        active_count: number;
        investigation_count: number;
        resolved_count: number;
        whistleblowing_count: number;
    };
    isHrLegal: boolean;
    filters: {
        category: string;
        status: string;
        priority: string;
    };
    categories: Array<{
        value: string;
        label: string;
        is_wbs: boolean;
    }>;
}

export interface HelpdeskCreateProps {
    categories: Array<{
        value: string;
        label: string;
        is_wbs: boolean;
    }>;
    priorities: Array<{
        value: string;
        label: string;
        sla_hours: number;
    }>;
}

export interface HelpdeskShowProps {
    ticket: HelpdeskTicketItem;
    messages: TicketMessageItem[];
    isHrLegal: boolean;
    isOwner: boolean;
    isAssignee: boolean;
    investigators: Array<{
        id: number;
        name: string;
        email: string;
    }>;
}
