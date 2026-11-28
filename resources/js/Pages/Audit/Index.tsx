import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AuditDetail,
    AuditIndexProps,
    AuditLog,
    AuditSeverity,
} from '@/types/audit';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

export default function Index({
    logs,
    filters,
    metrics,
    options,
}: AuditIndexProps) {
    const [logName, setLogName] = useState(filters.log_name || '');
    const [event, setEvent] = useState(filters.event || '');
    const [severity, setSeverity] = useState(filters.severity || '');
    const [search, setSearch] = useState(filters.search || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const [selectedLogId, setSelectedLogId] = useState<number | null>(null);
    const [detailLog, setDetailLog] = useState<AuditDetail | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    const [detailError, setDetailError] = useState<string | null>(null);

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('audit.index'),
            {
                log_name: logName || undefined,
                event: event || undefined,
                severity: severity || undefined,
                search: search || undefined,
                start_date: startDate || undefined,
                end_date: endDate || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleResetFilters = () => {
        setLogName('');
        setEvent('');
        setSeverity('');
        setSearch('');
        setStartDate('');
        setEndDate('');
        router.get(route('audit.index'), {}, { preserveState: true });
    };

    const handleExportCsv = () => {
        const queryParams = new URLSearchParams();
        if (logName) queryParams.set('log_name', logName);
        if (event) queryParams.set('event', event);
        if (severity) queryParams.set('severity', severity);
        if (search) queryParams.set('search', search);
        if (startDate) queryParams.set('start_date', startDate);
        if (endDate) queryParams.set('end_date', endDate);

        const url = `${route('audit.export')}?${queryParams.toString()}`;
        window.location.href = url;
    };

    const openDetailModal = async (logItem: AuditLog) => {
        setSelectedLogId(logItem.id);
        setIsLoadingDetail(true);
        setDetailError(null);
        setDetailLog(null);

        try {
            const response = await fetch(route('audit.show', logItem.id), {
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Gagal memuat rincian log audit.');
            }

            const data: AuditDetail = await response.json();
            setDetailLog(data);
        } catch (err: unknown) {
            setDetailError(
                err instanceof Error
                    ? err.message
                    : 'Terjadi kesalahan sistem.',
            );
        } finally {
            setIsLoadingDetail(false);
        }
    };

    const closeDetailModal = () => {
        setSelectedLogId(null);
        setDetailLog(null);
        setDetailError(null);
    };

    const getSeverityBadgeClass = (level: AuditSeverity) => {
        switch (level) {
            case 'critical':
                return 'bg-red-100 text-red-800 border border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-800';
            case 'warning':
                return 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800';
            case 'info':
            default:
                return 'bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800';
        }
    };

    const getSeverityLabel = (level: AuditSeverity) => {
        switch (level) {
            case 'critical':
                return 'Kritis';
            case 'warning':
                return 'Peringatan';
            case 'info':
            default:
                return 'Informasi';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                        Audit Log & Rekam Keamanan
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Pencatatan jejak audit sistem, mutasi data sensitif, dan
                        log autentikasi pengguna (Kepatuhan UU PDP & ISO 27001).
                    </p>
                </div>
            }
        >
            <Head title="Audit Log & Rekam Keamanan" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Metrik Keamanan */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Aktivitas Hari Ini
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M13 10V3L4 14h7v7l9-11h-7z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {metrics.today_total.toLocaleString('id-ID')}
                            </p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Seluruh pencatatan event hari ini
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Login Gagal Hari Ini
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
                                {metrics.failed_logins_today.toLocaleString(
                                    'id-ID',
                                )}
                            </p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Percobaan autentikasi tidak valid
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Aktivitas Kritis
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
                                {metrics.critical_today.toLocaleString('id-ID')}
                            </p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Mutasi berisiko tinggi hari ini
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Total Bulan Ini
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {metrics.month_total.toLocaleString('id-ID')}
                            </p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Akumulasi rekaman bulan kalender ini
                            </p>
                        </div>
                    </div>

                    {/* Filter dan Ekspor Bar */}
                    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <form
                            onSubmit={handleFilterSubmit}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                                <div>
                                    <label
                                        htmlFor="log_name"
                                        className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Modul Kategori
                                    </label>
                                    <select
                                        id="log_name"
                                        value={logName}
                                        onChange={(e) =>
                                            setLogName(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">Semua Modul</option>
                                        {options.log_names.map((opt) => (
                                            <option
                                                key={opt.value}
                                                value={opt.value}
                                            >
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="event"
                                        className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Jenis Aksi / Event
                                    </label>
                                    <select
                                        id="event"
                                        value={event}
                                        onChange={(e) =>
                                            setEvent(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">Semua Event</option>
                                        {options.events.map((opt) => (
                                            <option
                                                key={opt.value}
                                                value={opt.value}
                                            >
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="severity"
                                        className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Tingkat Severity
                                    </label>
                                    <select
                                        id="severity"
                                        value={severity}
                                        onChange={(e) =>
                                            setSeverity(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">Semua Tingkat</option>
                                        {options.severities.map((opt) => (
                                            <option
                                                key={opt.value}
                                                value={opt.value}
                                            >
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="start_date"
                                        className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Tanggal Mulai
                                    </label>
                                    <input
                                        id="start_date"
                                        type="date"
                                        value={startDate}
                                        onChange={(e) =>
                                            setStartDate(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="end_date"
                                        className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Tanggal Akhir
                                    </label>
                                    <input
                                        id="end_date"
                                        type="date"
                                        value={endDate}
                                        onChange={(e) =>
                                            setEndDate(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="search"
                                        className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Cari Deskripsi / IP
                                    </label>
                                    <input
                                        id="search"
                                        type="text"
                                        placeholder="cth. 127.0.0.1, gaji"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-2 dark:border-gray-700">
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="submit"
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500"
                                    >
                                        Terapkan Filter
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                    >
                                        Reset
                                    </button>
                                </div>

                                <div>
                                    <button
                                        type="button"
                                        onClick={handleExportCsv}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 shadow-sm hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                                    >
                                        <svg
                                            className="mr-2 h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                            />
                                        </svg>
                                        Ekspor CSV
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Tabel Log Aktivitas */}
                    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-4 py-3">
                                            Waktu (WIB)
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Tingkat
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Kategori
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Event
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Pengguna
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Aktivitas
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Alamat IP
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-4 py-3 text-right"
                                        >
                                            Rincian
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                    {logs.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-4 py-12 text-center text-gray-500 dark:text-gray-400"
                                            >
                                                Tidak ditemukan log aktivitas
                                                yang sesuai dengan kriteria
                                                filter saat ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.data.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                                                    <div>{item.created_at}</div>
                                                    <div className="text-[11px] text-gray-400 dark:text-gray-500">
                                                        {item.created_at_human}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <span
                                                        className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${getSeverityBadgeClass(item.severity)}`}
                                                    >
                                                        {getSeverityLabel(
                                                            item.severity,
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-800 dark:text-gray-200">
                                                    {item.log_name_label}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-xs">
                                                    <span className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                                        {item.event ||
                                                            'default'}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-xs">
                                                    {item.causer ? (
                                                        <div>
                                                            <div className="font-medium text-gray-900 dark:text-gray-100">
                                                                {
                                                                    item.causer
                                                                        .name
                                                                }
                                                            </div>
                                                            <div className="text-[11px] text-gray-500 dark:text-gray-400">
                                                                {
                                                                    item.causer
                                                                        .email
                                                                }
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="italic text-gray-400">
                                                            Sistem / Anonim
                                                        </span>
                                                    )}
                                                </td>
                                                <td
                                                    className="max-w-xs truncate px-4 py-3 text-xs text-gray-900 dark:text-gray-100"
                                                    title={item.description}
                                                >
                                                    {item.description}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
                                                    {item.ip_address || '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openDetailModal(
                                                                item,
                                                            )
                                                        }
                                                        className="inline-flex min-h-[38px] items-center justify-center rounded border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                                    >
                                                        {item.has_diff
                                                            ? 'Lihat Diff'
                                                            : 'Detail'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Paginasi */}
                        {logs.links.length > 3 && (
                            <div className="flex flex-wrap items-center justify-between border-t border-gray-200 px-4 py-3 dark:border-gray-700 sm:px-6">
                                <div className="text-xs text-gray-600 dark:text-gray-400">
                                    Menampilkan {logs.from || 0} sampai{' '}
                                    {logs.to || 0} dari total {logs.total} data
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {logs.links.map((link, idx) => (
                                        <Link
                                            key={idx}
                                            href={link.url || '#'}
                                            preserveScroll
                                            preserveState
                                            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded px-3 py-1 text-xs font-medium ${
                                                link.active
                                                    ? 'bg-blue-600 text-white dark:bg-blue-600'
                                                    : link.url
                                                      ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                                                      : 'cursor-not-allowed border border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-600'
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
            </div>

            {/* Modal Detail & Diff Inspector */}
            {selectedLogId !== null && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-headline"
                >
                    <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                            <div>
                                <h3
                                    id="modal-headline"
                                    className="text-lg font-bold text-gray-900 dark:text-gray-100"
                                >
                                    Rincian Jejak Audit #{selectedLogId}
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Catatan rekaman aktivitas sistem dan
                                    inspeksi perbandingan data.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeDetailModal}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:text-slate-300 dark:hover:text-white"
                                aria-label="Tutup modal"
                            >
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        {isLoadingDetail ? (
                            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent align-[-0.125em]" />
                                <p className="mt-3 text-sm">
                                    Memuat informasi rekaman log...
                                </p>
                            </div>
                        ) : detailError ? (
                            <div className="py-6 text-center text-sm text-red-600 dark:text-red-400">
                                {detailError}
                            </div>
                        ) : detailLog ? (
                            <div className="mt-4 space-y-6">
                                {/* Metadata Grid */}
                                <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 text-xs dark:bg-gray-900/60 sm:grid-cols-2">
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Waktu Rekaman:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {detailLog.created_at} (
                                            {detailLog.created_at_human})
                                        </p>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Tingkat Severity:
                                        </span>
                                        <p className="mt-0.5">
                                            <span
                                                className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${getSeverityBadgeClass(detailLog.severity)}`}
                                            >
                                                {getSeverityLabel(
                                                    detailLog.severity,
                                                )}
                                            </span>
                                        </p>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Modul Kategori:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {detailLog.log_name_label} (
                                            {detailLog.log_name || 'default'})
                                        </p>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Jenis Event:
                                        </span>
                                        <p className="mt-0.5 font-mono text-gray-900 dark:text-gray-100">
                                            {detailLog.event || '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Pengguna Pelaksana (Aktor):
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {detailLog.causer
                                                ? `${detailLog.causer.name} (${detailLog.causer.email})`
                                                : 'Sistem / Anonim'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Alamat IP:
                                        </span>
                                        <p className="mt-0.5 font-mono text-gray-900 dark:text-gray-100">
                                            {detailLog.ip_address || '-'}
                                        </p>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Deskripsi Aktivitas:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {detailLog.description}
                                        </p>
                                    </div>
                                    {detailLog.user_agent && (
                                        <div className="sm:col-span-2">
                                            <span className="font-semibold text-gray-500 dark:text-gray-400">
                                                Perangkat / User Agent:
                                            </span>
                                            <p className="mt-0.5 break-all font-mono text-[11px] text-gray-700 dark:text-gray-300">
                                                {detailLog.user_agent}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Inspeksi Diff Perubahan Nilai */}
                                <div>
                                    <h4 className="mb-2 text-sm font-bold text-gray-900 dark:text-gray-100">
                                        Perbandingan Perubahan Nilai (Data Diff)
                                    </h4>
                                    {Object.keys(detailLog.diff).length ===
                                    0 ? (
                                        <p className="text-xs italic text-gray-500">
                                            Tidak ada mutasi atribut spesifik
                                            (event berupa aksi tanpa perubahan
                                            field langsung).
                                        </p>
                                    ) : (
                                        <div className="overflow-x-auto rounded border border-gray-200 dark:border-gray-700">
                                            <table className="min-w-full divide-y divide-gray-200 text-left text-xs dark:divide-gray-700">
                                                <thead className="bg-gray-50 font-semibold text-gray-600 dark:bg-gray-900 dark:text-gray-300">
                                                    <tr>
                                                        <th className="px-3 py-2">
                                                            Nama Kolom
                                                        </th>
                                                        <th className="px-3 py-2">
                                                            Nilai Sebelumnya
                                                        </th>
                                                        <th className="px-3 py-2">
                                                            Nilai Sesudahnya
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200 font-mono dark:divide-gray-700">
                                                    {Object.entries(
                                                        detailLog.diff,
                                                    ).map(([key, val]) => (
                                                        <tr key={key}>
                                                            <td className="bg-gray-50/50 px-3 py-2 font-medium text-gray-800 dark:bg-gray-900/30 dark:text-gray-200">
                                                                {key}
                                                            </td>
                                                            <td className="max-w-xs break-all bg-red-50/50 px-3 py-2 text-red-700 dark:bg-red-950/20 dark:text-red-300">
                                                                {val.old !==
                                                                    null &&
                                                                val.old !==
                                                                    undefined
                                                                    ? JSON.stringify(
                                                                          val.old,
                                                                      )
                                                                    : '-'}
                                                            </td>
                                                            <td className="max-w-xs break-all bg-emerald-50/50 px-3 py-2 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300">
                                                                {val.new !==
                                                                    null &&
                                                                val.new !==
                                                                    undefined
                                                                    ? JSON.stringify(
                                                                          val.new,
                                                                      )
                                                                    : '-'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {/* Raw Properties Tambahan (jika ada properti non-diff) */}
                                {detailLog.properties &&
                                    Object.keys(detailLog.properties).length >
                                        0 && (
                                        <div>
                                            <h4 className="mb-1 text-xs font-semibold text-gray-600 dark:text-gray-400">
                                                Metadata Konteks Tambahan
                                            </h4>
                                            <pre className="max-h-40 overflow-x-auto rounded bg-gray-100 p-3 font-mono text-[11px] text-gray-800 dark:bg-gray-900 dark:text-gray-200">
                                                {JSON.stringify(
                                                    detailLog.properties,
                                                    null,
                                                    2,
                                                )}
                                            </pre>
                                        </div>
                                    )}
                            </div>
                        ) : null}

                        <div className="mt-6 flex justify-end border-t border-gray-200 pt-3 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={closeDetailModal}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
