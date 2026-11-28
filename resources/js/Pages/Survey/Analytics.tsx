import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { SurveyAnalyticsProps } from '@/types/survey';
import { Head, Link } from '@inertiajs/react';

export default function SurveyAnalytics({
    survey,
    analytics,
}: SurveyAnalyticsProps) {
    const getEnpsCategory = (score: number) => {
        if (score >= 50)
            return {
                label: 'Sangat Memuaskan / Excellent',
                color: 'text-emerald-600 dark:text-emerald-400',
            };
        if (score >= 20)
            return {
                label: 'Baik / Good',
                color: 'text-blue-600 dark:text-blue-400',
            };
        if (score >= 0)
            return {
                label: 'Netral / Perlu Peningkatan',
                color: 'text-amber-600 dark:text-amber-400',
            };
        return {
            label: 'Kritis / Perhatian Khusus',
            color: 'text-rose-600 dark:text-rose-400',
        };
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-1 flex items-center gap-2">
                            <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                                {survey.type_label}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                Periode: {survey.start_date} s/d{' '}
                                {survey.end_date}
                            </span>
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Analitik Hasil: {survey.title}
                        </h2>
                    </div>

                    <Link
                        href={route('surveys.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        &larr; Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title={`Analitik - ${survey.title}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Participation & Response Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Total Respon Masuk
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {analytics.total_responses}
                                </span>
                                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                    Karyawan
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Target Responden
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {analytics.target_employees}
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Karyawan Aktif
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Tingkat Partisipasi
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {analytics.participation_rate}%
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Response Rate
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* eNPS Metric Card if exists */}
                    {analytics.enps_score !== null &&
                        analytics.enps_breakdown && (
                            <div className="space-y-5 rounded-xl border border-purple-100 bg-white p-6 shadow-sm dark:border-purple-900/50 dark:bg-gray-800">
                                <div className="flex flex-col gap-4 border-b border-gray-100 pb-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-gray-100">
                                            <span>
                                                Employee Net Promoter Score
                                                (eNPS)
                                            </span>
                                            <span className="text-xs font-normal text-gray-500">
                                                (Skor: % Promoters - %
                                                Detractors)
                                            </span>
                                        </h3>
                                        <p
                                            className={`mt-1 text-xs font-semibold ${getEnpsCategory(analytics.enps_score).color}`}
                                        >
                                            Klasifikasi:{' '}
                                            {
                                                getEnpsCategory(
                                                    analytics.enps_score,
                                                ).label
                                            }
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <span className="text-3xl font-black text-purple-600 dark:text-purple-400">
                                            {analytics.enps_score > 0
                                                ? `+${analytics.enps_score}`
                                                : analytics.enps_score}
                                        </span>
                                        <span className="block text-xs text-gray-400">
                                            Rentang: -100 s/d +100
                                        </span>
                                    </div>
                                </div>

                                {/* eNPS Segment Breakdown Bar */}
                                <div className="space-y-2">
                                    <div className="flex h-4 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                                        <div
                                            style={{
                                                width: `${analytics.enps_breakdown.promoters_pct}%`,
                                            }}
                                            className="h-full bg-emerald-500"
                                            title={`Promoters: ${analytics.enps_breakdown.promoters_pct}%`}
                                        />
                                        <div
                                            style={{
                                                width: `${analytics.enps_breakdown.passives_pct}%`,
                                            }}
                                            className="h-full bg-amber-400"
                                            title={`Passives: ${analytics.enps_breakdown.passives_pct}%`}
                                        />
                                        <div
                                            style={{
                                                width: `${analytics.enps_breakdown.detractors_pct}%`,
                                            }}
                                            className="h-full bg-rose-500"
                                            title={`Detractors: ${analytics.enps_breakdown.detractors_pct}%`}
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                                        <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-2 dark:border-emerald-800 dark:bg-emerald-900/20">
                                            <span className="block text-sm font-bold text-emerald-800 dark:text-emerald-300">
                                                {
                                                    analytics.enps_breakdown
                                                        .promoters_pct
                                                }
                                                % (
                                                {
                                                    analytics.enps_breakdown
                                                        .promoters
                                                }
                                                )
                                            </span>
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Promoters (Nilai 9-10)
                                            </span>
                                        </div>
                                        <div className="rounded-lg border border-amber-100 bg-amber-50 p-2 dark:border-amber-800 dark:bg-amber-900/20">
                                            <span className="block text-sm font-bold text-amber-800 dark:text-amber-300">
                                                {
                                                    analytics.enps_breakdown
                                                        .passives_pct
                                                }
                                                % (
                                                {
                                                    analytics.enps_breakdown
                                                        .passives
                                                }
                                                )
                                            </span>
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Passives (Nilai 7-8)
                                            </span>
                                        </div>
                                        <div className="rounded-lg border border-rose-100 bg-rose-50 p-2 dark:border-rose-800 dark:bg-rose-900/20">
                                            <span className="block text-sm font-bold text-rose-800 dark:text-rose-300">
                                                {
                                                    analytics.enps_breakdown
                                                        .detractors_pct
                                                }
                                                % (
                                                {
                                                    analytics.enps_breakdown
                                                        .detractors
                                                }
                                                )
                                            </span>
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Detractors (Nilai 0-6)
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    {/* Detailed Questions Analytics */}
                    <div className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <h3 className="border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                            Rincian Analitik per Butir Pertanyaan
                        </h3>

                        <div className="space-y-6">
                            {analytics.questions.map((q, idx) => (
                                <div
                                    key={q.id}
                                    className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-900/40"
                                >
                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                        <div>
                                            <span className="mr-2 font-mono text-xs font-bold text-gray-400 dark:text-gray-500">
                                                #{idx + 1}
                                            </span>
                                            <span className="mr-2 rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                                {q.category}
                                            </span>
                                            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                                {q.text}
                                            </span>
                                        </div>
                                        <span className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-400">
                                            {q.response_count} Respon
                                        </span>
                                    </div>

                                    {/* Breakdown for Scale 1-5 */}
                                    {q.type === 'scale_1_5' &&
                                        q.distribution && (
                                            <div className="space-y-3 pt-2">
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                                                        {q.average_score?.toFixed(
                                                            2,
                                                        )}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        / 5.0 (Rata-rata Skor)
                                                    </span>
                                                </div>

                                                <div className="space-y-1.5">
                                                    {[5, 4, 3, 2, 1].map(
                                                        (star) => {
                                                            const count =
                                                                q
                                                                    .distribution?.[
                                                                    star
                                                                ] || 0;
                                                            const pct =
                                                                q.response_count >
                                                                0
                                                                    ? (count /
                                                                          q.response_count) *
                                                                      100
                                                                    : 0;
                                                            return (
                                                                <div
                                                                    key={star}
                                                                    className="flex items-center gap-3 text-xs"
                                                                >
                                                                    <span className="w-12 text-gray-600 dark:text-gray-400">
                                                                        Skor{' '}
                                                                        {star}:
                                                                    </span>
                                                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                                                        <div
                                                                            style={{
                                                                                width: `${pct}%`,
                                                                            }}
                                                                            className="h-full rounded-full bg-indigo-600"
                                                                        />
                                                                    </div>
                                                                    <span className="w-16 text-right font-medium text-gray-700 dark:text-gray-300">
                                                                        {count}{' '}
                                                                        (
                                                                        {pct.toFixed(
                                                                            0,
                                                                        )}
                                                                        %)
                                                                    </span>
                                                                </div>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                    {/* Breakdown for Boolean */}
                                    {q.type === 'boolean' && (
                                        <div className="grid grid-cols-2 gap-4 pt-2 text-center text-xs">
                                            <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-900/20">
                                                <span className="block text-lg font-bold text-emerald-800 dark:text-emerald-300">
                                                    {q.yes_pct}%
                                                </span>
                                                <span className="text-gray-600 dark:text-gray-400">
                                                    Ya ({q.yes_count})
                                                </span>
                                            </div>
                                            <div className="rounded-lg border border-gray-200 bg-gray-100 p-3 dark:border-gray-700 dark:bg-gray-800">
                                                <span className="block text-lg font-bold text-gray-800 dark:text-gray-300">
                                                    {100 - (q.yes_pct || 0)}%
                                                </span>
                                                <span className="text-gray-600 dark:text-gray-400">
                                                    Tidak ({q.no_count})
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Breakdown for Text Feedback */}
                                    {q.type === 'text' && (
                                        <div className="space-y-2 pt-2">
                                            {q.feedback_samples &&
                                            q.feedback_samples.length > 0 ? (
                                                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                                                    {q.feedback_samples.map(
                                                        (fb, fidx) => (
                                                            <div
                                                                key={fidx}
                                                                className="rounded-lg border border-gray-200 bg-white p-3 text-xs leading-relaxed text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                                            >
                                                                &ldquo;{fb}
                                                                &rdquo;
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-xs italic text-gray-400">
                                                    Belum ada masukan uraian
                                                    teks yang masuk.
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
