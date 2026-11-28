export interface CalendarEvent {
    id: string;
    uuid?: string;
    title: string;
    category: string;
    category_label: string;
    start: string;
    end: string;
    is_all_day: boolean;
    color: string;
    location?: string | null;
    description?: string | null;
    metadata?: {
        type?: string;
        organizer?: string | null;
        department?: string | null;
        employee_name?: string | null;
        leave_type?: string | null;
        total_days?: number;
        provider?: string | null;
        age?: number;
    };
}

export interface CalendarMetrics {
    total_events: number;
    holiday_count: number;
    company_event_count: number;
    leave_count: number;
    birthday_count: number;
}

export interface CurrentMonth {
    year: number;
    month: number;
    monthName: string;
    daysInMonth: number;
    startDayOfWeek: number; // 1 (Mon) to 7 (Sun)
}

export interface CalendarDepartment {
    id: number;
    name: string;
    code: string;
}

export interface EventCategoryOption {
    value: string;
    label: string;
    color: string;
}

export interface HolidayTypeOption {
    value: string;
    label: string;
}

export interface CalendarIndexProps {
    events: CalendarEvent[];
    metrics: CalendarMetrics;
    currentMonth: CurrentMonth;
    filters: {
        year: number;
        month: number;
        categories: string[];
        department_id: number | null;
    };
    options: {
        departments: CalendarDepartment[];
        event_categories: EventCategoryOption[];
        holiday_types: HolidayTypeOption[];
    };
    canManage: boolean;
}
