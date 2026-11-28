import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    ExitInterviewItem,
    ExitInterviewMetrics,
    MyExitInterview,
    ReasonOption,
    StatusOption,
} from '@/types/exitInterview';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    interviews: {
        data: ExitInterviewItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    my_interview?: MyExitInterview | null;
    metrics: ExitInterviewMetrics;
    filters: {
        status?: string;
        reason?: string;
        search?: string;
    };
    statuses: StatusOption[];
    reasons: ReasonOption[];
    is_hr_or_admin: boolean;
}

export default function Index({
    interviews,
    my_interview,
    metrics,
    filters,
    statuses,
    reasons,
    is_hr_or_admin,
}: Props) {
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [reasonFilter, setReasonFilter] = useState(filters.reason || '');
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('exit-interviews.index'),
            {
                status: statusFilter || undefined,
                reason: reasonFilter || undefined,
                search: searchQuery || undefined,
            },
            { preserveState: true },
        );
    };

    const handleReset = () => {
        setStatusFilter('');
        setReasonFilter('');
        setSearchQuery('');
        router.get(route('exit-interviews.index'));
    };

    const renderStatusBadge = (label: string, color: string) => {
        const colorClasses: Record<string, string> = {
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            amber: 'bg-amber-100 text-amber-800 border-amber-200',
            green: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            gray: 'bg-gray-100 text-gray-800 border-gray-200',
        };
        const cls = colorClasses[color] || colorClasses.gray;
        return (
            <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}
            >
                {label}
            </span>
        );
    };

    const renderReasonBadge = (label?: string | null) => {
        if (!label) {
            return (
                <span className="text-xs italic text-gray-400">
                    Belum diisi
                </span>
            );
        }
        return (
            <span className="inline-flex items-center rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {label}
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Wawancara Keluar & Exit Interview
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-600">
                            Pengelolaan umpan balik pengunduran diri karyawan,
                            evaluasi akhir kerja, dan intelijen retensi.
                        </p>
                    </div>
                    {is_hr_or_admin && (
                        <div className="flex items-center gap-2">
                            <Link
                                href={route('exit-interviews.analytics')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                <svg
                                    className="mr-1.5 h-4 w-4 text-gray-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                    />
                                </svg>
                                Analitik Turnover
                            </Link>
                            <Link
                                href={route('exit-interviews.create')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                <svg
                                    className="mr-1.5 h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                                Jadwalkan Wawancara
                            </Link>
                        </div>
                    )}
                </div>
            }
        >
            <Head title="Wawancara Keluar & Exit Interview" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Banner Sesi Saya (ESS) jika ada sesi yang dijadwalkan */}
                {my_interview && (
                    <div className="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-blue-50 p-5 shadow-sm">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                                        Sesi Pribadi Anda
                                    </span>
                                    {renderStatusBadge(
                                        my_interview.status_label,
                                        my_interview.status_color,
                                    )}
                                </div>
                                <h3 className="mt-2 text-lg font-bold text-gray-900">
                                    Kuesioner Wawancara Keluar Anda
                                </h3>
                                <p className="mt-1 text-sm text-gray-600">
                                    Jadwal:{' '}
                                    <span className="font-medium text-gray-800">
                                        {my_interview.interview_date}
                                    </span>
                                    . Masukan jujur Anda sangat berharga bagi
                                    peningkatan budaya kerja dan fasilitas
                                    perusahaan.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {my_interview.status !== 'completed' ? (
                                    <Link
                                        href={route(
                                            'exit-interviews.fill',
                                            my_interview.uuid,
                                        )}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow transition-colors hover:bg-indigo-700"
                                    >
                                        Isi Kuesioner Sekarang
                                        <svg
                                            className="ml-1.5 h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M14 5l7 7m0 0l-7 7m7-7H3"
                                            />
                                        </svg>
                                    </Link>
                                ) : (
                                    <Link
                                        href={route(
                                            'exit-interviews.show',
                                            my_interview.uuid,
                                        )}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                                    >
                                        Lihat Ringkasan Selesai
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Kartu Metrik HR */}
                {is_hr_or_admin && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Total Sesi
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-gray-900">
                                {metrics.total}
                            </p>
                        </div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
                                Dijadwalkan
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-blue-700">
                                {metrics.scheduled}
                            </p>
                        </div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-amber-600">
                                Menunggu HR
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-amber-700">
                                {metrics.submitted}
                            </p>
                        </div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
                                Selesai
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                                {metrics.completed}
                            </p>
                        </div>
                        <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:col-span-1">
                            <p className="text-xs font-medium uppercase tracking-wider text-rose-600">
                                Turnover Preventable
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-rose-700">
                                {metrics.preventable}
                            </p>
                        </div>
                    </div>
                )}

                {/* Filter Bar (Khusus HR) */}
                {is_hr_or_admin && (
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <form
                            onSubmit={handleSearch}
                            className="grid grid-cols-1 items-end gap-3 sm:grid-cols-4"
                        >
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700">
                                    Cari Karyawan / NIP
                                </label>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    placeholder="Nama atau NIP..."
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700">
                                    Status Sesi
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">Semua Status</option>
                                    {statuses.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700">
                                    Alasan Utama
                                </label>
                                <select
                                    value={reasonFilter}
                                    onChange={(e) =>
                                        setReasonFilter(e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">Semua Alasan</option>
                                    {reasons.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="submit"
                                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black"
                                >
                                    Filter
                                </button>
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                                >
                                    Reset
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Tabel Sesi Wawancara Keluar */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                        <h3 className="text-base font-bold text-gray-900">
                            {is_hr_or_admin
                                ? 'Daftar Sesi Exit Interview'
                                : 'Riwayat Wawancara Keluar'}
                        </h3>
                        <span className="text-xs text-gray-500">
                            Total {interviews.total} data
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                <tr>
                                    <th className="px-6 py-3.5">Karyawan</th>
                                    <th className="px-6 py-3.5">
                                        Departemen & Posisi
                                    </th>
                                    <th className="px-6 py-3.5">Tanggal</th>
                                    <th className="px-6 py-3.5">
                                        Alasan Utama
                                    </th>
                                    <th className="px-6 py-3.5">
                                        Skor Rata-rata
                                    </th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {interviews.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-6 py-12 text-center text-gray-500"
                                        >
                                            <svg
                                                className="mx-auto mb-3 h-12 w-12 text-gray-300"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.5}
                                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                />
                                            </svg>
                                            <p className="font-medium text-gray-700">
                                                Tidak ada data wawancara keluar
                                                ditemukan.
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Belum ada sesi wawancara yang
                                                dijadwalkan.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    interviews.data.map((item) => (
                                        <tr
                                            key={item.uuid}
                                            className="transition-colors hover:bg-gray-50/75"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <div className="font-bold text-gray-900">
                                                    {item.employee_name}
                                                </div>
                                                <div className="font-mono text-xs text-gray-500">
                                                    {item.employee_number}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <div className="text-gray-900">
                                                    {item.department_name}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {item.position_name}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-700">
                                                {item.interview_date}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                {renderReasonBadge(
                                                    item.primary_reason_label,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                {item.average_rating > 0 ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-bold text-gray-900">
                                                            {
                                                                item.average_rating
                                                            }
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            / 5.0
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs italic text-gray-400">
                                                        Belum dinilai
                                                    </span>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                {renderStatusBadge(
                                                    item.status_label,
                                                    item.status_color,
                                                )}
                                                {item.is_preventable !== null &&
                                                    item.is_preventable !==
                                                        undefined && (
                                                        <div className="mt-1">
                                                            <span
                                                                className={`py-0.2 inline-flex items-center rounded px-1.5 text-[10px] font-semibold ${item.is_preventable ? 'border border-rose-200 bg-rose-50 text-rose-700' : 'border border-slate-200 bg-slate-50 text-slate-600'}`}
                                                            >
                                                                {item.is_preventable
                                                                    ? 'Preventable'
                                                                    : 'Unpreventable'}
                                                            </span>
                                                        </div>
                                                    )}
                                            </td>
                                            <td className="space-x-2 whitespace-nowrap px-6 py-4 text-right">
                                                {item.status !==
                                                    'completed' && (
                                                    <Link
                                                        href={route(
                                                            'exit-interviews.fill',
                                                            item.uuid,
                                                        )}
                                                        className="inline-flex min-h-[36px] items-center rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                                                    >
                                                        Isi Kuesioner
                                                    </Link>
                                                )}
                                                <Link
                                                    href={route(
                                                        'exit-interviews.show',
                                                        item.uuid,
                                                    )}
                                                    className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                                                >
                                                    Detail
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Links */}
                    {interviews.links.length > 3 && (
                        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
                            <div className="text-xs text-gray-500">
                                Halaman {interviews.current_page} dari{' '}
                                {interviews.last_page}
                            </div>
                            <div className="flex items-center gap-1">
                                {interviews.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveState
                                        className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                                            link.active
                                                ? 'bg-indigo-600 text-white'
                                                : link.url
                                                  ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                                  : 'cursor-not-allowed text-gray-300'
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
