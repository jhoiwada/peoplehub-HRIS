export interface Company {
    id: number;
    name: string;
    legal_name?: string;
}

export interface Branch {
    id: number;
    company_id?: number;
    code: string;
    name: string;
    address?: string;
    latitude?: number;
    longitude?: number;
}

export interface Department {
    id: number;
    company_id?: number;
    code: string;
    name: string;
}

export interface Position {
    id: number;
    company_id?: number;
    department_id?: number;
    code: string;
    name: string;
}

export interface EmployeeFamily {
    id: number;
    employee_id: number;
    name: string;
    relationship: 'spouse' | 'child' | 'parent' | 'sibling';
    birth_date?: string;
    is_dependent: boolean;
    is_emergency_contact: boolean;
    phone?: string;
}

export interface EmployeeDocument {
    id: number;
    employee_id: number;
    type:
        | 'ktp'
        | 'npwp'
        | 'kk'
        | 'diploma'
        | 'contract'
        | 'certificate'
        | 'other';
    title: string;
    file_path: string;
    mime: string;
    size: number;
    expires_at?: string;
    uploader?: {
        id: number;
        name: string;
    };
}

export interface EmployeeHistory {
    id: number;
    employee_id: number;
    type: 'hire' | 'promotion' | 'transfer' | 'status_change' | 'resign';
    effective_date: string;
    from_json?: Record<string, unknown>;
    to_json?: Record<string, unknown>;
    notes?: string;
    creator?: {
        id: number;
        name: string;
    };
}

export interface Employee {
    id: number;
    uuid: string;
    company_id: number;
    branch_id: number;
    department_id: number;
    position_id: number;
    manager_id?: number;
    employee_number: string;
    full_name: string;
    nickname?: string;
    email_work?: string;
    email_personal?: string;
    phone?: string;
    gender: 'male' | 'female';
    birth_place?: string;
    birth_date: string;
    religion?: string;
    marital_status?: string;
    masked_national_id?: string;
    masked_bank_account_no?: string;
    has_tax_id?: boolean;
    has_bpjs_health_no?: boolean;
    has_bpjs_employment_no?: boolean;
    national_id?: string;
    tax_id?: string;
    ptkp_status: string;
    bpjs_health_no?: string;
    bpjs_employment_no?: string;
    address_ktp?: string;
    address_domicile?: string;
    bank_name?: string;
    bank_account_no?: string;
    bank_account_name?: string;
    employment_status: 'permanent' | 'contract' | 'probation' | 'intern';
    join_date: string;
    contract_start?: string;
    contract_end?: string;
    resign_date?: string;
    status: 'active' | 'inactive' | 'resigned' | 'terminated';
    photo_path?: string;
    company?: Company;
    branch?: Branch;
    department?: Department;
    position?: Position;
    manager?: {
        id: number;
        full_name: string;
        employee_number: string;
    };
    subordinates?: Employee[];
    families?: EmployeeFamily[];
    documents?: EmployeeDocument[];
    histories?: EmployeeHistory[];
    user?: {
        id: number;
        name: string;
        email: string;
    };
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}
