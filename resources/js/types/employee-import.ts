export type ImportStatusValue =
    'pending' | 'processing' | 'completed' | 'failed';

export interface ImportRowError {
    row: number;
    employee_number: string;
    column: string;
    error: string;
}

export interface ImportLogSummary {
    id: number;
    uuid: string;
    filename: string;
    total_rows: number;
    successful_rows: number;
    failed_rows: number;
    status: ImportStatusValue;
    status_label: string;
    status_variant: 'warning' | 'info' | 'success' | 'danger';
    uploader_name: string;
    errors_count: number;
    created_at: string;
}

export interface ImportLogDetail {
    id: number;
    uuid: string;
    filename: string;
    company_name: string;
    uploader_name: string;
    total_rows: number;
    successful_rows: number;
    failed_rows: number;
    status: ImportStatusValue;
    status_label: string;
    status_variant: 'warning' | 'info' | 'success' | 'danger';
    errors: ImportRowError[];
    created_at: string;
}
