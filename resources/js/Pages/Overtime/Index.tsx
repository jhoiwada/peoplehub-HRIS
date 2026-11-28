import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    OvertimeIndexProps,
    PendingOvertime,
    PersonalOvertime,
} from '@/types/overtime';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function OvertimeIndex({
    employee,
    personalOvertimes,
    monthlyStats,
    pendingApprovals,
    canApprove,
}: OvertimeIndexProps) {
    const [activeTab, setActiveTab] = useState<'personal' | 'approvals'>(
        'personal',
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Manajemen Lembur (SPL)
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Surat Perintah Kerja Lembur dan kompensasi jam kerja
                            tambahan sesuai regulasi ketenagakerjaan
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('overtime.bulk.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-semibold text-purple-700 shadow-sm transition hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                        >
                            Lembur Massal & Proyek
                        </Link>
                        <Link
                            href={route('overtime.toil.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300"
                        >
                            Kompensasi TOIL
                        </Link>
                        <Link
                            href={route('overtime.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                        >
                            <svg
                                className="mr-1.5 h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Ajukan Lembur (SPL)
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Manajemen Lembur" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Monthly Metrics Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Total Jam Lembur (Bulan Ini)
                            </div>
                            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
                                {monthlyStats.total_hours}{' '}
                                <span className="font-sans text-sm font-normal text-slate-500">
                                    jam riil
                                </span>
                            </div>
                            <div className="mt-1 text-[11px] text-slate-400">
                                Dari {monthlyStats.approved_count} kali
                                pengajuan yang disetujui
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Jam Pengali Depnaker
                            </div>
                            <div className="mt-2 font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                {monthlyStats.total_multiplier_hours}{' '}
                                <span className="font-sans text-sm font-normal text-slate-500">
                                    jam
                                </span>
                            </div>
                            <div className="mt-1 text-[11px] text-slate-400">
                                Dihitung berdasar Kepmenakertrans 102/2004
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Karyawan Terdaftar
                            </div>
                            <div className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                                {employee?.full_name ?? '-'}
                            </div>
                            <div className="mt-0.5 font-mono text-xs text-slate-500">
                                NIK: {employee?.employee_number ?? '-'}
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs: Personal Requests vs Pending Approvals */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <div className="flex space-x-6 border-b border-slate-200 px-6 pt-4 dark:border-slate-700">
                            <button
                                type="button"
                                onClick={() => setActiveTab('personal')}
                                className={`border-b-2 pb-3 text-sm font-medium transition ${
                                    activeTab === 'personal'
                                        ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                            >
                                Riwayat Lembur Saya ({personalOvertimes.length})
                            </button>

                            {canApprove && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('approvals')}
                                    className={`flex items-center gap-2 border-b-2 pb-3 text-sm font-medium transition ${
                                        activeTab === 'approvals'
                                            ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}
                                >
                                    <span>Menunggu Persetujuan Anda</span>
                                    {pendingApprovals.length > 0 && (
                                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                                            {pendingApprovals.length}
                                        </span>
                                    )}
                                </button>
                            )}
                        </div>

                        {/* Tab 1: Personal Overtime (Mobile Cards + Desktop Table) */}
                        {activeTab === 'personal' && (
                            <>
                                <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                    {personalOvertimes.length === 0 ? (
                                        <p className="px-4 py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                                            Belum ada data pengajuan lembur yang
                                            tercatat.
                                        </p>
                                    ) : (
                                        personalOvertimes.map(
                                            (ot: PersonalOvertime) => (
                                                <div
                                                    key={ot.id}
                                                    className="space-y-2 p-4"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    ot.formatted_date
                                                                }{' '}
                                                                (
                                                                {
                                                                    ot.duration_hours
                                                                }{' '}
                                                                jam)
                                                            </p>
                                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                {ot.start_time}{' '}
                                                                - {ot.end_time}{' '}
                                                                WIB |{' '}
                                                                {
                                                                    ot.compensation_label
                                                                }
                                                            </p>
                                                        </div>
                                                        <span className="rounded bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-semibold text-slate-800 dark:bg-[#0B1310] dark:text-slate-200">
                                                            {ot.status_label}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-end">
                                                        <Link
                                                            href={route(
                                                                'overtime.show',
                                                                ot.uuid,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#064E3B] dark:border-slate-700 dark:text-emerald-300"
                                                        >
                                                            Rincian &rarr;
                                                        </Link>
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                                            <tr>
                                                <th className="px-6 py-3.5">
                                                    Tanggal
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jam Lembur
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Durasi Riil
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jam Pengali
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Uraian Tugas
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Kompensasi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3.5 text-right">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 font-sans dark:divide-slate-700/60">
                                            {personalOvertimes.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={8}
                                                        className="px-6 py-8 text-center text-slate-400"
                                                    >
                                                        Belum ada data pengajuan
                                                        lembur yang tercatat.
                                                    </td>
                                                </tr>
                                            ) : (
                                                personalOvertimes.map(
                                                    (ot: PersonalOvertime) => (
                                                        <tr
                                                            key={ot.id}
                                                            className="transition hover:bg-slate-50/75 dark:hover:bg-slate-700/30"
                                                        >
                                                            <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                                                                <div>
                                                                    {
                                                                        ot.formatted_date
                                                                    }
                                                                </div>
                                                                <div className="text-[11px] font-normal text-slate-400">
                                                                    {
                                                                        ot.day_name
                                                                    }{' '}
                                                                    {ot.is_holiday
                                                                        ? '(Hari Libur)'
                                                                        : ''}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                                                                {ot.start_time}{' '}
                                                                - {ot.end_time}{' '}
                                                                WIB
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-800 dark:text-slate-200">
                                                                {
                                                                    ot.duration_hours
                                                                }{' '}
                                                                jam
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                                                                {
                                                                    ot.multiplier_hours
                                                                }{' '}
                                                                jam
                                                            </td>
                                                            <td className="max-w-xs truncate px-6 py-3.5 text-slate-600 dark:text-slate-400">
                                                                {ot.reason}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-500">
                                                                {
                                                                    ot.compensation_label
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                <span
                                                                    className={`inline-flex items-center rounded px-2.5 py-1 text-[11px] font-medium ${
                                                                        ot.status ===
                                                                        'approved'
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                                                                            : ot.status ===
                                                                                'rejected'
                                                                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
                                                                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                                                                    }`}
                                                                >
                                                                    {
                                                                        ot.status_label
                                                                    }
                                                                </span>
                                                                {ot.rejection_reason && (
                                                                    <div className="mt-0.5 text-[10px] text-rose-600">
                                                                        Alasan:{' '}
                                                                        {
                                                                            ot.rejection_reason
                                                                        }
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-right">
                                                                <Link
                                                                    href={route(
                                                                        'overtime.show',
                                                                        ot.uuid,
                                                                    )}
                                                                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                                >
                                                                    Rincian
                                                                    &rarr;
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {/* Tab 2: Pending Approvals (Mobile Cards + Desktop Table) */}
                        {activeTab === 'approvals' && canApprove && (
                            <>
                                <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                    {pendingApprovals.length === 0 ? (
                                        <p className="px-4 py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                                            Tidak ada pengajuan lembur yang
                                            memerlukan persetujuan Anda saat
                                            ini.
                                        </p>
                                    ) : (
                                        pendingApprovals.map(
                                            (appr: PendingOvertime) => (
                                                <div
                                                    key={appr.id}
                                                    className="space-y-2 p-4"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    appr.employee_name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                {
                                                                    appr.formatted_date
                                                                }{' '}
                                                                (
                                                                {
                                                                    appr.start_time
                                                                }{' '}
                                                                -{' '}
                                                                {appr.end_time}{' '}
                                                                WIB)
                                                            </p>
                                                        </div>
                                                        <span className="rounded bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                                                            {
                                                                appr.duration_hours
                                                            }{' '}
                                                            jam
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-end">
                                                        <Link
                                                            href={route(
                                                                'overtime.show',
                                                                appr.uuid,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
                                                        >
                                                            Tinjau &rarr;
                                                        </Link>
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                                            <tr>
                                                <th className="px-6 py-3.5">
                                                    Nama Karyawan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Divisi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Tanggal
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jam
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Durasi Riil
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jam Pengali
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Uraian Tugas
                                                </th>
                                                <th className="px-6 py-3.5 text-right">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 font-sans dark:divide-slate-700/60">
                                            {pendingApprovals.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={8}
                                                        className="px-6 py-8 text-center text-slate-400"
                                                    >
                                                        Tidak ada pengajuan
                                                        lembur yang memerlukan
                                                        persetujuan Anda saat
                                                        ini.
                                                    </td>
                                                </tr>
                                            ) : (
                                                pendingApprovals.map(
                                                    (appr: PendingOvertime) => (
                                                        <tr
                                                            key={appr.id}
                                                            className="transition hover:bg-slate-50/75 dark:hover:bg-slate-700/30"
                                                        >
                                                            <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                                                                <div>
                                                                    {
                                                                        appr.employee_name
                                                                    }
                                                                </div>
                                                                <div className="font-mono text-[11px] text-slate-400">
                                                                    {
                                                                        appr.employee_number
                                                                    }
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-600 dark:text-slate-400">
                                                                {
                                                                    appr.department
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                                                                {
                                                                    appr.formatted_date
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                                                                {
                                                                    appr.start_time
                                                                }{' '}
                                                                -{' '}
                                                                {appr.end_time}{' '}
                                                                WIB
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-800 dark:text-slate-200">
                                                                {
                                                                    appr.duration_hours
                                                                }{' '}
                                                                jam
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                                                                {
                                                                    appr.multiplier_hours
                                                                }{' '}
                                                                jam
                                                            </td>
                                                            <td className="max-w-xs truncate px-6 py-3.5 text-slate-600 dark:text-slate-400">
                                                                {appr.reason}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-right">
                                                                <Link
                                                                    href={route(
                                                                        'overtime.show',
                                                                        appr.uuid,
                                                                    )}
                                                                    className="inline-flex min-h-[36px] items-center rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300"
                                                                >
                                                                    Tinjau
                                                                    &rarr;
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
