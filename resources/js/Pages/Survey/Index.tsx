import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { SurveyIndexProps } from '@/types/survey';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function SurveyIndex({
    publishedSurveys,
    allManagedSurveys,
    stats,
    isHrAdmin,
}: SurveyIndexProps) {
    const [activeTab, setActiveTab] = useState<'available' | 'manage'>(
        'available',
    );

    const handlePublish = (uuid: string) => {
        if (
            confirm(
                'Apakah Anda yakin ingin mempublikasikan kuesioner survei ini agar dapat diisi oleh karyawan?',
            )
        ) {
            router.post(route('surveys.publish', uuid));
        }
    };

    const handleClose = (uuid: string) => {
        if (
            confirm(
                'Apakah Anda yakin ingin menutup survei ini? Karyawan tidak akan dapat lagi mengirimkan respon.',
            )
        ) {
            router.post(route('surveys.close', uuid));
        }
    };

    const renderTypeBadge = (label: string, color: string) => {
        let classes =
            'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
        if (color === 'blue') {
            classes =
                'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
        } else if (color === 'purple') {
            classes =
                'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300';
        } else if (color === 'amber') {
            classes =
                'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
        } else if (color === 'emerald') {
            classes =
                'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
        } else if (color === 'indigo') {
            classes =
                'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300';
        }

        return (
            <span
                className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${classes}`}
            >
                {label}
            </span>
        );
    };

    const renderStatusBadge = (label: string, color: string) => {
        let classes =
            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        if (color === 'green') {
            classes =
                'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
        } else if (color === 'red') {
            classes =
                'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
        }

        return (
            <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${classes}`}
            >
                {label}
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Survei Kepuasan Karyawan & eNPS (HR-18)
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Kanal evaluasi keterikatan kerja, survei kepuasan
                            fasilitas, dan Employee Net Promoter Score.
                        </p>
                    </div>
                    {isHrAdmin && (
                        <div>
                            <Link
                                href={route('surveys.create')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                + Rancang Survei Baru
                            </Link>
                        </div>
                    )}
                </div>
            }
        >
            <Head title="Survei Kepuasan & eNPS" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Survei Aktif
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.active_surveys_count}
                                </span>
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    Buka Pengisian
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Total Respon Terkumpul
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                    {stats.total_responses_count}
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Partisipasi Karyawan
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Survei yang Diikuti
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                    {stats.my_participations_count}
                                </span>
                                <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                                    Partisipasi Anda
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <div className="border-b border-gray-200 px-4 dark:border-gray-700 sm:px-6">
                            <nav className="-mb-px flex space-x-6">
                                <button
                                    onClick={() => setActiveTab('available')}
                                    className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-4 text-sm font-medium ${
                                        activeTab === 'available'
                                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                                >
                                    Survei Tersedia (Untuk Diisi)
                                    <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                        {publishedSurveys.length}
                                    </span>
                                </button>

                                {isHrAdmin && (
                                    <button
                                        onClick={() => setActiveTab('manage')}
                                        className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-4 text-sm font-medium ${
                                            activeTab === 'manage'
                                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                    >
                                        Kelola Kuesioner & Analitik (HR Admin)
                                        <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">
                                            {allManagedSurveys.length}
                                        </span>
                                    </button>
                                )}
                            </nav>
                        </div>

                        {/* Content Tab 1: Available Surveys for Employee */}
                        {activeTab === 'available' && (
                            <div className="p-4 sm:p-6">
                                {publishedSurveys.length === 0 ? (
                                    <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                                        <svg
                                            className="mx-auto h-12 w-12 text-gray-400"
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
                                        <p className="mt-4 text-base font-medium text-gray-700 dark:text-gray-300">
                                            Belum ada survei aktif yang
                                            tersedia.
                                        </p>
                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                            Semua kuesioner survei saat ini
                                            telah selesai atau belum dimulai.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        {publishedSurveys.map((s) => (
                                            <div
                                                key={s.id}
                                                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 transition hover:border-indigo-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:border-indigo-700"
                                            >
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between gap-2">
                                                        {renderTypeBadge(
                                                            s.type_label,
                                                            s.type_color,
                                                        )}
                                                        {s.is_anonymous && (
                                                            <span className="inline-flex items-center rounded bg-purple-100 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                                                                Anonim
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                                        {s.title}
                                                    </h3>

                                                    {s.description && (
                                                        <p className="line-clamp-2 text-xs text-gray-600 dark:text-gray-400">
                                                            {s.description}
                                                        </p>
                                                    )}

                                                    <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                                        <span>
                                                            {s.questions_count}{' '}
                                                            Pertanyaan
                                                        </span>
                                                        <span>
                                                            Periode: s/d{' '}
                                                            {s.end_date}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-5 flex items-center justify-between pt-3">
                                                    {s.has_taken ? (
                                                        <span className="inline-flex items-center rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                                            ✓ Sudah
                                                            Berpartisipasi
                                                        </span>
                                                    ) : s.is_active ? (
                                                        <Link
                                                            href={route(
                                                                'surveys.take',
                                                                s.uuid,
                                                            )}
                                                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-indigo-700"
                                                        >
                                                            Isi Kuesioner
                                                            Sekarang &rarr;
                                                        </Link>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">
                                                            Periode Telah
                                                            Berakhir
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Content Tab 2: Manage Surveys for HR */}
                        {activeTab === 'manage' && (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                            >
                                                Judul & Jenis Survei
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                            >
                                                Periode Aktif
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                            >
                                                Pertanyaan & Respon
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                            >
                                                Status
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                            >
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                        {allManagedSurveys.map((s) => (
                                            <tr
                                                key={s.id}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                        {s.title}
                                                    </div>
                                                    <div className="mt-1 flex items-center gap-2">
                                                        {renderTypeBadge(
                                                            s.type_label,
                                                            s.type_color,
                                                        )}
                                                        {s.is_anonymous && (
                                                            <span className="text-[10px] font-bold uppercase text-purple-600 dark:text-purple-400">
                                                                (Anonim)
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                                                    {s.start_date} s/d{' '}
                                                    {s.end_date}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                                                    <span className="font-semibold">
                                                        {s.responses_count}
                                                    </span>{' '}
                                                    Respon Masuk
                                                    <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                                                        {s.questions_count}{' '}
                                                        Butir Pertanyaan
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {renderStatusBadge(
                                                        s.status_label ||
                                                            s.status ||
                                                            'draft',
                                                        s.status_color ||
                                                            'gray',
                                                    )}
                                                </td>
                                                <td className="space-x-2 whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                                    <Link
                                                        href={route(
                                                            'surveys.analytics',
                                                            s.uuid,
                                                        )}
                                                        className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 hover:text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                                                    >
                                                        Analitik Hasil
                                                    </Link>

                                                    {s.status === 'draft' && (
                                                        <button
                                                            onClick={() =>
                                                                handlePublish(
                                                                    s.uuid,
                                                                )
                                                            }
                                                            className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 hover:text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-300"
                                                        >
                                                            Publikasikan
                                                        </button>
                                                    )}

                                                    {s.status ===
                                                        'published' && (
                                                        <button
                                                            onClick={() =>
                                                                handleClose(
                                                                    s.uuid,
                                                                )
                                                            }
                                                            className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 hover:text-rose-900 dark:bg-rose-900/30 dark:text-rose-300"
                                                        >
                                                            Tutup Survei
                                                        </button>
                                                    )}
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
