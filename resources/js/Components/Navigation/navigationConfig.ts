export interface NavItem {
    id: string;
    label: string;
    routeName: string;
    activePattern: string | string[];
    badgeType?: 'approvals' | 'announcements';
    requiresSuperAdmin?: boolean;
}

export interface NavGroup {
    id: string;
    title: string;
    items: NavItem[];
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
    {
        id: 'main',
        title: 'Utama',
        items: [
            {
                id: 'dashboard',
                label: 'Beranda',
                routeName: 'dashboard',
                activePattern: 'dashboard',
            },
            {
                id: 'approvals',
                label: 'Pusat Persetujuan',
                routeName: 'approvals.index',
                activePattern: 'approvals.*',
                badgeType: 'approvals',
            },
            {
                id: 'analytics',
                label: 'Analitik HR',
                routeName: 'analytics.index',
                activePattern: 'analytics.*',
            },
        ],
    },
    {
        id: 'people',
        title: 'Kepegawaian & Struktur',
        items: [
            {
                id: 'employees',
                label: 'Daftar Karyawan',
                routeName: 'employees.index',
                activePattern: 'employees.*',
            },
            {
                id: 'org-chart',
                label: 'Bagan Organisasi',
                routeName: 'organization.chart',
                activePattern: 'organization.chart',
            },
            {
                id: 'org-master',
                label: 'Cabang, Divisi & Jabatan',
                routeName: 'organization.master.index',
                activePattern: 'organization.master.*',
            },
            {
                id: 'contracts',
                label: 'Kontrak & PKWT',
                routeName: 'contracts.index',
                activePattern: 'contracts.*',
            },
            {
                id: 'checklists',
                label: 'Onboarding & Offboarding',
                routeName: 'checklists.index',
                activePattern: 'checklists.*',
            },
            {
                id: 'employment-letters',
                label: 'Surat Kerja & Paklaring',
                routeName: 'employment-letters.index',
                activePattern: 'employment-letters.*',
            },
            {
                id: 'change-requests',
                label: 'Ubah Data Profil',
                routeName: 'profile.change-requests.index',
                activePattern: 'profile.change-requests.*',
            },
        ],
    },
    {
        id: 'time',
        title: 'Kehadiran & Waktu',
        items: [
            {
                id: 'attendance',
                label: 'Presensi GPS & Swafoto',
                routeName: 'attendance.index',
                activePattern: 'attendance.index',
            },
            {
                id: 'attendance-corrections',
                label: 'Koreksi Kehadiran',
                routeName: 'attendance.corrections.index',
                activePattern: 'attendance.corrections.*',
            },
            {
                id: 'roster',
                label: 'Roster Shift Cabang',
                routeName: 'attendance.roster.index',
                activePattern: 'attendance.roster.*',
            },
            {
                id: 'leave',
                label: 'Cuti & Izin',
                routeName: 'leave.index',
                activePattern: 'leave.*',
            },
            {
                id: 'overtime',
                label: 'Lembur Reguler',
                routeName: 'overtime.index',
                activePattern: 'overtime.index',
            },
            {
                id: 'overtime-toil',
                label: 'Saldo Istirahat (TOIL)',
                routeName: 'overtime.toil.index',
                activePattern: 'overtime.toil.*',
            },
            {
                id: 'overtime-bulk',
                label: 'Lembur Massal & Proyek',
                routeName: 'overtime.bulk.index',
                activePattern: 'overtime.bulk.*',
            },
            {
                id: 'calendar',
                label: 'Kalender & Libur Nasional',
                routeName: 'calendar.index',
                activePattern: 'calendar.*',
            },
        ],
    },
    {
        id: 'finance',
        title: 'Keuangan & Fasilitas',
        items: [
            {
                id: 'payroll',
                label: 'Payroll & PPh 21 TER',
                routeName: 'payroll.index',
                activePattern: 'payroll.*',
            },
            {
                id: 'reimbursement',
                label: 'Klaim Biaya',
                routeName: 'reimbursement.index',
                activePattern: 'reimbursement.*',
            },
            {
                id: 'business-trips',
                label: 'Perjalanan Dinas (SPPD)',
                routeName: 'business-trips.index',
                activePattern: 'business-trips.*',
            },
            {
                id: 'assets',
                label: 'Aset & Inventaris',
                routeName: 'assets.index',
                activePattern: 'assets.*',
            },
        ],
    },
    {
        id: 'talent',
        title: 'Talenta & Budaya',
        items: [
            {
                id: 'recruitment',
                label: 'Rekrutmen (ATS)',
                routeName: 'recruitment.jobs.index',
                activePattern: 'recruitment.*',
            },
            {
                id: 'performance',
                label: 'Evaluasi Kinerja (KPI)',
                routeName: 'performance.index',
                activePattern: 'performance.*',
            },
            {
                id: 'trainings',
                label: 'Pelatihan & Sertifikasi',
                routeName: 'trainings.index',
                activePattern: 'trainings.*',
            },
            {
                id: 'discipline',
                label: 'Disiplin & Surat Peringatan',
                routeName: 'discipline.index',
                activePattern: 'discipline.*',
            },
            {
                id: 'announcements',
                label: 'Pengumuman Internal',
                routeName: 'announcements.index',
                activePattern: 'announcements.*',
                badgeType: 'announcements',
            },
            {
                id: 'helpdesk',
                label: 'Helpdesk & WBS Anonim',
                routeName: 'helpdesk.index',
                activePattern: 'helpdesk.*',
            },
            {
                id: 'surveys',
                label: 'Survei Kepuasan (eNPS)',
                routeName: 'surveys.index',
                activePattern: 'surveys.*',
            },
            {
                id: 'exit-interviews',
                label: 'Wawancara Keluar',
                routeName: 'exit-interviews.index',
                activePattern: 'exit-interviews.*',
            },
        ],
    },
    {
        id: 'security',
        title: 'Keamanan & Tata Kelola',
        items: [
            {
                id: 'audit',
                label: 'Audit Log Keamanan',
                routeName: 'audit.index',
                activePattern: 'audit.*',
            },
            {
                id: 'roles',
                label: 'Peran & Hak Akses',
                routeName: 'security.roles.index',
                activePattern: 'security.roles.*',
                requiresSuperAdmin: true,
            },
        ],
    },
];

export const ESS_NAV_GROUPS: NavGroup[] = [
    {
        id: 'ess-main',
        title: 'Utama',
        items: [
            {
                id: 'ess-dashboard',
                label: 'Beranda Saya',
                routeName: 'dashboard',
                activePattern: 'dashboard',
            },
            {
                id: 'ess-approvals',
                label: 'Persetujuan & Pengajuan',
                routeName: 'approvals.index',
                activePattern: 'approvals.*',
                badgeType: 'approvals',
            },
            {
                id: 'ess-org-chart',
                label: 'Bagan Organisasi',
                routeName: 'organization.chart',
                activePattern: 'organization.chart',
            },
        ],
    },
    {
        id: 'ess-attendance',
        title: 'Kehadiran & Waktu',
        items: [
            {
                id: 'ess-attendance-clock',
                label: 'Presensi GPS & Swafoto',
                routeName: 'attendance.index',
                activePattern: 'attendance.index',
            },
            {
                id: 'ess-roster',
                label: 'Jadwal Roster Shift',
                routeName: 'attendance.roster.index',
                activePattern: 'attendance.roster.*',
            },
            {
                id: 'ess-corrections',
                label: 'Koreksi Kehadiran',
                routeName: 'attendance.corrections.index',
                activePattern: 'attendance.corrections.*',
            },
            {
                id: 'ess-leave',
                label: 'Cuti & Izin',
                routeName: 'leave.index',
                activePattern: 'leave.*',
            },
            {
                id: 'ess-overtime',
                label: 'Lembur Saya',
                routeName: 'overtime.index',
                activePattern: 'overtime.index',
            },
            {
                id: 'ess-toil',
                label: 'Saldo Istirahat (TOIL)',
                routeName: 'overtime.toil.index',
                activePattern: 'overtime.toil.*',
            },
        ],
    },
    {
        id: 'ess-finance',
        title: 'Kompensasi & Dinas',
        items: [
            {
                id: 'ess-payroll',
                label: 'Slip Gaji Saya',
                routeName: 'payroll.index',
                activePattern: 'payroll.*',
            },
            {
                id: 'ess-reimbursement',
                label: 'Klaim Biaya',
                routeName: 'reimbursement.index',
                activePattern: 'reimbursement.*',
            },
            {
                id: 'ess-trips',
                label: 'Perjalanan Dinas (SPPD)',
                routeName: 'business-trips.index',
                activePattern: 'business-trips.*',
            },
        ],
    },
    {
        id: 'ess-services',
        title: 'Layanan Mandiri',
        items: [
            {
                id: 'ess-announcements',
                label: 'Pengumuman',
                routeName: 'announcements.index',
                activePattern: 'announcements.*',
                badgeType: 'announcements',
            },
            {
                id: 'ess-letters',
                label: 'Surat Keterangan Kerja',
                routeName: 'employment-letters.index',
                activePattern: 'employment-letters.*',
            },
            {
                id: 'ess-change-requests',
                label: 'Ubah Data Profil',
                routeName: 'profile.change-requests.index',
                activePattern: 'profile.change-requests.*',
            },
            {
                id: 'ess-calendar',
                label: 'Kalender Perusahaan',
                routeName: 'calendar.index',
                activePattern: 'calendar.*',
            },
            {
                id: 'ess-helpdesk',
                label: 'Helpdesk & Pengaduan',
                routeName: 'helpdesk.index',
                activePattern: 'helpdesk.*',
            },
            {
                id: 'ess-surveys',
                label: 'Survei Kepuasan',
                routeName: 'surveys.index',
                activePattern: 'surveys.*',
            },
            {
                id: 'ess-performance',
                label: 'Kinerja & Pelatihan',
                routeName: 'performance.index',
                activePattern: 'performance.*',
            },
        ],
    },
];

export function isRoutePatternActive(pattern: string | string[]): boolean {
    if (Array.isArray(pattern)) {
        return pattern.some((p) => route().current(p));
    }
    return route().current(pattern);
}
