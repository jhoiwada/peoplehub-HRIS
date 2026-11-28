import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PrintablePayslip } from '@/types/payroll';
import { Head, Link } from '@inertiajs/react';

interface Props {
    payslip: PrintablePayslip;
}

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Payslip({ payslip }: Props) {
    const handlePrint = () => {
        window.print();
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between print:hidden">
                    <div>
                        <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Slip Gaji Karyawan
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            {payslip.employee.full_name} (
                            {payslip.employee.employee_number}) |{' '}
                            {payslip.period_name}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={route('payroll.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            Kembali
                        </Link>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-700"
                        >
                            <svg
                                className="-ms-1 me-2 h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                />
                            </svg>
                            Cetak / Simpan PDF
                        </button>
                    </div>
                </div>
            }
        >
            <Head
                title={`Slip Gaji - ${payslip.employee.full_name} (${payslip.period_name})`}
            />

            <div className="py-6 print:p-0">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
                    {/* Document Container */}
                    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800 print:rounded-none print:border-none print:p-6 print:shadow-none">
                        {/* Header Slip Gaji */}
                        <div className="flex flex-col justify-between border-b-2 border-slate-900 pb-6 dark:border-slate-100 sm:flex-row sm:items-start">
                            <div>
                                <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-slate-100">
                                    {payslip.company.name}
                                </h2>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                    {payslip.company.address}
                                </p>
                            </div>

                            <div className="mt-4 text-left sm:mt-0 sm:text-right">
                                <span className="inline-block rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                                    Dokumen Rahasia (Confidential)
                                </span>
                                <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
                                    SLIP GAJI KARYAWAN
                                </h3>
                                <p className="text-xs text-slate-600 dark:text-slate-400">
                                    {payslip.period_name} | Tanggal Bayar:{' '}
                                    {payslip.payment_date}
                                </p>
                            </div>
                        </div>

                        {/* Profil Karyawan */}
                        <div className="my-6 grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-900/60 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <div className="flex">
                                    <span className="w-36 text-slate-500 dark:text-slate-400">
                                        Nama Karyawan
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        : {payslip.employee.full_name}
                                    </span>
                                </div>
                                <div className="flex">
                                    <span className="w-36 text-slate-500 dark:text-slate-400">
                                        Nomor Induk (NIK)
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        : {payslip.employee.employee_number}
                                    </span>
                                </div>
                                <div className="flex">
                                    <span className="w-36 text-slate-500 dark:text-slate-400">
                                        Jabatan & Bagian
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        : {payslip.employee.position} (
                                        {payslip.employee.department})
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex">
                                    <span className="w-36 text-slate-500 dark:text-slate-400">
                                        Penempatan Cabang
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        : {payslip.employee.branch}
                                    </span>
                                </div>
                                <div className="flex">
                                    <span className="w-36 text-slate-500 dark:text-slate-400">
                                        Status Pajak PTKP
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        : {payslip.employee.ptkp_status}
                                    </span>
                                </div>
                                <div className="flex">
                                    <span className="w-36 text-slate-500 dark:text-slate-400">
                                        Rekening Payroll
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        : {payslip.employee.bank_name || 'BCA'}{' '}
                                        {payslip.employee.bank_account_no ||
                                            '****'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Rincian Finansial 2 Kolom */}
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            {/* Kolom Penghasilan */}
                            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                                <h4 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-wider text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Penghasilan (Earnings)
                                </h4>

                                <div className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-600 dark:text-slate-400">
                                            Gaji Pokok
                                        </span>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.earnings.basic_salary,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-slate-600 dark:text-slate-400">
                                            Tunjangan Tetap
                                        </span>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.earnings
                                                    .fixed_allowance,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-slate-600 dark:text-slate-400">
                                            Tunjangan Variabel (Makan/Transport)
                                        </span>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.earnings
                                                    .variable_allowances,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-slate-600 dark:text-slate-400">
                                            Upah Lembur Resmi
                                        </span>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.earnings
                                                    .overtime_amount,
                                            )}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 flex justify-between border-t border-slate-200 pt-3 text-sm font-bold dark:border-slate-700">
                                    <span className="text-slate-900 dark:text-slate-100">
                                        Total Penghasilan Bruto
                                    </span>
                                    <span className="text-slate-900 dark:text-slate-100">
                                        {formatIdr(
                                            payslip.earnings.gross_income,
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Kolom Potongan */}
                            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                                <h4 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-wider text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Potongan (Deductions)
                                </h4>

                                <div className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <div>
                                            <span className="text-slate-600 dark:text-slate-400">
                                                PPh 21 TER
                                            </span>
                                            <span className="ml-1 text-xs text-slate-500">
                                                (Kat{' '}
                                                {
                                                    payslip.deductions
                                                        .ter_category
                                                }{' '}
                                                {payslip.deductions.ter_rate}%)
                                            </span>
                                        </div>
                                        <span className="font-medium text-rose-700 dark:text-rose-400">
                                            {formatIdr(
                                                payslip.deductions.pph21,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <div>
                                            <span className="text-slate-600 dark:text-slate-400">
                                                BPJS Kesehatan
                                            </span>
                                            <span className="ml-1 text-xs text-slate-500">
                                                (1%)
                                            </span>
                                        </div>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.deductions
                                                    .bpjs_health_employee,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <div>
                                            <span className="text-slate-600 dark:text-slate-400">
                                                BPJS TK JHT
                                            </span>
                                            <span className="ml-1 text-xs text-slate-500">
                                                (2%)
                                            </span>
                                        </div>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.deductions
                                                    .bpjs_jht_employee,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <div>
                                            <span className="text-slate-600 dark:text-slate-400">
                                                BPJS TK JP (Pensiun)
                                            </span>
                                            <span className="ml-1 text-xs text-slate-500">
                                                (1%)
                                            </span>
                                        </div>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {formatIdr(
                                                payslip.deductions
                                                    .bpjs_jp_employee,
                                            )}
                                        </span>
                                    </div>

                                    {payslip.deductions.other_deductions >
                                        0 && (
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-400">
                                                Potongan Lainnya
                                            </span>
                                            <span className="font-medium text-slate-900 dark:text-slate-100">
                                                {formatIdr(
                                                    payslip.deductions
                                                        .other_deductions,
                                                )}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 flex justify-between border-t border-slate-200 pt-3 text-sm font-bold dark:border-slate-700">
                                    <span className="text-slate-900 dark:text-slate-100">
                                        Total Potongan
                                    </span>
                                    <span className="text-rose-700 dark:text-rose-400">
                                        {formatIdr(
                                            payslip.deductions.total_deductions,
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Highlight Take Home Pay */}
                        <div className="mt-6 flex flex-col items-center justify-between rounded-xl bg-slate-900 p-6 text-white dark:bg-slate-950 sm:flex-row print:border print:border-slate-300 print:bg-slate-100 print:text-slate-900">
                            <div>
                                <p className="text-xs uppercase tracking-widest text-slate-400 print:text-slate-600">
                                    Gaji Bersih Diterima
                                </p>
                                <p className="text-lg font-bold">
                                    TAKE HOME PAY
                                </p>
                            </div>
                            <div className="mt-3 text-3xl font-extrabold text-emerald-400 sm:mt-0 print:text-slate-900">
                                {formatIdr(payslip.take_home_pay)}
                            </div>
                        </div>

                        {/* Iuran yang Ditanggung Perusahaan (Informasi Tambahan) */}
                        <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-4 text-xs dark:border-slate-700">
                            <p className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Iuran Perlindungan Ditanggung Perusahaan (Bukan
                                Pengurang Gaji Karyawan):
                            </p>
                            <div className="mt-2 grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400 sm:grid-cols-5">
                                <div>
                                    Kesehatan (4%):{' '}
                                    {formatIdr(
                                        payslip.company_contributions
                                            .bpjs_health_company,
                                    )}
                                </div>
                                <div>
                                    JKK (0.24%):{' '}
                                    {formatIdr(
                                        payslip.company_contributions
                                            .bpjs_jkk_company,
                                    )}
                                </div>
                                <div>
                                    JKM (0.3%):{' '}
                                    {formatIdr(
                                        payslip.company_contributions
                                            .bpjs_jkm_company,
                                    )}
                                </div>
                                <div>
                                    JHT (3.7%):{' '}
                                    {formatIdr(
                                        payslip.company_contributions
                                            .bpjs_jht_company,
                                    )}
                                </div>
                                <div>
                                    JP (2%):{' '}
                                    {formatIdr(
                                        payslip.company_contributions
                                            .bpjs_jp_company,
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Catatan Kaki & Tanda Tangan */}
                        <div className="mt-8 border-t border-slate-200 pt-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400 print:text-slate-600">
                            <p>
                                Dokumen ini diterbitkan secara elektronik oleh
                                PeopleHub HRIS dan sah tanpa tanda tangan basah.
                            </p>
                            <p className="mt-1">
                                Jika terdapat ketidaksesuaian perhitungan,
                                hubungi Departemen HR / Payroll Officer maksimal
                                3 hari kerja setelah pembayaran.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
