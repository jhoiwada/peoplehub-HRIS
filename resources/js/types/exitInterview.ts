export interface ExitInterviewItem {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    department_name: string;
    position_name: string;
    interviewer_name?: string | null;
    status: string;
    status_label: string;
    status_color: string;
    primary_reason?: string | null;
    primary_reason_label?: string | null;
    primary_reason_color?: string | null;
    interview_date: string;
    average_rating: number;
    is_preventable?: boolean | null;
}

export interface MyExitInterview {
    id: number;
    uuid: string;
    status: string;
    status_label: string;
    status_color: string;
    interview_date: string;
    average_rating: number;
}

export interface ExitInterviewDetail {
    id: number;
    uuid: string;
    employee_id: number;
    employee_name: string;
    employee_number: string;
    department_name: string;
    position_name: string;
    branch_name: string;
    join_date?: string | null;
    resign_date?: string | null;
    interviewer_name?: string | null;
    status: string;
    status_label: string;
    status_color: string;
    primary_reason?: string | null;
    primary_reason_label?: string | null;
    primary_reason_color?: string | null;
    interview_date: string;
    scheduled_at?: string | null;
    destination_company?: string | null;
    new_position?: string | null;
    new_salary_increase_pct?: string | number | null;
    rating_role_clarity?: number | null;
    rating_work_environment?: number | null;
    rating_direct_supervisor?: number | null;
    rating_compensation?: number | null;
    rating_career_opportunity?: number | null;
    rating_overall_experience?: number | null;
    average_rating: number;
    would_recommend?: boolean | null;
    willing_to_rejoin?: boolean | null;
    reason_details?: string | null;
    best_experience?: string | null;
    improvement_suggestions?: string | null;
    hr_interview_notes?: string | null;
    turnover_risk_mitigation?: string | null;
    is_preventable?: boolean | null;
    completed_at?: string | null;
    offboarding_checklist_uuid?: string | null;
}

export interface ExitInterviewMetrics {
    total: number;
    scheduled: number;
    submitted: number;
    completed: number;
    preventable: number;
}

export interface ReasonOption {
    value: string;
    label: string;
}

export interface StatusOption {
    value: string;
    label: string;
}

export interface ReasonDistribution {
    key: string;
    label: string;
    color: string;
    count: number;
    pct: number;
}

export interface DimensionRating {
    label: string;
    avg: number;
    count: number;
}

export interface QualitativeFeedback {
    id: number;
    uuid: string;
    department: string;
    primary_reason?: string | null;
    primary_reason_color?: string | null;
    reason_details?: string | null;
    best_experience?: string | null;
    improvement_suggestions?: string | null;
    date: string;
}

export interface ExitInterviewAnalyticsData {
    total_interviews: number;
    scheduled_count: number;
    submitted_count: number;
    completed_count: number;
    preventable_count: number;
    preventable_pct: number;
    willing_to_rejoin_pct: number;
    would_recommend_pct: number;
    reasons_distribution: ReasonDistribution[];
    dimension_ratings: Record<string, DimensionRating>;
    overall_avg_rating: number;
    recent_feedback: QualitativeFeedback[];
}
