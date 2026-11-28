export type JobPostingStatusType = 'draft' | 'published' | 'closed';

export type ApplicationStageType =
    | 'applied'
    | 'screening'
    | 'hr_interview'
    | 'user_interview'
    | 'offering'
    | 'hired'
    | 'rejected';

export interface JobPostingSummary {
    id: number;
    uuid: string;
    job_code: string;
    title: string;
    department_name: string;
    position_name?: string | null;
    employment_type: string;
    slots: number;
    status: JobPostingStatusType;
    status_label: string;
    status_variant: 'neutral' | 'success' | 'danger';
    applications_count: number;
    published_at?: string | null;
}

export interface JobPostingDetail {
    id: number;
    uuid: string;
    job_code: string;
    title: string;
    department_name: string;
    position_name?: string | null;
    employment_type: string;
    slots: number;
    min_salary?: number | null;
    max_salary?: number | null;
    requirements: string;
    job_description: string;
    status: JobPostingStatusType;
    status_label: string;
    status_variant: 'neutral' | 'success' | 'danger';
    published_at?: string | null;
    is_open: boolean;
}

export interface ApplicationSummary {
    id: number;
    uuid: string;
    applicant_name: string;
    email: string;
    phone: string;
    current_stage: ApplicationStageType;
    current_stage_label: string;
    current_stage_variant:
        'neutral' | 'info' | 'warning' | 'success' | 'danger';
    expected_salary?: number | null;
    is_converted: boolean;
    applied_date: string;
}

export interface ApplicationDetail {
    id: number;
    uuid: string;
    applicant_name: string;
    email: string;
    phone: string;
    resume_url?: string | null;
    expected_salary?: number | null;
    current_stage: ApplicationStageType;
    current_stage_label: string;
    current_stage_variant:
        'neutral' | 'info' | 'warning' | 'success' | 'danger';
    interview_notes?: string | null;
    rejection_reason?: string | null;
    applied_date: string;
    is_hired: boolean;
    is_converted: boolean;
    hired_employee?: {
        id: number;
        employee_number: string;
        full_name: string;
    } | null;
    job: {
        uuid: string;
        title: string;
        job_code: string;
        department_name: string;
    };
}
