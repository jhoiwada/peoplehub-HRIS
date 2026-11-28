import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { TrainingSummary } from '@/types/training';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface PaginatedTrainings {
    data: TrainingSummary[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

interface TrainingIndexProps {
    myTrainings: PaginatedTrainings;
    teamTrainings: PaginatedTrainings;
    canManage: boolean;
}

export default function TrainingIndex({
    myTrainings,
    teamTrainings,
    canManage,
}: TrainingIndexProps) {
    const [activeTab, setActiveTab] = useState<'my' | 'team'>('my');

    const currentList = activeTab === 'my' ? myTrainings : teamTrainings;

    const getStatusBadge = (variant: string) => {
        switch (variant) {
            case 'warning':
                return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950 dark:text-amber-400';
            case 'info':
                return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950 dark:text-blue-400';
            case 'danger':
                return 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950 dark:text-rose-400';
            case 'success':
                return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-400';
            default:
                return 'bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-400';
        }
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pelatihan Karyawan & Sertifikasi Profesi
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pengembangan kompetensi staf, pelacakan anggaran
                            pelatihan, dan validitas sertifikasi resmi.
                        </p>
                    </div>

                    <Link
                        href={route('trainings.create')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    >
                        + Ajukan Pelatihan / Sertifikasi
                    </Link>
                </div>
            }
        >
            <Head title="Pelatihan & Sertifikasi Karyawan" />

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
                                Pelatihan Saya ({myTrainings?.total ?? 0})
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
                                Antrean Tim Bawahan ({teamTrainings?.total ?? 0}
                                )
                            </button>
                        </div>
                    )}

                    {/* Tabel Daftar Pelatihan */}
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        {!currentList ||
                        !currentList.data ||
                        currentList.data.length === 0 ? (
                            <div className="px-6 py-12 text-center">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {activeTab === 'my'
                                        ? 'Belum ada data pelatihan atau sertifikasi yang Anda ajukan.'
                                        : 'Tidak ada pengajuan pelatihan dari tim bawahan yang menunggu tindakan Anda.'}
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
                                                Judul Pelatihan / Sertifikasi
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Penyelenggara
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Jadwal Pelaksanaan
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Estimasi Biaya
                                            </th>
                                            <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Status & Sertifikat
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
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                        {item.title}
                                                    </div>
                                                    <span className="inline-block text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                                        {
                                                            item.training_type_label
                                                        }
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    {item.provider}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-600 dark:text-gray-400">
                                                    {item.start_date} -{' '}
                                                    {item.end_date}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-gray-900 dark:text-gray-100">
                                                    {formatCurrency(item.cost)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="flex flex-col gap-1">
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getStatusBadge(
                                                                item.status_variant,
                                                            )}`}
                                                        >
                                                            {item.status_label}
                                                        </span>
                                                        {item.certificate_no && (
                                                            <span className="font-mono text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                                                                No:{' '}
                                                                {
                                                                    item.certificate_no
                                                                }
                                                            </span>
                                                        )}
                                                        {item.is_expired && (
                                                            <span className="inline-flex rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                                                                Sertifikat
                                                                Kedaluwarsa
                                                            </span>
                                                        )}
                                                        {item.is_expiring_soon && (
                                                            <span className="inline-flex rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                                                Kedaluwarsa &lt;
                                                                60 Hari
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right">
                                                    <Link
                                                        href={route(
                                                            'trainings.show',
                                                            item.uuid,
                                                        )}
                                                        className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                                    >
                                                        Lihat Detail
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
