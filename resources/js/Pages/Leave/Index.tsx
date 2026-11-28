import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    LeaveIndexProps,
    PendingApprovalRequest,
    PersonalLeaveRequest,
} from '@/types/leave';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function LeaveIndex({
    employee,
    balances,
    personalRequests,
    pendingApprovals,
    canApprove,
    currentYear,
}: LeaveIndexProps) {
    const [activeTab, setActiveTab] = useState<'personal' | 'approvals'>(
        'personal',
    );

    // Find annual balance
    const annualBalance = balances.find((b) => b.leave_type_code === 'ANNUAL');

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Manajemen Cuti & Izin
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Pengelolaan saldo kuota hak cuti dan riwayat
                            permohonan izin kerja
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('leave.create')}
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
                            Ajukan Cuti Baru
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Manajemen Cuti & Izin" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Leave Balance Overview Cards */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {/* Annual Leave Highlight Card */}
                        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 md:col-span-2">
                            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-700">
                                <div>
                                    <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                        Hak Cuti Tahunan ({currentYear})
                                    </div>
                                    <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                                        {employee?.full_name ?? 'Karyawan'}
                                    </h3>
                                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                                        NIK: {employee?.employee_number ?? '-'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="font-mono text-3xl font-extrabold text-indigo-700 dark:text-indigo-400">
                                        {annualBalance?.remaining_days ?? 0}
                                        <span className="ml-1 font-sans text-sm font-medium text-slate-500">
                                            hari
                                        </span>
                                    </div>
                                    <div className="mt-0.5 text-xs text-slate-500">
                                        Sisa Kuota Aktif
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 pt-4 text-center">
                                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50">
                                    <div className="text-xs font-medium text-slate-500">
                                        Alokasi Awal
                                    </div>
                                    <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                                        {annualBalance?.allocated_days ?? 0}{' '}
                                        hari
                                    </div>
                                </div>
                                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50">
                                    <div className="text-xs font-medium text-slate-500">
                                        Cuti Terpakai
                                    </div>
                                    <div className="mt-0.5 font-mono text-lg font-bold text-amber-600 dark:text-amber-400">
                                        {annualBalance?.used_days ?? 0} hari
                                    </div>
                                </div>
                                <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                        Sisa Cuti
                                    </div>
                                    <div className="mt-0.5 font-mono text-lg font-bold text-emerald-800 dark:text-emerald-200">
                                        {annualBalance?.remaining_days ?? 0}{' '}
                                        hari
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Special Leave Info Card */}
                        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div>
                                <h3 className="mb-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                                    Ketentuan Hak Cuti
                                </h3>
                                <p className="mb-4 text-xs leading-relaxed text-slate-500">
                                    Berdasarkan regulasi ketenagakerjaan dan
                                    kebijakan perusahaan PeopleHub:
                                </p>

                                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600"></span>
                                        <span>
                                            Izin Sakit: Wajib melampirkan surat
                                            dokter.
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600"></span>
                                        <span>
                                            Pernikahan Karyawan: 3 hari kerja
                                            berbayar.
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600"></span>
                                        <span>
                                            Istri Melahirkan / Keguguran: 2 hari
                                            kerja.
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600"></span>
                                        <span>
                                            Cuti Duka Cita Keluarga Inti: 2 hari
                                            kerja.
                                        </span>
                                    </li>
                                </ul>
                            </div>

                            <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-slate-700">
                                Cuti yang disetujui otomatis tersinkron ke
                                daftar presensi kerja Anda.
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
                                Riwayat Pengajuan Saya (
                                {personalRequests.length})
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

                        {/* Tab 1: Personal Leave Requests (Mobile Cards + Desktop Table) */}
                        {activeTab === 'personal' && (
                            <>
                                <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                    {personalRequests.length === 0 ? (
                                        <p className="px-4 py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                                            Belum ada permohonan cuti yang Anda
                                            ajukan.
                                        </p>
                                    ) : (
                                        personalRequests.map(
                                            (req: PersonalLeaveRequest) => (
                                                <div
                                                    key={req.id}
                                                    className="space-y-2 p-4"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    req.leave_type_name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                {
                                                                    req.formatted_period
                                                                }{' '}
                                                                (
                                                                {req.total_days}{' '}
                                                                hari)
                                                            </p>
                                                        </div>
                                                        <span className="rounded bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-semibold text-slate-800 dark:bg-[#0B1310] dark:text-slate-200">
                                                            {req.status_label}
                                                        </span>
                                                    </div>
                                                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                                                        {req.reason}
                                                    </p>
                                                    <div className="flex justify-end">
                                                        <Link
                                                            href={route(
                                                                'leave.show',
                                                                req.uuid,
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
                                                    Jenis Cuti
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Rentang Tanggal
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Durasi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Alasan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Lampiran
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
                                            {personalRequests.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={7}
                                                        className="px-6 py-8 text-center text-slate-400"
                                                    >
                                                        Belum ada permohonan
                                                        cuti yang Anda ajukan.
                                                    </td>
                                                </tr>
                                            ) : (
                                                personalRequests.map(
                                                    (
                                                        req: PersonalLeaveRequest,
                                                    ) => (
                                                        <tr
                                                            key={req.id}
                                                            className="transition hover:bg-slate-50/75 dark:hover:bg-slate-700/30"
                                                        >
                                                            <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                                                                {
                                                                    req.leave_type_name
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                                                                {
                                                                    req.formatted_period
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                                                                {req.total_days}{' '}
                                                                hari
                                                            </td>
                                                            <td className="max-w-xs truncate px-6 py-3.5 text-slate-600 dark:text-slate-400">
                                                                {req.reason}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-500">
                                                                {req.has_attachment ? (
                                                                    <span className="font-medium text-emerald-600">
                                                                        Tersedia
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-slate-400">
                                                                        -
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                <span
                                                                    className={`inline-flex items-center rounded px-2.5 py-1 text-[11px] font-medium ${
                                                                        req.status ===
                                                                        'approved'
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                                                                            : req.status ===
                                                                                'approved_by_manager'
                                                                              ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300'
                                                                              : req.status ===
                                                                                  'rejected'
                                                                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
                                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                                                                    }`}
                                                                >
                                                                    {
                                                                        req.status_label
                                                                    }
                                                                </span>
                                                                {req.rejection_reason && (
                                                                    <div className="mt-0.5 text-[10px] text-rose-600">
                                                                        Alasan:{' '}
                                                                        {
                                                                            req.rejection_reason
                                                                        }
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-right">
                                                                <Link
                                                                    href={route(
                                                                        'leave.show',
                                                                        req.uuid,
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
                                            Tidak ada pengajuan cuti yang
                                            memerlukan persetujuan Anda saat
                                            ini.
                                        </p>
                                    ) : (
                                        pendingApprovals.map(
                                            (appr: PendingApprovalRequest) => (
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
                                                                    appr.leave_type_name
                                                                }{' '}
                                                                (
                                                                {
                                                                    appr.total_days
                                                                }{' '}
                                                                hari) |{' '}
                                                                {
                                                                    appr.formatted_period
                                                                }
                                                            </p>
                                                        </div>
                                                        <span className="rounded bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                                                            {appr.status_label}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-end">
                                                        <Link
                                                            href={route(
                                                                'leave.show',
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
                                                    Jenis Cuti
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Rentang Tanggal
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Hari
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Alasan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Status Tahapan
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
                                                        Tidak ada pengajuan cuti
                                                        yang memerlukan
                                                        persetujuan Anda saat
                                                        ini.
                                                    </td>
                                                </tr>
                                            ) : (
                                                pendingApprovals.map(
                                                    (
                                                        appr: PendingApprovalRequest,
                                                    ) => (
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
                                                            <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                                                                {
                                                                    appr.leave_type_name
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                                                                {
                                                                    appr.formatted_period
                                                                }
                                                            </td>
                                                            <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    appr.total_days
                                                                }{' '}
                                                                hari
                                                            </td>
                                                            <td className="max-w-xs truncate px-6 py-3.5 text-slate-600 dark:text-slate-400">
                                                                {appr.reason}
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                <span
                                                                    className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${
                                                                        appr.status ===
                                                                        'approved_by_manager'
                                                                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300'
                                                                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                                                                    }`}
                                                                >
                                                                    {
                                                                        appr.status_label
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-3.5 text-right">
                                                                <Link
                                                                    href={route(
                                                                        'leave.show',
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
