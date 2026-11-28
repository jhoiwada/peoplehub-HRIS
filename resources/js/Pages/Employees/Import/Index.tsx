import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ImportLogSummary } from '@/types/employee-import';
import { Head, Link } from '@inertiajs/react';

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
}

interface Props {
    logs: PaginatedData<ImportLogSummary>;
}

export default function ImportIndex({ logs }: Props) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Selesai
                    </span>
                );
            case 'failed':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        Gagal
                    </span>
                );
            case 'processing':
                return (
                    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                        Memproses
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Menunggu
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
                            href={route('employees.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Direktori Karyawan"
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
                            <h2 className="text-xl font-bold leading-tight text-slate-900">
                                Riwayat Import Karyawan Massal
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Rekam jejak pengunggahan berkas CSV karyawan,
                                verifikasi validasi data, dan laporan galat.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href={route('employees.import.template')}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
                        >
                            <svg
                                className="mr-2 h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                />
                            </svg>
                            Unduh Template CSV
                        </a>
                        <Link
                            href={route('employees.import.create')}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <svg
                                className="mr-2 h-4 w-4"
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
                            Import Berkas Baru
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Riwayat Import Karyawan" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="text-base font-semibold text-slate-900">
                                Riwayat Log Pengunggahan
                            </h3>
                            <p className="text-xs text-slate-500">
                                Klik tombol Rincian untuk memeriksa laporan
                                baris yang berhasil diimpor atau perbaikan baris
                                galat.
                            </p>
                        </div>

                        {logs.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-slate-600">
                                    <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold">
                                                Nama Berkas
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Pengunggah
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Total Baris
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Hasil Validasi
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Waktu Eksekusi
                                            </th>
                                            <th className="px-6 py-3 text-right font-semibold">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {logs.data.map((log) => (
                                            <tr
                                                key={log.uuid}
                                                className="transition-colors hover:bg-slate-50/75"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="font-mono text-xs font-semibold text-slate-900">
                                                        {log.filename}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-slate-700">
                                                    {log.uploader_name}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-slate-800">
                                                    {log.total_rows}
                                                </td>
                                                <td className="px-6 py-4 text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-emerald-700">
                                                            {
                                                                log.successful_rows
                                                            }{' '}
                                                            berhasil
                                                        </span>
                                                        {log.failed_rows >
                                                            0 && (
                                                            <span className="font-medium text-rose-600">
                                                                (
                                                                {
                                                                    log.failed_rows
                                                                }{' '}
                                                                gagal)
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(log.status)}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-slate-500">
                                                    {log.created_at}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={route(
                                                            'employees.import.show',
                                                            log.uuid,
                                                        )}
                                                        className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
                                                    >
                                                        Rincian
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-12 text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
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
                                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                        />
                                    </svg>
                                </div>
                                <h4 className="text-sm font-semibold text-slate-900">
                                    Belum Ada Riwayat Import
                                </h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Unggah berkas CSV karyawan untuk memulai
                                    import data massal.
                                </p>
                                <div className="mt-4">
                                    <Link
                                        href={route('employees.import.create')}
                                        className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                                    >
                                        Mulai Import Pertama
                                    </Link>
                                </div>
                            </div>
                        )}

                        {logs.last_page > 1 && (
                            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                                <span>
                                    Halaman {logs.current_page} dari{' '}
                                    {logs.last_page}
                                </span>
                                <div className="flex gap-2">
                                    {logs.prev_page_url && (
                                        <Link
                                            href={logs.prev_page_url}
                                            className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                        >
                                            Sebelumnya
                                        </Link>
                                    )}
                                    {logs.next_page_url && (
                                        <Link
                                            href={logs.next_page_url}
                                            className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                        >
                                            Berikutnya
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
