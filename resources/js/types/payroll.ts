export interface PayrollPeriodItem {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    payment_date: string;
    status: 'draft' | 'calculated' | 'approved' | 'paid';
    status_label: string;
    total_gross: number;
    total_tax: number;
    total_take_home_pay: number;
    payslips_count: number;
    is_locked: boolean;
}

export interface PayrollStats {
    total_periods: number;
    pending_approval: number;
    latest_thp_payout: number;
}

export interface PersonalPayslipItem {
    id: number;
    uuid: string;
    period_name: string;
    payment_date: string;
    gross_income: number;
    total_deductions: number;
    take_home_pay: number;
    status: string;
}

export interface PeriodDetail {
    id: number;
    name: string;
    company_name: string;
    start_date: string;
    end_date: string;
    payment_date: string;
    status: 'draft' | 'calculated' | 'approved' | 'paid';
    status_label: string;
    total_gross: number;
    total_tax: number;
    total_take_home_pay: number;
    is_locked: boolean;
    processed_by: string | null;
    approved_by: string | null;
    approved_at: string | null;
}

export interface PayslipItem {
    id: number;
    uuid: string;
    employee_name: string;
    employee_number: string;
    position: string;
    department: string;
    basic_salary: number;
    fixed_allowance: number;
    variable_allowances: number;
    overtime_amount: number;
    gross_income: number;
    bpjs_employee: number;
    bpjs_company: number;
    pph21_amount: number;
    ter_rate: number;
    ter_category: string;
    total_deductions: number;
    take_home_pay: number;
    status: string;
}

export interface PrintablePayslip {
    id: number;
    uuid: string;
    period_name: string;
    payment_date: string;
    date_range: string;
    company: {
        name: string;
        address: string;
    };
    employee: {
        full_name: string;
        employee_number: string;
        position: string;
        department: string;
        branch: string;
        ptkp_status: string;
        bank_name: string | null;
        bank_account_no: string | null;
    };
    earnings: {
        basic_salary: number;
        fixed_allowance: number;
        variable_allowances: number;
        overtime_amount: number;
        gross_income: number;
    };
    deductions: {
        pph21: number;
        ter_rate: number;
        ter_category: string;
        bpjs_health_employee: number;
        bpjs_jht_employee: number;
        bpjs_jp_employee: number;
        bpjs_employee_total: number;
        other_deductions: number;
        total_deductions: number;
    };
    company_contributions: {
        bpjs_health_company: number;
        bpjs_jkk_company: number;
        bpjs_jkm_company: number;
        bpjs_jht_company: number;
        bpjs_jp_company: number;
        total_company: number;
    };
    take_home_pay: number;
    status: string;
}
