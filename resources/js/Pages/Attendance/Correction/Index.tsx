import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CorrectionItem } from '@/types/attendance-correction';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
}

interface Props {
    myCorrections: PaginatedData<CorrectionItem> | null;
    teamCorrections: PaginatedData<CorrectionItem> | null;
    canApprove: boolean;
}

export default function CorrectionIndex({
    myCorrections,
    teamCorrections,
    canApprove,
}: Props) {
    const [activeTab, setActiveTab] = useState<'my' | 'team'>('my');

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Disetujui
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        Ditolak
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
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
                            href={route('attendance.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Presensi"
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
                                Koreksi Absensi
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Pengajuan perbaikan jam masuk atau pulang jika
                                terjadi kendala teknis atau dinas lapangan.
                            </p>
                        </div>
                    </div>

                    <Link
                        href={route('attendance.corrections.create')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                        Ajukan Koreksi
                    </Link>
                </div>
            }
        >
            <Head title="Koreksi Absensi" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {/* Tab Seleksi */}
                    {canApprove && (
                        <div className="flex border-b border-slate-200">
                            <button
                                type="button"
                                onClick={() => setActiveTab('my')}
                                className={`min-h-[44px] border-b-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'my'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                Pengajuan Saya
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('team')}
                                className={`min-h-[44px] border-b-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'team'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                Verifikasi Tim
                            </button>
                        </div>
                    )}

                    {/* Tab: Pengajuan Saya */}
                    {activeTab === 'my' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 p-4">
                                <h3 className="text-sm font-bold text-slate-800">
                                    Riwayat Pengajuan Koreksi Absensi
                                </h3>
                                <span className="text-xs text-slate-500">
                                    Total: {myCorrections?.total ?? 0} pengajuan
                                </span>
                            </div>

                            {!myCorrections ||
                            myCorrections.data.length === 0 ? (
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
                                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                            />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-semibold text-slate-800">
                                        Belum Ada Pengajuan
                                    </p>
                                    <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                                        Anda belum pernah mengajukan koreksi jam
                                        kehadiran.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-700">
                                            <tr>
                                                <th className="px-6 py-3.5">
                                                    Tanggal Absensi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jenis Koreksi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jam Masuk Diajukan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jam Pulang Diajukan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Alasan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3.5 text-right">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {myCorrections.data.map((item) => (
                                                <tr
                                                    key={item.uuid}
                                                    className="transition-colors hover:bg-slate-50/80"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                                                        {item.date}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-700">
                                                        {
                                                            item.correction_type_label
                                                        }
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-xs text-slate-800">
                                                        {item.requested_clock_in ??
                                                            '-'}
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-xs text-slate-800">
                                                        {item.requested_clock_out ??
                                                            '-'}
                                                    </td>
                                                    <td className="max-w-xs truncate px-6 py-4 text-slate-600">
                                                        {item.reason}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        {getStatusBadge(
                                                            item.status,
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                                        <Link
                                                            href={route(
                                                                'attendance.corrections.show',
                                                                item.uuid,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                                                        >
                                                            Rincian &rarr;
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab: Verifikasi Tim */}
                    {activeTab === 'team' && canApprove && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 p-4">
                                <h3 className="text-sm font-bold text-slate-800">
                                    Antrean Verifikasi Koreksi Tim
                                </h3>
                                <span className="text-xs text-slate-500">
                                    Total: {teamCorrections?.total ?? 0}{' '}
                                    pengajuan
                                </span>
                            </div>

                            {!teamCorrections ||
                            teamCorrections.data.length === 0 ? (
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
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-semibold text-slate-800">
                                        Semua Terverifikasi
                                    </p>
                                    <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                                        Tidak ada permohonan koreksi absensi
                                        yang menunggu persetujuan Anda saat ini.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-700">
                                            <tr>
                                                <th className="px-6 py-3.5">
                                                    Nama Karyawan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Tanggal
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Jenis
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Waktu Diajukan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Alasan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3.5 text-right">
                                                    Tindakan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {teamCorrections.data.map(
                                                (item) => (
                                                    <tr
                                                        key={item.uuid}
                                                        className="transition-colors hover:bg-slate-50/80"
                                                    >
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            <div className="font-semibold text-slate-900">
                                                                {
                                                                    item.employee_name
                                                                }
                                                            </div>
                                                            <div className="text-xs text-slate-500">
                                                                {
                                                                    item.employee_number
                                                                }{' '}
                                                                -{' '}
                                                                {
                                                                    item.department
                                                                }
                                                            </div>
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-800">
                                                            {item.date}
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-700">
                                                            {
                                                                item.correction_type_label
                                                            }
                                                        </td>
                                                        <td className="px-6 py-4 font-mono text-xs text-slate-800">
                                                            Masuk:{' '}
                                                            {item.requested_clock_in ??
                                                                '-'}
                                                            <br />
                                                            Pulang:{' '}
                                                            {item.requested_clock_out ??
                                                                '-'}
                                                        </td>
                                                        <td className="max-w-xs truncate px-6 py-4 text-slate-600">
                                                            {item.reason}
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            {getStatusBadge(
                                                                item.status,
                                                            )}
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 text-right">
                                                            <Link
                                                                href={route(
                                                                    'attendance.corrections.show',
                                                                    item.uuid,
                                                                )}
                                                                className="inline-flex min-h-[44px] items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                                                            >
                                                                Periksa &rarr;
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
