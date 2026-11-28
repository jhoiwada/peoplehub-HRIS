import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AppraisalSummary } from '@/types/performance';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface PaginatedAppraisals {
    data: AppraisalSummary[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

interface PerformanceIndexProps {
    myAppraisals: PaginatedAppraisals;
    teamAppraisals: PaginatedAppraisals;
    canManage: boolean;
    isHrAdmin: boolean;
}

export default function PerformanceIndex({
    myAppraisals,
    teamAppraisals,
    canManage,
    isHrAdmin,
}: PerformanceIndexProps) {
    const [activeTab, setActiveTab] = useState<'my' | 'team'>('my');

    const currentList = activeTab === 'my' ? myAppraisals : teamAppraisals;

    const getGradeBadge = (grade?: string) => {
        if (!grade) return null;
        switch (grade) {
            case 'A':
                return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
            case 'B':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
            case 'C':
                return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
            default:
                return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
        }
    };

    const getStatusBadge = (variant: string) => {
        switch (variant) {
            case 'warning':
                return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950 dark:text-amber-400';
            case 'info':
                return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950 dark:text-blue-400';
            case 'success':
                return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-400';
            default:
                return 'bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-400';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Penilaian Kinerja Karyawan & KPI
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Kelola siklus evaluasi berkala, pengisian
                            self-appraisal, dan penilaian performa atasan.
                        </p>
                    </div>

                    {isHrAdmin && (
                        <Link
                            href={route('performance.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                            + Inisiasi Lembar Evaluasi
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Penilaian Kinerja & KPI" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Tab Navigasi */}
                    {canManage && (
                        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setActiveTab('my')}
                                className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'my'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                }`}
                            >
                                Evaluasi Saya ({myAppraisals?.total ?? 0})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('team')}
                                className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'team'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                }`}
                            >
                                Antrean Evaluasi Tim (
                                {teamAppraisals?.total ?? 0})
                            </button>
                        </div>
                    )}

                    {/* Kontainer Daftar Penilaian */}
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        {!currentList ||
                        !currentList.data ||
                        currentList.data.length === 0 ? (
                            <div className="px-6 py-12 text-center">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {activeTab === 'my'
                                        ? 'Belum ada lembar evaluasi kinerja yang ditugaskan kepada Anda saat ini.'
                                        : 'Tidak ada lembar evaluasi tim bawahan yang memerlukan tindakan Anda.'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                                        <tr>
                                            {activeTab === 'team' && (
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Karyawan
                                                </th>
                                            )}
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Periode Evaluasi
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Atasan Penilai
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Status
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Skor / Grade
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Batas Waktu
                                            </th>
                                            <th className="px-6 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {currentList.data.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-700/30"
                                            >
                                                {activeTab === 'team' && (
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                            {
                                                                item.employee
                                                                    ?.full_name
                                                            }
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {
                                                                item.employee
                                                                    ?.employee_number
                                                            }{' '}
                                                            &bull;{' '}
                                                            {
                                                                item.employee
                                                                    ?.department
                                                            }
                                                        </div>
                                                    </td>
                                                )}
                                                <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-900 dark:text-gray-100">
                                                    {item.period_name}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-600 dark:text-gray-300">
                                                    {item.manager_name ??
                                                        'Belum ditentukan'}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getStatusBadge(
                                                            item.status_variant,
                                                        )}`}
                                                    >
                                                        {item.status_label}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {item.final_score !==
                                                        null &&
                                                    item.final_score !==
                                                        undefined ? (
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono font-bold text-gray-900 dark:text-gray-100">
                                                                {
                                                                    item.final_score
                                                                }
                                                            </span>
                                                            {item.final_grade && (
                                                                <span
                                                                    className={`rounded px-1.5 py-0.5 text-xs font-extrabold ${getGradeBadge(
                                                                        item.final_grade,
                                                                    )}`}
                                                                >
                                                                    Grade{' '}
                                                                    {
                                                                        item.final_grade
                                                                    }
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">
                                                            Belum dinilai
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500">
                                                    {item.due_date ?? '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right">
                                                    <Link
                                                        href={route(
                                                            'performance.show',
                                                            item.uuid,
                                                        )}
                                                        className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                                    >
                                                        Lihat Formulir
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
