import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { DisciplinarySummary } from '@/types/discipline';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface PaginatedDisciplinary {
    data: DisciplinarySummary[];
    current_page: number;
    last_page: number;
    total: number;
}

interface DisciplineIndexProps {
    myWarnings: DisciplinarySummary[];
    allWarnings: PaginatedDisciplinary | DisciplinarySummary[];
    canManage: boolean;
    filters: {
        level: string;
        status: string;
    };
}

export default function DisciplineIndex({
    myWarnings,
    allWarnings,
    canManage,
    filters,
}: DisciplineIndexProps) {
    const [activeTab, setActiveTab] = useState<'my' | 'all'>(
        myWarnings.length > 0 || !canManage ? 'my' : 'all',
    );

    const handleFilterChange = (key: string, value: string) => {
        router.get(
            route('discipline.index'),
            { ...filters, [key]: value },
            { preserveState: true, preserveScroll: true },
        );
    };

    const paginatedAll = Array.isArray(allWarnings)
        ? {
              data: allWarnings,
              current_page: 1,
              last_page: 1,
              total: allWarnings.length,
          }
        : allWarnings;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Peringatan Disiplin & Surat Peringatan (SP)
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pengelolaan tindakan kedisiplinan, penegakan tata
                            tertib kerja, dan konfirmasi tanda terima resmi.
                        </p>
                    </div>
                    {canManage && (
                        <Link
                            href={route('discipline.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                            Terbitkan Surat Peringatan
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Peringatan Disiplin Karyawan" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Tab Navigation */}
                    <div className="flex border-b border-gray-200 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={() => setActiveTab('my')}
                            className={`min-h-[44px] border-b-2 px-6 py-3 text-sm font-semibold transition ${
                                activeTab === 'my'
                                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                            }`}
                        >
                            Surat Peringatan Saya ({myWarnings.length})
                        </button>
                        {canManage && (
                            <button
                                type="button"
                                onClick={() => setActiveTab('all')}
                                className={`min-h-[44px] border-b-2 px-6 py-3 text-sm font-semibold transition ${
                                    activeTab === 'all'
                                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                }`}
                            >
                                Seluruh Peringatan Karyawan (
                                {paginatedAll.total})
                            </button>
                        )}
                    </div>

                    {/* Tab Content: Surat Peringatan Saya */}
                    {activeTab === 'my' && (
                        <div className="space-y-4">
                            {myWarnings.length === 0 ? (
                                <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">
                                        <svg
                                            className="h-6 w-6 text-emerald-600 dark:text-emerald-400"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                            />
                                        </svg>
                                    </div>
                                    <h3 className="mt-4 text-base font-bold text-gray-900 dark:text-gray-100">
                                        Catatan Disiplin Anda Bersih
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Tidak ada surat teguran atau surat
                                        peringatan resmi yang ditujukan kepada
                                        Anda.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {myWarnings.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 dark:border-gray-800 dark:bg-gray-800"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-mono text-xs font-bold text-gray-500 dark:text-gray-400">
                                                        {
                                                            item.warning_letter_number
                                                        }
                                                    </span>
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            item.warning_level_variant ===
                                                            'danger'
                                                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                                        }`}
                                                    >
                                                        {
                                                            item.warning_level_label
                                                        }
                                                    </span>
                                                </div>
                                                <h4 className="mt-2 text-base font-bold text-gray-900 dark:text-gray-100">
                                                    {item.subject}
                                                </h4>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                    Kategori:{' '}
                                                    {
                                                        item.violation_category_label
                                                    }
                                                </p>
                                                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
                                                    <div>
                                                        <span className="block font-medium text-gray-400">
                                                            Tanggal Terbit
                                                        </span>
                                                        <span className="font-semibold text-gray-900 dark:text-gray-200">
                                                            {item.issued_date}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="block font-medium text-gray-400">
                                                            Berlaku Sampai
                                                        </span>
                                                        <span className="font-semibold text-gray-900 dark:text-gray-200">
                                                            {item.valid_until}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700/60">
                                                <span
                                                    className={`inline-flex items-center text-xs font-medium ${
                                                        item.is_acknowledged
                                                            ? 'text-emerald-600 dark:text-emerald-400'
                                                            : 'text-amber-600 dark:text-amber-400'
                                                    }`}
                                                >
                                                    {item.is_acknowledged
                                                        ? 'Sudah Dikonfirmasi'
                                                        : 'Perlu Konfirmasi Tanda Terima'}
                                                </span>
                                                <Link
                                                    href={route(
                                                        'discipline.show',
                                                        item.uuid,
                                                    )}
                                                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                >
                                                    Buka Rincian &rarr;
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab Content: Seluruh Peringatan Karyawan (HR Admin) */}
                    {activeTab === 'all' && canManage && (
                        <div className="space-y-4">
                            {/* Filter Bar */}
                            <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-wrap items-center gap-3">
                                    <select
                                        value={filters.level}
                                        onChange={(e) =>
                                            handleFilterChange(
                                                'level',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">
                                            Semua Tingkat Peringatan
                                        </option>
                                        <option value="verbal_warning">
                                            Surat Teguran Tertulis
                                        </option>
                                        <option value="sp_1">
                                            Surat Peringatan I (SP-1)
                                        </option>
                                        <option value="sp_2">
                                            Surat Peringatan II (SP-2)
                                        </option>
                                        <option value="sp_3">
                                            Surat Peringatan III (SP-3)
                                        </option>
                                    </select>

                                    <select
                                        value={filters.status}
                                        onChange={(e) =>
                                            handleFilterChange(
                                                'status',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">
                                            Semua Status Masa Berlaku
                                        </option>
                                        <option value="active">
                                            Masih Berlaku
                                        </option>
                                        <option value="expired">
                                            Kedaluwarsa
                                        </option>
                                        <option value="revoked">
                                            Dicabut / Dibatalkan
                                        </option>
                                    </select>
                                </div>
                            </div>

                            {/* Table */}
                            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                        <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">
                                                    Nomor Surat
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Karyawan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tingkat & Kategori
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Masa Berlaku
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tanda Terima
                                                </th>
                                                <th className="px-6 py-3 text-right font-semibold">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                            {paginatedAll.data.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                                                    >
                                                        Belum ada catatan surat
                                                        peringatan karyawan yang
                                                        terdaftar.
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedAll.data.map(
                                                    (item) => (
                                                        <tr
                                                            key={item.id}
                                                            className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30"
                                                        >
                                                            <td className="px-6 py-4 font-mono font-bold text-gray-900 dark:text-gray-100">
                                                                {
                                                                    item.warning_letter_number
                                                                }
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                                    {
                                                                        item
                                                                            .employee
                                                                            ?.full_name
                                                                    }
                                                                </div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                    {
                                                                        item
                                                                            .employee
                                                                            ?.department
                                                                    }{' '}
                                                                    -{' '}
                                                                    {
                                                                        item
                                                                            .employee
                                                                            ?.position
                                                                    }
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <span
                                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                                        item.warning_level_variant ===
                                                                        'danger'
                                                                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                                                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                                                    }`}
                                                                >
                                                                    {
                                                                        item.warning_level_label
                                                                    }
                                                                </span>
                                                                <div className="mt-1 text-xs text-gray-500">
                                                                    {
                                                                        item.violation_category_label
                                                                    }
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-xs">
                                                                <div className="font-semibold text-gray-900 dark:text-gray-200">
                                                                    s.d.{' '}
                                                                    {
                                                                        item.valid_until
                                                                    }
                                                                </div>
                                                                <span
                                                                    className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                                        item.status ===
                                                                        'active'
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                                            : item.status ===
                                                                                'revoked'
                                                                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                                                              : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                                    }`}
                                                                >
                                                                    {
                                                                        item.status_label
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 text-xs">
                                                                {item.is_acknowledged ? (
                                                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                                                        Dikonfirmasi
                                                                        (
                                                                        {
                                                                            item.acknowledged_at
                                                                        }
                                                                        )
                                                                    </span>
                                                                ) : (
                                                                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                                                                        Belum
                                                                        Konfirmasi
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-4 text-right">
                                                                <Link
                                                                    href={route(
                                                                        'discipline.show',
                                                                        item.uuid,
                                                                    )}
                                                                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                                >
                                                                    Detail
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
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
