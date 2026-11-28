export interface HeadcountSummary {
    total_active: number;
    joined_this_year: number;
    left_this_year: number;
    turnover_rate: number;
    retention_rate: number;
    avg_headcount: number;
}

export interface TurnoverTrendMonth {
    month_num: number;
    month_name: string;
    joined: number;
    left: number;
    active: number;
    rate: number;
}

export interface DemographicsData {
    total_active: number;
    gender: {
        counts: {
            male: number;
            female: number;
        };
        percentages: {
            male: number;
            female: number;
        };
    };
    age_distribution: Record<string, number>;
    contract_status: Record<string, number>;
    tenure_distribution: Record<string, number>;
}

export interface DepartmentAnalytics {
    id: number;
    code: string;
    name: string;
    active_count: number;
    joined_count: number;
    left_count: number;
    turnover_rate: number;
}

export interface AnalyticsPayload {
    year: number;
    summary: HeadcountSummary;
    turnoverTrends: TurnoverTrendMonth[];
    demographics: DemographicsData;
    departments: DepartmentAnalytics[];
}

export interface AnalyticsPageProps {
    analytics: AnalyticsPayload;
    filters: {
        year: number;
    };
    availableYears: number[];
}
