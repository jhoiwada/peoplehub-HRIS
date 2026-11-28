import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ImportLogDetail } from '@/types/employee-import';
import { Head, Link } from '@inertiajs/react';

interface Props {
    log: ImportLogDetail;
}

export default function ImportShow({ log }: Props) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                        Selesai
                    </span>
                );
            case 'failed':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
                        Gagal
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                        {log.status_label}
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('employees.import.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Riwayat Import"
                        >
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                />
                            </svg>
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold leading-tight text-slate-900">
                                    Laporan Import: {log.filename}
                                </h2>
                                {getStatusBadge(log.status)}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Waktu eksekusi: {log.created_at} oleh{' '}
                                {log.uploader_name}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('employees.import.create')}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
                        >
                            Upload Berkas Lain
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Laporan Import - ${log.filename}`} />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {/* Ringkasan Statistik */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <span className="block text-xs font-medium text-slate-500">
                                Total Baris Diproses
                            </span>
                            <span className="mt-1 block text-2xl font-bold text-slate-900">
                                {log.total_rows}
                            </span>
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 shadow-sm">
                            <span className="block text-xs font-medium text-emerald-700">
                                Berhasil Diimpor
                            </span>
                            <span className="mt-1 block text-2xl font-bold text-emerald-800">
                                {log.successful_rows}
                            </span>
                        </div>
                        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-6 shadow-sm">
                            <span className="block text-xs font-medium text-rose-700">
                                Gagal Validasi
                            </span>
                            <span className="mt-1 block text-2xl font-bold text-rose-800">
                                {log.failed_rows}
                            </span>
                        </div>
                    </div>

                    {/* Pelaporan Error Baris demi Baris */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="text-base font-semibold text-slate-900">
                                Daftar Galat Validasi ({log.errors.length}{' '}
                                catatan)
                            </h3>
                            <p className="text-xs text-slate-500">
                                Perbaiki baris-baris berikut pada file CSV Anda
                                sebelum mengunggah kembali.
                            </p>
                        </div>

                        {log.errors.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-slate-600">
                                    <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold">
                                                Baris ke-
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Identitas Karyawan
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Kolom
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Pesan Kesalahan
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 font-mono text-xs">
                                        {log.errors.map((err, idx) => (
                                            <tr
                                                key={idx}
                                                className="transition-colors hover:bg-slate-50"
                                            >
                                                <td className="px-6 py-3 font-bold text-slate-800">
                                                    #{err.row}
                                                </td>
                                                <td className="px-6 py-3 font-sans text-slate-900">
                                                    {err.employee_number}
                                                </td>
                                                <td className="px-6 py-3 font-semibold text-indigo-700">
                                                    {err.column}
                                                </td>
                                                <td className="px-6 py-3 font-sans text-rose-700">
                                                    {err.error}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-12 text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                    <svg
                                        className="h-6 w-6"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                </div>
                                <h4 className="text-sm font-semibold text-slate-900">
                                    Seluruh Data Bersih
                                </h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Semua baris data karyawan berhasil
                                    divalidasi dan disimpan tanpa ada galat.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
