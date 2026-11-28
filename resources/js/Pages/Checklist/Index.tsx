import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ChecklistSummary } from '@/types/checklist';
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
    onboarding: PaginatedData<ChecklistSummary>;
    offboarding: PaginatedData<ChecklistSummary>;
    canManage: boolean;
}

export default function ChecklistIndex({
    onboarding,
    offboarding,
    canManage,
}: Props) {
    const [activeTab, setActiveTab] = useState<'onboarding' | 'offboarding'>(
        'onboarding',
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Selesai
                    </span>
                );
            case 'cancelled':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        Dibatalkan
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Dalam Proses
                    </span>
                );
        }
    };

    const currentList = activeTab === 'onboarding' ? onboarding : offboarding;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900">
                            Checklist Onboarding & Offboarding
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Pantau kesiapan personil baru dan kepatuhan serah
                            terima aset saat akhir masa tugas karyawan.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href={route('checklists.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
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
                            Inisiasi Checklist Karyawan
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Checklist Onboarding & Offboarding" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {/* Tab Seleksi */}
                    <div className="flex border-b border-slate-200">
                        <button
                            type="button"
                            onClick={() => setActiveTab('onboarding')}
                            className={`min-h-[44px] border-b-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                                activeTab === 'onboarding'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                            }`}
                        >
                            Onboarding Karyawan Baru{' '}
                            <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                {onboarding.total}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('offboarding')}
                            className={`min-h-[44px] border-b-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                                activeTab === 'offboarding'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                            }`}
                        >
                            Offboarding Karyawan Keluar{' '}
                            <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                {offboarding.total}
                            </span>
                        </button>
                    </div>

                    {/* Tabel Daftar Checklist */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="text-base font-semibold text-slate-900">
                                {activeTab === 'onboarding'
                                    ? 'Daftar Karyawan dalam Masa Onboarding'
                                    : 'Daftar Karyawan dalam Proses Offboarding'}
                            </h3>
                            <p className="text-xs text-slate-500">
                                Klik tombol Kelola Tugas untuk memeriksa daftar
                                butir tugas per kategori divisi.
                            </p>
                        </div>

                        {currentList.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-slate-600">
                                    <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold">
                                                Karyawan
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Progres Tugas
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Target Selesai
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 font-semibold">
                                                Tanggal Mulai
                                            </th>
                                            <th className="px-6 py-3 text-right font-semibold">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {currentList.data.map((c) => (
                                            <tr
                                                key={c.uuid}
                                                className="transition-colors hover:bg-slate-50/75"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {c.employee_name}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {c.employee_number} |{' '}
                                                        {c.department} -{' '}
                                                        {c.position}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="w-48">
                                                        <div className="flex items-center justify-between text-xs">
                                                            <span className="font-semibold text-slate-800">
                                                                {
                                                                    c.completion_percentage
                                                                }
                                                                %
                                                            </span>
                                                            <span className="text-slate-500">
                                                                {
                                                                    c.completed_tasks
                                                                }
                                                                /{c.total_tasks}{' '}
                                                                selesai
                                                            </span>
                                                        </div>
                                                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                            <div
                                                                className={`h-full transition-all duration-300 ${
                                                                    c.completion_percentage ===
                                                                    100
                                                                        ? 'bg-emerald-500'
                                                                        : 'bg-indigo-600'
                                                                }`}
                                                                style={{
                                                                    width: `${c.completion_percentage}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-slate-700">
                                                    {c.target_completion_date ||
                                                        '-'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(c.status)}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-slate-500">
                                                    {c.created_at}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={route(
                                                            'checklists.show',
                                                            c.uuid,
                                                        )}
                                                        className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
                                                    >
                                                        Kelola Tugas
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-12 text-center text-slate-500">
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
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                        />
                                    </svg>
                                </div>
                                <h4 className="text-sm font-semibold text-slate-900">
                                    Tidak Ada Alur Aktif
                                </h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Saat ini belum ada karyawan yang terdaftar
                                    dalam alur {activeTab}.
                                </p>
                            </div>
                        )}

                        {currentList.last_page > 1 && (
                            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                                <span>
                                    Halaman {currentList.current_page} dari{' '}
                                    {currentList.last_page}
                                </span>
                                <div className="flex gap-2">
                                    {currentList.prev_page_url && (
                                        <Link
                                            href={currentList.prev_page_url}
                                            className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                        >
                                            Sebelumnya
                                        </Link>
                                    )}
                                    {currentList.next_page_url && (
                                        <Link
                                            href={currentList.next_page_url}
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
