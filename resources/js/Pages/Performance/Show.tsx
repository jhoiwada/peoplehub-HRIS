import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AppraisalDetail } from '@/types/performance';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface PerformanceShowProps {
    appraisal: AppraisalDetail;
    isOwner: boolean;
    canReview: boolean;
}

export default function PerformanceShow({
    appraisal,
    isOwner,
    canReview,
}: PerformanceShowProps) {
    const isSelfReviewStage = appraisal.status === 'self_review' && isOwner;
    const isManagerReviewStage =
        appraisal.status === 'manager_review' && canReview;
    const isCompleted = appraisal.status === 'completed';

    // Form Self Review
    const selfForm = useForm({
        items: appraisal.kpi_items.reduce(
            (acc, item) => ({
                ...acc,
                [item.id]: {
                    self_rating: item.self_rating ?? 3,
                    achievement: item.achievement ?? '',
                },
            }),
            {} as Record<number, { self_rating: number; achievement: string }>,
        ),
        self_notes: appraisal.self_notes ?? '',
    });

    // Form Manager Review
    const managerForm = useForm({
        items: appraisal.kpi_items.reduce(
            (acc, item) => ({
                ...acc,
                [item.id]: {
                    manager_rating:
                        item.manager_rating ?? item.self_rating ?? 3,
                    comments: item.comments ?? '',
                },
            }),
            {} as Record<number, { manager_rating: number; comments: string }>,
        ),
        manager_notes: appraisal.manager_notes ?? '',
    });

    const handleSelfSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        selfForm.post(route('performance.self', appraisal.uuid));
    };

    const handleManagerSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        managerForm.post(route('performance.review', appraisal.uuid));
    };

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

    const ratingDescriptions: Record<number, string> = {
        1: '1 - Sangat Kurang',
        2: '2 - Kurang',
        3: '3 - Sesuai Harapan',
        4: '4 - Melampaui Harapan',
        5: '5 - Sangat Istimewa',
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Lembar Evaluasi Kinerja Karyawan
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {appraisal.period.name} &bull; Batas Waktu:{' '}
                            {appraisal.period.due_date}
                        </p>
                    </div>

                    <Link
                        href={route('performance.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head
                title={`Evaluasi Kinerja - ${appraisal.employee.full_name}`}
            />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Profil Karyawan & Status */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Karyawan yang Dievaluasi
                                </span>
                                <div className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                                    {appraisal.employee.full_name}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {appraisal.employee.employee_number} &bull;{' '}
                                    {appraisal.employee.department}
                                </div>
                                <div className="text-xs text-gray-500">
                                    Posisi: {appraisal.employee.position}
                                </div>
                            </div>

                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Atasan Penilai
                                </span>
                                <div className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                                    {appraisal.manager?.full_name ??
                                        'Belum ditentukan'}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {appraisal.manager?.position ??
                                        'Supervisor / HR'}
                                </div>
                            </div>

                            <div className="flex flex-col md:items-end">
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Status Penilaian
                                </span>
                                <div className="mt-1">
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                            appraisal.status_variant ===
                                            'success'
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                : appraisal.status_variant ===
                                                    'info'
                                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                        }`}
                                    >
                                        {appraisal.status_label}
                                    </span>
                                </div>
                                {isCompleted &&
                                    appraisal.final_score !== null && (
                                        <div className="mt-2 flex items-center gap-2">
                                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                Skor: {appraisal.final_score}
                                                /100
                                            </span>
                                            {appraisal.final_grade && (
                                                <span
                                                    className={`rounded px-2 py-0.5 text-xs font-extrabold ${getGradeBadge(
                                                        appraisal.final_grade,
                                                    )}`}
                                                >
                                                    Grade{' '}
                                                    {appraisal.final_grade}
                                                </span>
                                            )}
                                        </div>
                                    )}
                            </div>
                        </div>
                    </div>

                    {/* Jika Selesai: Tampilkan Ringkasan Hasil */}
                    {isCompleted && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 dark:border-emerald-800/40 dark:bg-emerald-950/20">
                            <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-300">
                                Hasil Evaluasi Kinerja Telah Selesai
                            </h3>
                            <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                                Penilaian diselesaikan pada{' '}
                                {appraisal.completed_at}.
                            </p>

                            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                                {appraisal.self_notes && (
                                    <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-800">
                                        <div className="text-xs font-bold uppercase text-gray-500">
                                            Catatan Refleksi Diri Karyawan
                                        </div>
                                        <div className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                                            {appraisal.self_notes}
                                        </div>
                                    </div>
                                )}

                                {appraisal.manager_notes && (
                                    <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-800">
                                        <div className="text-xs font-bold uppercase text-gray-500">
                                            Feedback & Rekomendasi Atasan
                                        </div>
                                        <div className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                                            {appraisal.manager_notes}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Formulir Self-Review */}
                    {isSelfReviewStage && (
                        <form onSubmit={handleSelfSubmit} className="space-y-6">
                            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                    Pengisian Self-Appraisal
                                </h3>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Tuliskan pencapaian nyata Anda dan berikan
                                    penilaian mandiri objektif skala 1 sampai 5
                                    untuk setiap indikator KPI.
                                </p>

                                <div className="mt-6 space-y-6">
                                    {appraisal.kpi_items.map((kpi, index) => (
                                        <div
                                            key={kpi.id}
                                            className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                                        >
                                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                                <div>
                                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                                        KPI #{index + 1} &bull;
                                                        Bobot {kpi.weight}%
                                                    </span>
                                                    <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                                        {kpi.title}
                                                    </h4>
                                                </div>
                                                <div className="w-full sm:w-48">
                                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-300">
                                                        Rating Diri:
                                                    </label>
                                                    <select
                                                        value={
                                                            selfForm.data.items[
                                                                kpi.id
                                                            ]?.self_rating ?? 3
                                                        }
                                                        onChange={(e) => {
                                                            const val = Number(
                                                                e.target.value,
                                                            );
                                                            selfForm.setData(
                                                                'items',
                                                                {
                                                                    ...selfForm
                                                                        .data
                                                                        .items,
                                                                    [kpi.id]: {
                                                                        ...selfForm
                                                                            .data
                                                                            .items[
                                                                            kpi
                                                                                .id
                                                                        ],
                                                                        self_rating:
                                                                            val,
                                                                    },
                                                                },
                                                            );
                                                        }}
                                                        className="mt-1 block min-h-[44px] w-full rounded-md border-gray-300 text-xs font-semibold dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                                    >
                                                        {[1, 2, 3, 4, 5].map(
                                                            (num) => (
                                                                <option
                                                                    key={num}
                                                                    value={num}
                                                                >
                                                                    {
                                                                        ratingDescriptions[
                                                                            num
                                                                        ]
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                            </div>

                                            {kpi.description && (
                                                <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                                                    {kpi.description}
                                                </p>
                                            )}

                                            <div className="mt-3">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    Pencapaian Riil / Bukti
                                                    Kinerja:
                                                </label>
                                                <textarea
                                                    rows={3}
                                                    value={
                                                        selfForm.data.items[
                                                            kpi.id
                                                        ]?.achievement ?? ''
                                                    }
                                                    onChange={(e) => {
                                                        const val =
                                                            e.target.value;
                                                        selfForm.setData(
                                                            'items',
                                                            {
                                                                ...selfForm.data
                                                                    .items,
                                                                [kpi.id]: {
                                                                    ...selfForm
                                                                        .data
                                                                        .items[
                                                                        kpi.id
                                                                    ],
                                                                    achievement:
                                                                        val,
                                                                },
                                                            },
                                                        );
                                                    }}
                                                    placeholder="Deskripsikan output atau hasil kerja yang telah diselesaikan untuk KPI ini..."
                                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Catatan Refleksi Diri & Pengembangan
                                            Diri
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={selfForm.data.self_notes}
                                            onChange={(e) =>
                                                selfForm.setData(
                                                    'self_notes',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Tuliskan kendala yang dihadapi, area perbaikan, atau aspirasi pengembangan karier Anda..."
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <PrimaryButton
                                        disabled={selfForm.processing}
                                        className="min-h-[44px]"
                                    >
                                        {selfForm.processing
                                            ? 'Menyimpan...'
                                            : 'Kirimkan Self-Review'}
                                    </PrimaryButton>
                                </div>
                            </div>
                        </form>
                    )}

                    {/* Formulir Review Atasan */}
                    {isManagerReviewStage && (
                        <form
                            onSubmit={handleManagerSubmit}
                            className="space-y-6"
                        >
                            <div className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm dark:border-blue-900/40 dark:bg-gray-800">
                                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                    Evaluasi & Penilaian Kinerja oleh Atasan
                                </h3>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Tinjau pencapaian diri karyawan, berikan
                                    rating manajerial (1-5), dan masukkan
                                    feedback konstruktif.
                                </p>

                                <div className="mt-6 space-y-6">
                                    {appraisal.kpi_items.map((kpi, index) => (
                                        <div
                                            key={kpi.id}
                                            className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                                        >
                                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                                <div>
                                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                                        KPI #{index + 1} &bull;
                                                        Bobot {kpi.weight}%
                                                    </span>
                                                    <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                                        {kpi.title}
                                                    </h4>
                                                </div>
                                                <div className="w-full sm:w-48">
                                                    <label className="block text-xs font-bold text-indigo-700 dark:text-indigo-400">
                                                        Rating Atasan:
                                                    </label>
                                                    <select
                                                        value={
                                                            managerForm.data
                                                                .items[kpi.id]
                                                                ?.manager_rating ??
                                                            3
                                                        }
                                                        onChange={(e) => {
                                                            const val = Number(
                                                                e.target.value,
                                                            );
                                                            managerForm.setData(
                                                                'items',
                                                                {
                                                                    ...managerForm
                                                                        .data
                                                                        .items,
                                                                    [kpi.id]: {
                                                                        ...managerForm
                                                                            .data
                                                                            .items[
                                                                            kpi
                                                                                .id
                                                                        ],
                                                                        manager_rating:
                                                                            val,
                                                                    },
                                                                },
                                                            );
                                                        }}
                                                        className="mt-1 block min-h-[44px] w-full rounded-md border-indigo-300 bg-indigo-50/50 text-xs font-bold text-indigo-950 dark:border-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-200"
                                                    >
                                                        {[1, 2, 3, 4, 5].map(
                                                            (num) => (
                                                                <option
                                                                    key={num}
                                                                    value={num}
                                                                >
                                                                    {
                                                                        ratingDescriptions[
                                                                            num
                                                                        ]
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Hasil Self Review Karyawan */}
                                            <div className="mt-3 rounded bg-gray-50 p-3 text-xs dark:bg-gray-900/60">
                                                <div className="flex justify-between font-semibold text-gray-700 dark:text-gray-300">
                                                    <span>
                                                        Pencapaian Diri
                                                        Karyawan:
                                                    </span>
                                                    <span>
                                                        Rating Mandiri:{' '}
                                                        {kpi.self_rating ?? '-'}
                                                        /5
                                                    </span>
                                                </div>
                                                <div className="mt-1 text-gray-600 dark:text-gray-400">
                                                    {kpi.achievement ||
                                                        'Tidak ada catatan pencapaian khusus.'}
                                                </div>
                                            </div>

                                            <div className="mt-3">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    Komentar & Masukan Manajer:
                                                </label>
                                                <input
                                                    type="text"
                                                    value={
                                                        managerForm.data.items[
                                                            kpi.id
                                                        ]?.comments ?? ''
                                                    }
                                                    onChange={(e) => {
                                                        const val =
                                                            e.target.value;
                                                        managerForm.setData(
                                                            'items',
                                                            {
                                                                ...managerForm
                                                                    .data.items,
                                                                [kpi.id]: {
                                                                    ...managerForm
                                                                        .data
                                                                        .items[
                                                                        kpi.id
                                                                    ],
                                                                    comments:
                                                                        val,
                                                                },
                                                            },
                                                        );
                                                    }}
                                                    placeholder="Catatan apresiasi atau area peningkatan..."
                                                    className="mt-1 block min-h-[44px] w-full rounded-md border-gray-300 text-xs text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Feedback Menyeluruh & Rekomendasi
                                            Manajerial
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={
                                                managerForm.data.manager_notes
                                            }
                                            onChange={(e) =>
                                                managerForm.setData(
                                                    'manager_notes',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Tuliskan evaluasi menyeluruh, apresiasi kepemimpinan, atau arahan karier untuk karyawan ini..."
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <PrimaryButton
                                        disabled={managerForm.processing}
                                        className="min-h-[44px]"
                                    >
                                        {managerForm.processing
                                            ? 'Menyimpan & Menghitung...'
                                            : 'Finalisasi & Selesaikan Penilaian'}
                                    </PrimaryButton>
                                </div>
                            </div>
                        </form>
                    )}

                    {/* Jika Bukan Status Pengisian: Tampilkan Rincian Tabel Statis */}
                    {!isSelfReviewStage && !isManagerReviewStage && (
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                Rincian Penilaian Indikator KPI
                            </h3>
                            <div className="mt-4 overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-xs dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                                        <tr>
                                            <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                                Indikator KPI
                                            </th>
                                            <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                                Bobot
                                            </th>
                                            <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                                Pencapaian Diri
                                            </th>
                                            <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                                Rating Mandiri
                                            </th>
                                            <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                                Rating Atasan
                                            </th>
                                            <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                                Masukan Atasan
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {appraisal.kpi_items.map((kpi) => (
                                            <tr key={kpi.id}>
                                                <td className="px-4 py-3">
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                        {kpi.title}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        {kpi.target}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 font-bold text-gray-700 dark:text-gray-300">
                                                    {kpi.weight}%
                                                </td>
                                                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                    {kpi.achievement || '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-800 dark:text-gray-200">
                                                    {kpi.self_rating
                                                        ? `${kpi.self_rating} / 5`
                                                        : '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 font-bold text-indigo-700 dark:text-indigo-400">
                                                    {kpi.manager_rating
                                                        ? `${kpi.manager_rating} / 5`
                                                        : '-'}
                                                </td>
                                                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                    {kpi.comments || '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
