import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PayslipItem, PeriodDetail } from '@/types/payroll';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    period: PeriodDetail;
    payslips: PayslipItem[];
}

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Show({ period, payslips }: Props) {
    const [isCalculating, setIsCalculating] = useState(false);
    const [isApproving, setIsApproving] = useState(false);

    const handleCalculate = () => {
        if (
            confirm(
                'Jalankan kalkulasi penggajian massal untuk seluruh karyawan pada periode ini?',
            )
        ) {
            setIsCalculating(true);
            router.post(
                route('payroll.calculate', period.id),
                {},
                {
                    onFinish: () => setIsCalculating(false),
                },
            );
        }
    };

    const handleApprove = () => {
        if (
            confirm(
                'Apakah Anda yakin ingin MENYETUJUI dan MENGUNCI periode ini?\n\nSetelah disetujui, nominal gaji tidak dapat diubah lagi (locked immutable) dan slip gaji resmi akan langsung diterbitkan ke seluruh karyawan.',
            )
        ) {
            setIsApproving(true);
            router.post(
                route('payroll.approve', period.id),
                {},
                {
                    onFinish: () => setIsApproving(false),
                },
            );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                                {period.name}
                            </h1>
                            <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                    period.is_locked
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                        : 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200'
                                }`}
                            >
                                {period.status_label}
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            {period.company_name} | Cut-off: {period.start_date}{' '}
                            s.d. {period.end_date} | Bayar:{' '}
                            {period.payment_date}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('payroll.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            Kembali
                        </Link>

                        {!period.is_locked && (
                            <>
                                <button
                                    type="button"
                                    onClick={handleCalculate}
                                    disabled={isCalculating || isApproving}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-sky-700 bg-white px-3.5 py-2 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-50 disabled:opacity-50 dark:border-sky-500 dark:bg-slate-800 dark:text-sky-400 dark:hover:bg-slate-700"
                                >
                                    {isCalculating
                                        ? 'Menghitung...'
                                        : 'Kalkulasi Ulang'}
                                </button>

                                {period.status === 'calculated' && (
                                    <button
                                        type="button"
                                        onClick={handleApprove}
                                        disabled={isCalculating || isApproving}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                                    >
                                        {isApproving
                                            ? 'Mengunci...'
                                            : 'Kunci & Setujui Penggajian'}
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Payroll: ${period.name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Locked Banner Notification */}
                    {period.is_locked && (
                        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                            <div className="flex items-start gap-3">
                                <svg
                                    className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                    />
                                </svg>
                                <div>
                                    <p className="font-semibold">
                                        Periode Terkunci & Telah Diterbitkan
                                        Resmi
                                    </p>
                                    <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                                        Disetujui oleh{' '}
                                        {period.approved_by || 'HR Admin'} pada{' '}
                                        {period.approved_at}. Seluruh catatan
                                        nominal gaji berstatus immutable untuk
                                        kepatuhan audit keuangan.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Ringkasan Finansial Periode */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Total Gaji Bruto
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                                {formatIdr(period.total_gross)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Total Pajak PPh 21
                            </p>
                            <p className="mt-2 text-2xl font-bold text-rose-700 dark:text-rose-400">
                                {formatIdr(period.total_tax)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Total Take Home Pay
                            </p>
                            <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                                {formatIdr(period.total_take_home_pay)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Jumlah Karyawan
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                                {payslips.length} Orang
                            </p>
                        </div>
                    </div>

                    {/* Tabel Slip Gaji Per Karyawan */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                Rincian Slip Gaji Karyawan
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Hasil kalkulasi komponen gaji pokok, tunjangan,
                                lembur, BPJS, dan PPh 21 TER.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                                    <tr>
                                        <th className="px-6 py-3.5">
                                            Karyawan
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            Gaji Pokok & Tunjangan
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            Lembur
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            Bruto
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            BPJS Karyawan
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            PPh 21 TER
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            Take Home Pay
                                        </th>
                                        <th className="px-6 py-3.5 text-center">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                                    {payslips.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-6 py-10 text-center text-slate-500"
                                            >
                                                Belum ada data slip gaji. Klik
                                                &quot;Kalkulasi Ulang&quot;
                                                untuk menjalankan perhitungan.
                                            </td>
                                        </tr>
                                    ) : (
                                        payslips.map((ps) => (
                                            <tr
                                                key={ps.id}
                                                className="transition hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                        {ps.employee_name}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {ps.employee_number} -{' '}
                                                        {ps.position} (
                                                        {ps.department})
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                                                    <div>
                                                        {formatIdr(
                                                            ps.basic_salary +
                                                                ps.fixed_allowance,
                                                        )}
                                                    </div>
                                                    {ps.variable_allowances >
                                                        0 && (
                                                        <div className="text-xs text-slate-500">
                                                            + Var:{' '}
                                                            {formatIdr(
                                                                ps.variable_allowances,
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right font-medium text-slate-700 dark:text-slate-300">
                                                    {formatIdr(
                                                        ps.overtime_amount,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right font-semibold text-slate-900 dark:text-slate-100">
                                                    {formatIdr(ps.gross_income)}
                                                </td>

                                                <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                                                    {formatIdr(
                                                        ps.bpjs_employee,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <div className="font-semibold text-rose-700 dark:text-rose-400">
                                                        {formatIdr(
                                                            ps.pph21_amount,
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        TER {ps.ter_category} (
                                                        {ps.ter_rate}%)
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                                                    {formatIdr(
                                                        ps.take_home_pay,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-center">
                                                    <Link
                                                        href={route(
                                                            'payroll.payslip',
                                                            ps.uuid,
                                                        )}
                                                        className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                                    >
                                                        Lihat Slip
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
