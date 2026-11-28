import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { DashboardProps } from '@/types/dashboard';
import { Head, Link } from '@inertiajs/react';

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Dashboard({
    canViewManagement,
    userRole,
    ess,
    management,
    announcements = [],
    currentDateFormatted,
}: DashboardProps) {
    const getCategoryBadge = (category: string, label: string) => {
        switch (category) {
            case 'urgent':
                return (
                    <span className="inline-flex items-center rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
                        {label}
                    </span>
                );
            case 'policy':
                return (
                    <span className="inline-flex items-center rounded-full bg-[#F4F1EA] px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        {label}
                    </span>
                );
            case 'holiday':
                return (
                    <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300">
                        {label}
                    </span>
                );
            case 'event':
                return (
                    <span className="inline-flex items-center rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-semibold text-[#92400E] dark:bg-amber-900/40 dark:text-amber-300">
                        {label}
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                        {label}
                    </span>
                );
        }
    };

    const pendingTotal =
        management?.total_pending_approvals ??
        (management
            ? management.pending_leaves_count +
              management.pending_overtimes_count
            : 0);

    const totalEmp = Math.max(1, management?.total_employees ?? 1);
    const presentPct = management
        ? Math.min(
              100,
              Math.round((management.today_stats.present / totalEmp) * 100),
          )
        : 0;
    const leavePct = management
        ? Math.min(
              100 - presentPct,
              Math.round((management.today_stats.on_leave / totalEmp) * 100),
          )
        : 0;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                                {ess
                                    ? `Halo, ${ess.employee_name}`
                                    : 'Beranda PeopleHub'}
                            </h1>
                            <span className="inline-block rounded-full border border-[#064E3B]/20 bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                {userRole}
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            {currentDateFormatted}
                            {ess
                                ? ` | ${ess.position} (${ess.department})`
                                : ''}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {ess && (
                            <Link
                                href={route('attendance.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                            >
                                Presensi Sekarang
                            </Link>
                        )}
                        <Link
                            href={route('leave.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200 dark:hover:bg-[#192822]"
                        >
                            Ajukan Cuti
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Beranda" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Command Center Manajemen & HR (Layout Asimetris Action-First) */}
                    {canViewManagement && management && (
                        <section
                            aria-label="Ringkasan Eksekutif SDM"
                            className="space-y-6"
                        >
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                {/* Kolom Utama 2/3: Kehadiran Organisasi & Status Hari Ini */}
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] lg:col-span-2">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                                Operasional Kehadiran Hari Ini
                                            </p>
                                            <div className="mt-2 flex items-baseline gap-3">
                                                <span className="text-3xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                                                    {
                                                        management.today_stats
                                                            .attendance_rate
                                                    }
                                                    %
                                                </span>
                                                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                                    {
                                                        management.today_stats
                                                            .present
                                                    }{' '}
                                                    dari{' '}
                                                    {management.total_employees}{' '}
                                                    karyawan aktif hadir
                                                </span>
                                            </div>
                                        </div>
                                        <Link
                                            href={route('attendance.index')}
                                            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#064E3B] transition hover:bg-[#ECFDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-emerald-300"
                                        >
                                            Pantau Log Kehadiran &rarr;
                                        </Link>
                                    </div>

                                    {/* Visual Bar Komposisi Kehadiran (Kontras >= 3:1) */}
                                    <div
                                        className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                                        role="img"
                                        aria-label={`Hadir ${management.today_stats.present}, Cuti ${management.today_stats.on_leave}, Terlambat ${management.today_stats.late}`}
                                    >
                                        <div
                                            style={{ width: `${presentPct}%` }}
                                            className="bg-[#064E3B] dark:bg-emerald-500"
                                        />
                                        <div
                                            style={{ width: `${leavePct}%` }}
                                            className="bg-[#B45309] dark:bg-amber-500"
                                        />
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                        <div className="rounded-xl bg-[#FAF9F6] p-3 dark:bg-[#0B1310]">
                                            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Hadir
                                            </p>
                                            <p className="mt-1 text-lg font-bold text-[#064E3B] dark:text-emerald-300">
                                                {management.today_stats.present}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-[#FAF9F6] p-3 dark:bg-[#0B1310]">
                                            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Terlambat
                                            </p>
                                            <p className="mt-1 text-lg font-bold text-rose-700 dark:text-rose-300">
                                                {management.today_stats.late}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-[#FAF9F6] p-3 dark:bg-[#0B1310]">
                                            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Cuti / Izin
                                            </p>
                                            <p className="mt-1 text-lg font-bold text-[#B45309] dark:text-amber-300">
                                                {
                                                    management.today_stats
                                                        .on_leave
                                                }
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-[#FAF9F6] p-3 dark:bg-[#0B1310]">
                                            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Total Karyawan
                                            </p>
                                            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                                                {management.total_employees}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Kolom Aksi 1/3: Pusat Persetujuan & Siklus Payroll */}
                                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                                Antrean Persetujuan
                                            </p>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                    pendingTotal > 0
                                                        ? 'bg-[#B45309] text-white'
                                                        : 'bg-[#ECFDF5] text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-300'
                                                }`}
                                            >
                                                {pendingTotal} Tertunda
                                            </span>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                                            {pendingTotal > 0
                                                ? 'Ada pengajuan cuti, lembur, koreksi, atau klaim lintas modul yang menunggu keputusan Anda.'
                                                : 'Semua antrean persetujuan lintas modul sudah selesai ditangani.'}
                                        </p>

                                        {route().has('approvals.index') && (
                                            <Link
                                                href={route('approvals.index')}
                                                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                            >
                                                Buka Pusat Persetujuan
                                            </Link>
                                        )}
                                    </div>

                                    <div className="border-t border-[#E7E2D8] pt-4 dark:border-[#1F332B]">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                            Periode Penggajian Terkini
                                        </p>
                                        {management.current_payroll ? (
                                            <div className="mt-1.5 flex items-baseline justify-between gap-2">
                                                <div>
                                                    <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                                                        {formatIdr(
                                                            management
                                                                .current_payroll
                                                                .total_take_home_pay,
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                                        {
                                                            management
                                                                .current_payroll
                                                                .name
                                                        }{' '}
                                                        (
                                                        {
                                                            management
                                                                .current_payroll
                                                                .status_label
                                                        }
                                                        )
                                                    </p>
                                                </div>
                                                <Link
                                                    href={route(
                                                        'payroll.index',
                                                    )}
                                                    className="text-xs font-semibold text-[#064E3B] hover:underline dark:text-emerald-300"
                                                >
                                                    Kelola
                                                </Link>
                                            </div>
                                        ) : (
                                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                                Belum ada periode penggajian
                                                aktif.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Approval Quick List (Cuti & Lembur Prioritas) */}
                            {(management.pending_leaves.length > 0 ||
                                management.pending_overtimes.length > 0) && (
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                                Tinjauan Cepat Cuti &amp; Lembur
                                            </h2>
                                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                                Antrean prioritas terbaru dari
                                                tim Anda.
                                            </p>
                                        </div>
                                        {route().has('approvals.index') && (
                                            <Link
                                                href={route('approvals.index')}
                                                className="inline-flex min-h-[40px] items-center text-xs font-semibold text-[#064E3B] hover:underline dark:text-emerald-300"
                                            >
                                                Lihat Semua 10 Modul Persetujuan
                                                &rarr;
                                            </Link>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                        <div>
                                            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                                Permohonan Cuti (
                                                {
                                                    management.pending_leaves
                                                        .length
                                                }
                                                )
                                            </h3>
                                            <div className="space-y-3">
                                                {management.pending_leaves
                                                    .length === 0 ? (
                                                    <p className="rounded-xl border border-dashed border-[#E7E2D8] p-4 text-center text-xs text-slate-600 dark:border-[#1F332B] dark:text-slate-300">
                                                        Tidak ada permohonan
                                                        cuti yang menunggu.
                                                    </p>
                                                ) : (
                                                    management.pending_leaves.map(
                                                        (l) => (
                                                            <div
                                                                key={l.uuid}
                                                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-3 dark:border-[#1F332B] dark:bg-[#0B1310]"
                                                            >
                                                                <div className="min-w-0">
                                                                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                                        {
                                                                            l.employee_name
                                                                        }
                                                                    </p>
                                                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                        {
                                                                            l.type_name
                                                                        }{' '}
                                                                        (
                                                                        {
                                                                            l.duration_days
                                                                        }{' '}
                                                                        hari) |
                                                                        Mulai:{' '}
                                                                        {
                                                                            l.start_date
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <Link
                                                                    href={route(
                                                                        'leave.show',
                                                                        l.uuid,
                                                                    )}
                                                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] dark:border-slate-700 dark:bg-[#111C18] dark:text-slate-200"
                                                                >
                                                                    Tinjau Cuti
                                                                </Link>
                                                            </div>
                                                        ),
                                                    )
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                                Permohonan Lembur (
                                                {
                                                    management.pending_overtimes
                                                        .length
                                                }
                                                )
                                            </h3>
                                            <div className="space-y-3">
                                                {management.pending_overtimes
                                                    .length === 0 ? (
                                                    <p className="rounded-xl border border-dashed border-[#E7E2D8] p-4 text-center text-xs text-slate-600 dark:border-[#1F332B] dark:text-slate-300">
                                                        Tidak ada permohonan
                                                        lembur yang menunggu.
                                                    </p>
                                                ) : (
                                                    management.pending_overtimes.map(
                                                        (o) => (
                                                            <div
                                                                key={o.uuid}
                                                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-3 dark:border-[#1F332B] dark:bg-[#0B1310]"
                                                            >
                                                                <div className="min-w-0">
                                                                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                                        {
                                                                            o.employee_name
                                                                        }
                                                                    </p>
                                                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                        {o.date}{' '}
                                                                        (
                                                                        {Math.round(
                                                                            o.duration_minutes /
                                                                                60,
                                                                        )}{' '}
                                                                        jam) -{' '}
                                                                        {
                                                                            o.reason
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <Link
                                                                    href={route(
                                                                        'overtime.show',
                                                                        o.uuid,
                                                                    )}
                                                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] dark:border-slate-700 dark:bg-[#111C18] dark:text-slate-200"
                                                                >
                                                                    Tinjau
                                                                    Lembur
                                                                </Link>
                                                            </div>
                                                        ),
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Portal Karyawan Harian (ESS Action-First) */}
                    {ess && (
                        <section
                            aria-label="Portal Layanan Mandiri Karyawan"
                            className="space-y-6"
                        >
                            {/* Quick Actions Strip */}
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <Link
                                    href={route('attendance.index')}
                                    className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#064E3B]/20 bg-[#ECFDF5] px-3 py-2.5 text-center text-xs font-bold text-[#064E3B] transition hover:bg-[#D1FAE5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                >
                                    Presensi GPS &amp; Swafoto
                                </Link>
                                <Link
                                    href={route('leave.create')}
                                    className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#E7E2D8] bg-white px-3 py-2.5 text-center text-xs font-semibold text-slate-800 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                                >
                                    Ajukan Cuti / Izin
                                </Link>
                                <Link
                                    href={route('reimbursement.create')}
                                    className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#E7E2D8] bg-white px-3 py-2.5 text-center text-xs font-semibold text-slate-800 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                                >
                                    Ajukan Klaim Biaya
                                </Link>
                                <Link
                                    href={
                                        route().has('organization.chart')
                                            ? route('organization.chart')
                                            : route('payroll.index')
                                    }
                                    className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#E7E2D8] bg-white px-3 py-2.5 text-center text-xs font-semibold text-slate-800 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                                >
                                    {route().has('organization.chart')
                                        ? 'Bagan Organisasi'
                                        : 'Daftar Slip Gaji'}
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                {/* 1. Presensi Hari Ini */}
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                                            Presensi Hari Ini
                                        </h3>
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                ess.attendance_today
                                                    .has_clocked_in
                                                    ? 'border-[#064E3B]/20 bg-[#ECFDF5] text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                                    : 'border-amber-200 bg-[#FFFBEB] text-[#92400E] dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200'
                                            }`}
                                        >
                                            {ess.attendance_today
                                                .has_clocked_out
                                                ? 'Selesai Bertugas'
                                                : ess.attendance_today
                                                        .has_clocked_in
                                                  ? 'Sedang Bertugas'
                                                  : 'Belum Hadir'}
                                        </span>
                                    </div>

                                    <div className="mt-4 space-y-2 rounded-xl bg-[#FAF9F6] p-4 text-xs dark:bg-[#0B1310]">
                                        <div className="flex justify-between gap-2">
                                            <span className="text-slate-600 dark:text-slate-300">
                                                Shift
                                            </span>
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {
                                                    ess.attendance_today
                                                        .shift_name
                                                }{' '}
                                                (
                                                {
                                                    ess.attendance_today
                                                        .shift_hours
                                                }
                                                )
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-slate-600 dark:text-slate-300">
                                                Jam Masuk
                                            </span>
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {ess.attendance_today
                                                    .clock_in_time ||
                                                    'Belum Clock In'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-slate-600 dark:text-slate-300">
                                                Jam Pulang
                                            </span>
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {ess.attendance_today
                                                    .clock_out_time ||
                                                    'Belum Clock Out'}
                                            </span>
                                        </div>
                                        {ess.attendance_today.is_late && (
                                            <div className="flex justify-between gap-2 text-rose-700 dark:text-rose-300">
                                                <span>Keterlambatan</span>
                                                <span className="font-semibold">
                                                    {
                                                        ess.attendance_today
                                                            .late_minutes
                                                    }{' '}
                                                    menit
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-5">
                                        <Link
                                            href={route('attendance.index')}
                                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#064E3B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                        >
                                            Buka Presensi GPS
                                        </Link>
                                    </div>
                                </div>

                                {/* 2. Saldo Cuti */}
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                                            Saldo Cuti Tahunan
                                        </h3>
                                        <span className="rounded-full border border-[#064E3B]/20 bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                            Tahun Berjalan
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FAF9F6] p-4 dark:bg-[#0B1310]">
                                        <div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                Hak Cuti
                                            </p>
                                            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
                                                {ess.leave_balance.allocated}{' '}
                                                Hari
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                Terpakai
                                            </p>
                                            <p className="text-lg font-bold text-rose-700 dark:text-rose-300">
                                                {ess.leave_balance.used} Hari
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                Sisa Kuota
                                            </p>
                                            <p className="text-2xl font-black text-[#064E3B] dark:text-emerald-300">
                                                {ess.leave_balance.remaining}{' '}
                                                Hari
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-5">
                                        <Link
                                            href={route('leave.create')}
                                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-200"
                                        >
                                            Buat Permohonan Cuti
                                        </Link>
                                    </div>
                                </div>

                                {/* 3. Slip Gaji Terakhir */}
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                                            Slip Gaji Terakhir
                                        </h3>
                                        <span className="rounded-full border border-[#064E3B]/20 bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                                            Resmi
                                        </span>
                                    </div>

                                    {ess.latest_payslip ? (
                                        <div className="mt-4 rounded-xl bg-[#FAF9F6] p-4 dark:bg-[#0B1310]">
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                {ess.latest_payslip.period_name}
                                            </p>
                                            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                                                {formatIdr(
                                                    ess.latest_payslip
                                                        .take_home_pay,
                                                )}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                                Dibayar pada{' '}
                                                {
                                                    ess.latest_payslip
                                                        .payment_date
                                                }
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="mt-4 rounded-xl bg-[#FAF9F6] p-6 text-center text-xs text-slate-600 dark:bg-[#0B1310] dark:text-slate-300">
                                            Belum ada slip gaji yang
                                            diterbitkan.
                                        </div>
                                    )}

                                    <div className="mt-5">
                                        <Link
                                            href={
                                                ess.latest_payslip
                                                    ? route(
                                                          'payroll.payslip',
                                                          ess.latest_payslip
                                                              .uuid,
                                                      )
                                                    : route('payroll.index')
                                            }
                                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-200"
                                        >
                                            {ess.latest_payslip
                                                ? 'Lihat & Unduh Slip Gaji'
                                                : 'Buka Menu Penggajian'}
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Riwayat Permohonan Cuti & Lembur Terkini */}
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div className="mb-4 flex items-center justify-between">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                                            Pengajuan Cuti Terakhir
                                        </h3>
                                        <Link
                                            href={route('leave.index')}
                                            className="text-xs font-semibold text-[#064E3B] hover:underline dark:text-emerald-300"
                                        >
                                            Lihat Semua
                                        </Link>
                                    </div>

                                    <div className="space-y-3">
                                        {ess.recent_leaves.length === 0 ? (
                                            <p className="rounded-xl border border-dashed border-[#E7E2D8] p-6 text-center text-xs text-slate-600 dark:border-[#1F332B] dark:text-slate-300">
                                                Belum ada pengajuan cuti.
                                            </p>
                                        ) : (
                                            ess.recent_leaves.map((l) => (
                                                <div
                                                    key={l.uuid}
                                                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-3 text-sm dark:border-[#1F332B] dark:bg-[#0B1310]"
                                                >
                                                    <div>
                                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {l.type_name}
                                                        </p>
                                                        <p className="text-xs text-slate-600 dark:text-slate-300">
                                                            {l.start_date} s.d.{' '}
                                                            {l.end_date} (
                                                            {l.duration_days}{' '}
                                                            hari)
                                                        </p>
                                                    </div>
                                                    <span className="rounded-full border border-[#E7E2D8] bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200">
                                                        {l.status_label}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <div className="mb-4 flex items-center justify-between">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                                            Pengajuan Lembur Terakhir
                                        </h3>
                                        <Link
                                            href={route('overtime.index')}
                                            className="text-xs font-semibold text-[#064E3B] hover:underline dark:text-emerald-300"
                                        >
                                            Lihat Semua
                                        </Link>
                                    </div>

                                    <div className="space-y-3">
                                        {ess.recent_overtimes.length === 0 ? (
                                            <p className="rounded-xl border border-dashed border-[#E7E2D8] p-6 text-center text-xs text-slate-600 dark:border-[#1F332B] dark:text-slate-300">
                                                Belum ada pengajuan lembur.
                                            </p>
                                        ) : (
                                            ess.recent_overtimes.map((o) => (
                                                <div
                                                    key={o.uuid}
                                                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-3 text-sm dark:border-[#1F332B] dark:bg-[#0B1310]"
                                                >
                                                    <div>
                                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                            Lembur {o.date}
                                                        </p>
                                                        <p className="text-xs text-slate-600 dark:text-slate-300">
                                                            Durasi:{' '}
                                                            {Math.round(
                                                                o.duration_minutes /
                                                                    60,
                                                            )}{' '}
                                                            jam | Estimasi:{' '}
                                                            {formatIdr(
                                                                o.calculated_amount,
                                                            )}
                                                        </p>
                                                    </div>
                                                    <span className="rounded-full border border-[#E7E2D8] bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200">
                                                        {o.status_label}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Pengumuman Perusahaan */}
                    {announcements && announcements.length > 0 && (
                        <section
                            aria-label="Pengumuman Perusahaan"
                            className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]"
                        >
                            <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3 dark:border-[#1F332B]">
                                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                    Pengumuman Terkini
                                </h2>
                                <Link
                                    href={route('announcements.index')}
                                    className="text-xs font-semibold text-[#064E3B] hover:underline dark:text-emerald-300"
                                >
                                    Lihat Semua &rarr;
                                </Link>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                                {announcements.map((item) => (
                                    <Link
                                        key={item.uuid}
                                        href={route(
                                            'announcements.show',
                                            item.uuid,
                                        )}
                                        className="flex flex-col justify-between rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-3.5 transition hover:border-[#064E3B]/40 dark:border-[#1F332B] dark:bg-[#0B1310]"
                                    >
                                        <div>
                                            <div className="mb-1.5 flex flex-wrap items-center gap-2">
                                                {item.is_pinned && (
                                                    <span className="inline-flex items-center rounded bg-[#064E3B] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                        Disematkan
                                                    </span>
                                                )}
                                                {getCategoryBadge(
                                                    item.category,
                                                    item.category_label,
                                                )}
                                                {!item.is_read && (
                                                    <span className="inline-flex items-center rounded-full bg-[#B45309] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                        Baru
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                                                {item.content_snippet}
                                            </p>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between border-t border-[#E7E2D8] pt-2 text-[11px] text-slate-600 dark:border-[#1F332B] dark:text-slate-300">
                                            <span>{item.published_at}</span>
                                            <span className="font-semibold text-[#064E3B] dark:text-emerald-300">
                                                Baca detail &rarr;
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
