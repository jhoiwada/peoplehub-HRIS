import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ExitInterviewAnalyticsData } from '@/types/exitInterview';
import { Head, Link, router } from '@inertiajs/react';

interface Props {
    analytics: ExitInterviewAnalyticsData;
    current_year: number;
    available_years: number[];
}

export default function Analytics({
    analytics,
    current_year,
    available_years,
}: Props) {
    const handleYearChange = (year: number) => {
        router.get(
            route('exit-interviews.analytics'),
            { year },
            { preserveState: true },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                                Intelijen HR & Retensi
                            </span>
                        </div>
                        <h2 className="mt-1 text-2xl font-bold text-gray-900">
                            Dasbor Analitik Wawancara Keluar
                        </h2>
                        <p className="text-sm text-gray-600">
                            Analisis akar penyebab turnover, evaluasi pengalaman
                            kerja, dan wawasan retensi talenta.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 shadow-sm">
                            <label className="text-xs font-bold text-gray-700">
                                Tahun:
                            </label>
                            <select
                                value={current_year}
                                onChange={(e) =>
                                    handleYearChange(Number(e.target.value))
                                }
                                className="cursor-pointer border-none bg-transparent p-0 text-sm font-semibold text-gray-900 focus:ring-0"
                            >
                                {available_years.map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <Link
                            href={route('exit-interviews.index')}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            Daftar Wawancara
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Analitik Exit Interview & Turnover" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Kartu Ringkasan Intelijen */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Total Wawancara
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-gray-900">
                            {analytics.total_interviews}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            {analytics.completed_count} telah selesai
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-rose-600">
                            Turnover Preventable
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-rose-700">
                            {analytics.preventable_pct}%
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            {analytics.preventable_count} kasus dapat dicegah
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-indigo-600">
                            Terbuka Re-Join
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                            {analytics.willing_to_rejoin_pct}%
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            bersedia kembali bekerja
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
                            Rekomendasi
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                            {analytics.would_recommend_pct}%
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            merekomendasikan PeopleHub
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-amber-600">
                            Rata-rata Kepuasan
                        </p>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-2xl font-extrabold text-amber-700">
                                {analytics.overall_avg_rating}
                            </span>
                            <span className="text-xs text-gray-500">/ 5.0</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            dari 6 dimensi kerja
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
                            Dalam Proses
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-blue-700">
                            {analytics.scheduled_count +
                                analytics.submitted_count}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            {analytics.submitted_count} menunggu review HR
                        </p>
                    </div>
                </div>

                {/* Dua Panel Utama: Distribusi Alasan & Skor Dimensi */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Panel Kiri: Distribusi Alasan Turnover */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">
                                    Distribusi Alasan Utama Pengunduran Diri
                                </h3>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Faktor utama pemicu keputusan hengkangnya
                                    karyawan
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {analytics.reasons_distribution.map((item) => (
                                <div key={item.key} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-gray-800">
                                            {item.label}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-500">
                                                {item.count} orang
                                            </span>
                                            <span className="w-12 text-right font-bold text-gray-900">
                                                {item.pct}%
                                            </span>
                                        </div>
                                    </div>
                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-2.5 rounded-full bg-indigo-600 transition-all duration-500"
                                            style={{ width: `${item.pct}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Panel Kanan: Evaluasi 6 Dimensi Pengalaman Kerja */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">
                                    Evaluasi Dimensi Kepuasan Pengalaman Kerja
                                </h3>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Rata-rata penilaian karyawan (skor 1 s.d. 5)
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {Object.entries(analytics.dimension_ratings).map(
                                ([key, dim]) => {
                                    const pct = (dim.avg / 5) * 100;
                                    return (
                                        <div
                                            key={key}
                                            className="space-y-1.5 rounded-lg border border-gray-100 bg-gray-50 p-3"
                                        >
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-gray-800">
                                                    {dim.label}
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-sm font-bold text-indigo-700">
                                                        {dim.avg}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400">
                                                        / 5.0 ({dim.count}{' '}
                                                        ulasan)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                                                <div
                                                    className={`h-2 rounded-full transition-all duration-500 ${
                                                        dim.avg >= 4
                                                            ? 'bg-emerald-500'
                                                            : dim.avg >= 3
                                                              ? 'bg-indigo-500'
                                                              : 'bg-rose-500'
                                                    }`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                },
                            )}
                        </div>
                    </div>
                </div>

                {/* Kompilasi Umpan Balik Kualitatif Karyawan */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">
                                Suara Karyawan & Saran Perbaikan Terbaru
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Kutipan umpan balik kualitatif untuk introspeksi
                                manajemen
                            </p>
                        </div>
                    </div>

                    {analytics.recent_feedback.length === 0 ? (
                        <div className="py-8 text-center text-sm text-gray-500">
                            Belum ada saran kualitatif yang terekam pada periode
                            tahun ini.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {analytics.recent_feedback.map((fb) => (
                                <div
                                    key={fb.id}
                                    className="space-y-2 rounded-xl border border-gray-200 bg-gray-50/80 p-4 text-xs"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-gray-800">
                                            {fb.department}
                                        </span>
                                        <span className="text-gray-400">
                                            {fb.date}
                                        </span>
                                    </div>
                                    {fb.primary_reason && (
                                        <div className="inline-block rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                                            Alasan: {fb.primary_reason}
                                        </div>
                                    )}
                                    {fb.best_experience && (
                                        <div>
                                            <span className="block font-semibold text-emerald-800">
                                                Positif:
                                            </span>
                                            <p className="mt-0.5 italic text-gray-700">
                                                "{fb.best_experience}"
                                            </p>
                                        </div>
                                    )}
                                    {fb.improvement_suggestions && (
                                        <div>
                                            <span className="block font-semibold text-amber-800">
                                                Saran Perbaikan:
                                            </span>
                                            <p className="mt-0.5 italic text-gray-700">
                                                "{fb.improvement_suggestions}"
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
