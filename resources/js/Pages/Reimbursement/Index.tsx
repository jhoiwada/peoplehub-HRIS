import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    MyClaimItem,
    PendingApprovalClaimItem,
    ReimbursementStats,
} from '@/types/reimbursement';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    myClaims: MyClaimItem[];
    pendingApprovals: PendingApprovalClaimItem[];
    canApprove: boolean;
    stats: ReimbursementStats;
}

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Index({
    myClaims,
    pendingApprovals,
    canApprove,
    stats,
}: Props) {
    const [activeTab, setActiveTab] = useState<'my_claims' | 'approvals'>(
        'my_claims',
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'paid':
                return 'bg-purple-50 text-purple-800 border-purple-300 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800';
            case 'approved':
                return 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800';
            case 'approved_by_manager':
                return 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800';
            case 'rejected':
                return 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800';
            default:
                return 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Klaim & Reimbursement Biaya
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Kelola pengajuan biaya operasional, medis,
                            transportasi, dan pencairan dana.
                        </p>
                    </div>

                    <Link
                        href={route('reimbursement.create')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2 dark:bg-sky-600 dark:hover:bg-sky-700"
                    >
                        Ajukan Klaim Baru
                    </Link>
                </div>
            }
        >
            <Head title="Klaim & Reimbursement" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* KPI Metrics */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Total Pengajuan Bulan Ini
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                                {formatIdr(stats.total_submitted_month)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Menunggu Persetujuan
                            </p>
                            <p className="mt-2 text-2xl font-bold text-amber-700 dark:text-amber-400">
                                {stats.pending_count} Permohonan
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Telah Dicairkan Bulan Ini
                            </p>
                            <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                                {formatIdr(stats.total_paid_month)}
                            </p>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex border-b border-slate-200 dark:border-slate-700">
                        <button
                            type="button"
                            onClick={() => setActiveTab('my_claims')}
                            className={`-mb-px min-h-[44px] border-b-2 px-5 py-2.5 text-sm font-semibold transition ${
                                activeTab === 'my_claims'
                                    ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                        >
                            Klaim Saya ({myClaims.length})
                        </button>

                        {canApprove && (
                            <button
                                type="button"
                                onClick={() => setActiveTab('approvals')}
                                className={`-mb-px flex min-h-[44px] items-center gap-2 border-b-2 px-5 py-2.5 text-sm font-semibold transition ${
                                    activeTab === 'approvals'
                                        ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                                }`}
                            >
                                <span>Persetujuan Tim</span>
                                {pendingApprovals.length > 0 && (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                                        {pendingApprovals.length}
                                    </span>
                                )}
                            </button>
                        )}
                    </div>

                    {/* Content: My Claims */}
                    {activeTab === 'my_claims' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                                        <tr>
                                            <th className="px-6 py-3.5">
                                                Kategori Klaim
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Tanggal Transaksi
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Nominal Diajukan
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Deskripsi Keperluan
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Bukti Nota
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Status
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                                        {myClaims.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="px-6 py-10 text-center text-slate-500"
                                                >
                                                    Belum ada riwayat pengajuan
                                                    reimbursement.
                                                </td>
                                            </tr>
                                        ) : (
                                            myClaims.map((claim) => (
                                                <tr
                                                    key={claim.uuid}
                                                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                                                >
                                                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">
                                                        {claim.type_name}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {claim.claim_date}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-slate-100">
                                                        {formatIdr(
                                                            claim.amount,
                                                        )}
                                                    </td>
                                                    <td className="max-w-xs truncate px-6 py-4 text-slate-600 dark:text-slate-400">
                                                        {claim.description}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        {claim.has_receipt ? (
                                                            <span className="inline-block rounded bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                                                                Ada Lampiran
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                Tidak ada
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span
                                                            className={`inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadge(
                                                                claim.status,
                                                            )}`}
                                                        >
                                                            {claim.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Link
                                                            href={route(
                                                                'reimbursement.show',
                                                                claim.uuid,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                                        >
                                                            Rincian
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Content: Approvals Inbox */}
                    {activeTab === 'approvals' && canApprove && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Antrean Verifikasi Klaim Biaya
                                </h2>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    Pengajuan klaim bawahan yang memerlukan
                                    verifikasi kelayakan biaya dan lampiran
                                    struk.
                                </p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                                        <tr>
                                            <th className="px-6 py-3.5">
                                                Karyawan
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Kategori
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Tanggal Transaksi
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Nominal
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Status Terkini
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                                        {pendingApprovals.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-6 py-10 text-center text-slate-500"
                                                >
                                                    Tidak ada antrean
                                                    persetujuan reimbursement
                                                    saat ini.
                                                </td>
                                            </tr>
                                        ) : (
                                            pendingApprovals.map((claim) => (
                                                <tr
                                                    key={claim.uuid}
                                                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {
                                                                claim.employee_name
                                                            }
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {claim.position}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                                        {claim.type_name}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {claim.claim_date}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-slate-100">
                                                        {formatIdr(
                                                            claim.amount,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span
                                                            className={`inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadge(
                                                                claim.status,
                                                            )}`}
                                                        >
                                                            {claim.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Link
                                                            href={route(
                                                                'reimbursement.show',
                                                                claim.uuid,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                        >
                                                            Tinjau Klaim
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
