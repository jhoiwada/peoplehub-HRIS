export type AuditSeverity = 'info' | 'warning' | 'critical';

export interface AuditCauser {
    id: number;
    name: string;
    email: string;
}

export interface AuditLog {
    id: number;
    log_name: string | null;
    log_name_label: string;
    description: string;
    event: string | null;
    causer: AuditCauser | null;
    subject_type: string | null;
    subject_id: number | null;
    ip_address: string | null;
    user_agent: string | null;
    severity: AuditSeverity;
    has_diff: boolean;
    created_at: string;
    created_at_human: string;
}

export interface AuditMetrics {
    today_total: number;
    failed_logins_today: number;
    critical_today: number;
    month_total: number;
}

export interface AuditOption {
    value: string;
    label: string;
}

export interface AuditDiffItem {
    old: unknown;
    new: unknown;
}

export interface AuditDetail extends AuditLog {
    diff: Record<string, AuditDiffItem>;
    properties?: Record<string, unknown>;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

export interface AuditIndexProps {
    logs: PaginatedData<AuditLog>;
    filters: {
        log_name?: string;
        event?: string;
        severity?: string;
        search?: string;
        start_date?: string;
        end_date?: string;
    };
    metrics: AuditMetrics;
    options: {
        log_names: AuditOption[];
        severities: AuditOption[];
        events: AuditOption[];
    };
}
