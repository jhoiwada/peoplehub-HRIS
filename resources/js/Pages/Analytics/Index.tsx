import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AnalyticsPageProps } from '@/types/analytics';
import { Head, router } from '@inertiajs/react';
import React, { useState } from 'react';

export default function AnalyticsIndex({
    analytics,
    filters,
    availableYears,
}: AnalyticsPageProps) {
    const [selectedYear, setSelectedYear] = useState<number>(filters.year);

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const nextYear = Number(e.target.value);
        setSelectedYear(nextYear);
        router.get(
            route('analytics.index'),
            { year: nextYear },
            { preserveState: true, replace: true },
        );
    };

    const handleExport = (
        type: 'turnover' | 'demographics' | 'departments',
    ) => {
        window.location.href = route('analytics.export', {
            type,
            year: selectedYear,
        });
    };

    const { summary, turnoverTrends, demographics, departments } = analytics;
    const maxActiveInTrends = Math.max(
        ...turnoverTrends.map((t) => Math.max(t.active, t.joined, t.left, 1)),
    );

    const totalDemoActive = Math.max(demographics.total_active, 1);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Analitik HR & Perputaran Tenaga Kerja
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Laporan intelijen kepegawaian, tingkat turnover
                            tahunan, dan sebaran demografi karyawan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="year-select"
                                className="text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Tahun:
                            </label>
                            <select
                                id="year-select"
                                value={selectedYear}
                                onChange={handleYearChange}
                                className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                            >
                                {availableYears.map((yr) => (
                                    <option key={yr} value={yr}>
                                        {yr}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="relative inline-block text-left">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleExport('turnover')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    CSV Turnover
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExport('demographics')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    CSV Demografi
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExport('departments')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    CSV Divisi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`Analitik HR & Turnover (${selectedYear})`} />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan KPI Utama */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Karyawan Aktif
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
                                    {summary.total_active}
                                </span>
                                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                    Rata-rata: {summary.avg_headcount}
                                </span>
                            </div>
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                Total tenaga kerja aktif terdaftar saat ini.
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Karyawan Bergabung ({selectedYear})
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                                    +{summary.joined_this_year}
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                    New Hires
                                </span>
                            </div>
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                Penambahan personel baru di tahun {selectedYear}
                                .
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Karyawan Keluar ({selectedYear})
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
                                    -{summary.left_this_year}
                                </span>
                                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                                    Atrisi
                                </span>
                            </div>
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                Karyawan resign atau selesai masa kontrak.
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Turnover Rate ({selectedYear})
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                                    {summary.turnover_rate}%
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                    Retensi: {summary.retention_rate}%
                                </span>
                            </div>
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                Dihitung berdasar perbandingan keluar terhadap
                                rata-rata headcount.
                            </p>
                        </div>
                    </div>

                    {/* Tren Turnover Bulanan */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                    Tren Perputaran Tenaga Kerja Bulanan (
                                    {selectedYear})
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Distribusi karyawan masuk, keluar, dan
                                    persentase turnover bulanan.
                                </p>
                            </div>
                            <div className="flex items-center gap-4 text-xs font-medium text-gray-600 dark:text-gray-400">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-3 w-3 rounded-sm bg-emerald-500"></span>
                                    <span>Masuk</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-3 w-3 rounded-sm bg-rose-500"></span>
                                    <span>Keluar</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-3 w-3 rounded-sm bg-blue-500"></span>
                                    <span>Aktif</span>
                                </div>
                            </div>
                        </div>

                        {/* Bar chart visual */}
                        <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
                            {turnoverTrends.map((t) => (
                                <div
                                    key={t.month_num}
                                    className="flex flex-col items-center rounded-lg border border-gray-100 bg-gray-50/70 p-2 text-center dark:border-gray-700 dark:bg-gray-900/40"
                                >
                                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                        {t.month_name}
                                    </span>

                                    <div className="my-2 flex h-24 w-full items-end justify-center gap-1">
                                        {/* Bar masuk */}
                                        <div
                                            className="w-2 rounded-t bg-emerald-500 transition-all"
                                            style={{
                                                height: `${Math.max(4, (t.joined / maxActiveInTrends) * 100)}%`,
                                            }}
                                            title={`Masuk: ${t.joined}`}
                                        />
                                        {/* Bar keluar */}
                                        <div
                                            className="w-2 rounded-t bg-rose-500 transition-all"
                                            style={{
                                                height: `${Math.max(4, (t.left / maxActiveInTrends) * 100)}%`,
                                            }}
                                            title={`Keluar: ${t.left}`}
                                        />
                                        {/* Bar aktif */}
                                        <div
                                            className="w-2 rounded-t bg-blue-500 transition-all"
                                            style={{
                                                height: `${Math.max(4, (t.active / maxActiveInTrends) * 100)}%`,
                                            }}
                                            title={`Aktif: ${t.active}`}
                                        />
                                    </div>

                                    <div className="mt-1 flex flex-col text-[11px] font-semibold">
                                        <span className="text-emerald-700 dark:text-emerald-400">
                                            +{t.joined}
                                        </span>
                                        <span className="text-rose-700 dark:text-rose-400">
                                            -{t.left}
                                        </span>
                                        <span className="mt-1 rounded bg-amber-100 px-1 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                                            {t.rate}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Grid Demografi Tenaga Kerja */}
                    <div>
                        <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100">
                            Demografi Tenaga Kerja Aktif
                        </h3>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                            {/* Gender */}
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Rasio Gender
                                </h4>
                                <div className="mt-4 space-y-3">
                                    <div>
                                        <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
                                            <span>Laki-laki</span>
                                            <span>
                                                {
                                                    demographics.gender.counts
                                                        .male
                                                }{' '}
                                                (
                                                {
                                                    demographics.gender
                                                        .percentages.male
                                                }
                                                %)
                                            </span>
                                        </div>
                                        <div className="mt-1 h-2 w-full rounded-full bg-gray-100 dark:bg-gray-700">
                                            <div
                                                className="h-2 rounded-full bg-blue-600"
                                                style={{
                                                    width: `${demographics.gender.percentages.male}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
                                            <span>Perempuan</span>
                                            <span>
                                                {
                                                    demographics.gender.counts
                                                        .female
                                                }{' '}
                                                (
                                                {
                                                    demographics.gender
                                                        .percentages.female
                                                }
                                                %)
                                            </span>
                                        </div>
                                        <div className="mt-1 h-2 w-full rounded-full bg-gray-100 dark:bg-gray-700">
                                            <div
                                                className="h-2 rounded-full bg-pink-500"
                                                style={{
                                                    width: `${demographics.gender.percentages.female}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sebaran Usia */}
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Kelompok Usia
                                </h4>
                                <div className="mt-3 space-y-2">
                                    {Object.entries(
                                        demographics.age_distribution,
                                    ).map(([bracket, count]) => {
                                        const pct = Math.round(
                                            (count / totalDemoActive) * 100,
                                        );
                                        return (
                                            <div key={bracket}>
                                                <div className="flex justify-between text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                                    <span>{bracket} th</span>
                                                    <span>
                                                        {count} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-700">
                                                    <div
                                                        className="h-1.5 rounded-full bg-indigo-500"
                                                        style={{
                                                            width: `${pct}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Status Kontrak */}
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Status Hubungan Kerja
                                </h4>
                                <div className="mt-3 space-y-2">
                                    {Object.entries(
                                        demographics.contract_status,
                                    ).map(([type, count]) => {
                                        const pct = Math.round(
                                            (count / totalDemoActive) * 100,
                                        );
                                        const label =
                                            type === 'permanent'
                                                ? 'PKWTT (Tetap)'
                                                : type === 'contract'
                                                  ? 'PKWT (Kontrak)'
                                                  : type === 'probation'
                                                    ? 'Probasi'
                                                    : 'Magang / Intern';
                                        return (
                                            <div key={type}>
                                                <div className="flex justify-between text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                                    <span>{label}</span>
                                                    <span>
                                                        {count} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-700">
                                                    <div
                                                        className="h-1.5 rounded-full bg-emerald-500"
                                                        style={{
                                                            width: `${pct}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Masa Kerja */}
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Masa Kerja (Tenure)
                                </h4>
                                <div className="mt-3 space-y-2">
                                    {Object.entries(
                                        demographics.tenure_distribution,
                                    ).map(([tenure, count]) => {
                                        const pct = Math.round(
                                            (count / totalDemoActive) * 100,
                                        );
                                        return (
                                            <div key={tenure}>
                                                <div className="flex justify-between text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                                    <span>{tenure}</span>
                                                    <span>
                                                        {count} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-700">
                                                    <div
                                                        className="h-1.5 rounded-full bg-amber-500"
                                                        style={{
                                                            width: `${pct}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabel Rincian per Divisi / Departemen */}
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="border-b border-gray-200 p-6 dark:border-gray-700">
                            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                Analitik Kepegawaian per Divisi / Departemen (
                                {selectedYear})
                            </h3>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Komposisi kekuatan staf, riwayat mutasi
                                masuk/keluar, dan rasio turnover divisi.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-900/50">
                                    <tr>
                                        <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            Kode
                                        </th>
                                        <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            Nama Divisi
                                        </th>
                                        <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            Karyawan Aktif
                                        </th>
                                        <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            Masuk ({selectedYear})
                                        </th>
                                        <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            Keluar ({selectedYear})
                                        </th>
                                        <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            Turnover Rate
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {departments.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-6 py-8 text-center text-sm text-gray-500"
                                            >
                                                Belum ada data divisi yang
                                                tercatat.
                                            </td>
                                        </tr>
                                    ) : (
                                        departments.map((dept) => (
                                            <tr
                                                key={dept.id}
                                                className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-700/30"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-gray-600 dark:text-gray-400">
                                                    {dept.code}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-900 dark:text-gray-100">
                                                    {dept.name}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-bold text-gray-900 dark:text-gray-100">
                                                    {dept.active_count}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                                                    +{dept.joined_count}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-semibold text-rose-600 dark:text-rose-400">
                                                    -{dept.left_count}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            dept.turnover_rate >
                                                            15
                                                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                                                                : dept.turnover_rate >
                                                                    5
                                                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                        }`}
                                                    >
                                                        {dept.turnover_rate}%
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
