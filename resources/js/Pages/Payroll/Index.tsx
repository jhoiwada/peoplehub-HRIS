import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    PayrollPeriodItem,
    PayrollStats,
    PersonalPayslipItem,
} from '@/types/payroll';
import { Head, Link } from '@inertiajs/react';

interface Props {
    canManagePayroll: boolean;
    periods: {
        data: PayrollPeriodItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    } | null;
    stats: PayrollStats | null;
    personalPayslips: PersonalPayslipItem[];
}

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Index({
    canManagePayroll,
    periods,
    stats,
    personalPayslips,
}: Props) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800';
            case 'calculated':
                return 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800';
            case 'paid':
                return 'bg-purple-50 text-purple-800 border-purple-300 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800';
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
                            Penggajian & Slip Gaji
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Kalkulator payroll standar Indonesia (PPh 21 TER PP
                            58/2023, BPJS & lembur).
                        </p>
                    </div>

                    {canManagePayroll && (
                        <Link
                            href={route('payroll.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2 dark:bg-sky-600 dark:hover:bg-sky-700"
                        >
                            Buat Periode Penggajian
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Penggajian" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Metrik untuk HR / Payroll Officer */}
                    {canManagePayroll && stats && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Total Siklus Periode
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                                    {stats.total_periods}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Menunggu Persetujuan
                                </p>
                                <p className="mt-2 text-2xl font-bold text-amber-700 dark:text-amber-400">
                                    {stats.pending_approval} Periode
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Pembayaran THP Terakhir
                                </p>
                                <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                                    {formatIdr(stats.latest_thp_payout)}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Slip Gaji Saya (ESS) */}
                    {personalPayslips.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="mb-4">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Slip Gaji Saya
                                </h2>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    Riwayat dokumen slip gaji resmi yang telah
                                    diterbitkan perusahaan.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {personalPayslips.map((ps) => (
                                    <div
                                        key={ps.uuid}
                                        className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 transition hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900/40"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                                                        {ps.period_name}
                                                    </h3>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        Dibayar pada{' '}
                                                        {ps.payment_date}
                                                    </p>
                                                </div>
                                                <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                    Resmi
                                                </span>
                                            </div>

                                            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    Gaji Bersih (Take Home Pay)
                                                </p>
                                                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                                    {formatIdr(
                                                        ps.take_home_pay,
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 pt-2">
                                            <Link
                                                href={route(
                                                    'payroll.payslip',
                                                    ps.uuid,
                                                )}
                                                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                            >
                                                Lihat & Cetak Slip Gaji
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Manajemen Siklus Penggajian HR */}
                    {canManagePayroll && periods && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Daftar Periode Penggajian
                                </h2>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    Kelola siklus penggajian bulanan,
                                    perhitungan pajak TER, dan approval.
                                </p>
                            </div>

                            <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                {periods.data.length === 0 ? (
                                    <p className="px-4 py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                                        Belum ada periode penggajian.
                                    </p>
                                ) : (
                                    periods.data.map((period) => (
                                        <div
                                            key={period.id}
                                            className="space-y-2 p-4"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                        {period.name}
                                                    </p>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                                        {period.start_date} s.d.{' '}
                                                        {period.end_date}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${getStatusBadge(period.status)}`}
                                                >
                                                    {period.status_label}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                <span className="font-bold text-[#064E3B] dark:text-emerald-300">
                                                    THP:{' '}
                                                    {formatIdr(
                                                        period.total_take_home_pay,
                                                    )}
                                                </span>
                                                <Link
                                                    href={route(
                                                        'payroll.show',
                                                        period.id,
                                                    )}
                                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-200"
                                                >
                                                    Detail &rarr;
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                                        <tr>
                                            <th className="px-6 py-3.5">
                                                Nama Periode
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Rentang Tanggal
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Tanggal Pembayaran
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Total Bruto
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Total PPh 21
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Total THP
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
                                        {periods.data.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={8}
                                                    className="px-6 py-10 text-center text-slate-500"
                                                >
                                                    Belum ada periode
                                                    penggajian. Buat periode
                                                    pertama untuk memulai
                                                    perhitungan.
                                                </td>
                                            </tr>
                                        ) : (
                                            periods.data.map((period) => (
                                                <tr
                                                    key={period.id}
                                                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                                                >
                                                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">
                                                        {period.name}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {period.start_date} s.d.{' '}
                                                        {period.end_date}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {period.payment_date}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-medium text-slate-900 dark:text-slate-100">
                                                        {formatIdr(
                                                            period.total_gross,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-medium text-rose-700 dark:text-rose-400">
                                                        {formatIdr(
                                                            period.total_tax,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                                                        {formatIdr(
                                                            period.total_take_home_pay,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span
                                                            className={`inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadge(
                                                                period.status,
                                                            )}`}
                                                        >
                                                            {
                                                                period.status_label
                                                            }
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Link
                                                            href={route(
                                                                'payroll.show',
                                                                period.id,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                                        >
                                                            Detail & Kalkulasi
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
