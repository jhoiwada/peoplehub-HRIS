export interface EmployeeBranch {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    geofence_radius_m: number;
}

export interface AttendanceShift {
    id: number;
    name: string;
    code: string;
    start_time: string;
    end_time: string;
    break_minutes: number;
    late_tolerance_min: number;
}

export interface TodayAttendance {
    id: number;
    date: string;
    clock_in_at: string | null;
    clock_out_at: string | null;
    clock_in_time_short: string | null;
    clock_out_time_short: string | null;
    clock_in_distance_m: number | null;
    clock_out_distance_m: number | null;
    has_clock_in_photo?: boolean;
    has_clock_out_photo?: boolean;
    clock_in_photo_url?: string | null;
    clock_out_photo_url?: string | null;
    status: string;
    late_minutes: number;
    early_leave_minutes: number;
    work_minutes: number;
}

export interface AttendanceRecord {
    id: number;
    date: string;
    formatted_date: string;
    day_name: string;
    shift_name: string;
    clock_in_at: string | null;
    clock_out_at: string | null;
    clock_in_distance_m: number | null;
    clock_out_distance_m: number | null;
    has_clock_in_photo?: boolean;
    has_clock_out_photo?: boolean;
    clock_in_photo_url?: string | null;
    status: string;
    status_label: string;
    late_minutes: number;
    early_leave_minutes: number;
    work_minutes: number;
}

export interface TeamAttendanceRecord {
    id: number;
    employee_name: string;
    employee_number: string;
    department: string;
    position: string;
    shift_name: string;
    clock_in_at: string | null;
    clock_out_at: string | null;
    clock_in_distance_m: number | null;
    clock_out_distance_m: number | null;
    has_clock_in_photo?: boolean;
    clock_in_photo_url?: string | null;
    status: string;
    late_minutes: number;
    work_minutes: number;
}

export interface MonthlyStats {
    present_days: number;
    late_days: number;
    early_leave_days: number;
    total_work_hours: number;
}

export type AttendanceIndexProps = {
    employee: {
        id: number;
        full_name: string;
        employee_number: string;
        branch: EmployeeBranch | null;
    } | null;
    todayAttendance: TodayAttendance | null;
    shift: AttendanceShift | null;
    monthlyStats: MonthlyStats;
    recentAttendances: AttendanceRecord[];
    todayTeamAttendances: TeamAttendanceRecord[];
    isHrAdmin: boolean;
    todayDate: string;
};
