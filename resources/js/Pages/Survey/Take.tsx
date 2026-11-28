import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { SurveyTakeProps } from '@/types/survey';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

export default function SurveyTake({ survey }: SurveyTakeProps) {
    const initialAnswers: Record<number, string | number | boolean> = {};
    survey.questions.forEach((q) => {
        if (q.type === 'scale_1_5') initialAnswers[q.id] = 4;
        else if (q.type === 'scale_0_10') initialAnswers[q.id] = 9;
        else if (q.type === 'boolean') initialAnswers[q.id] = true;
        else initialAnswers[q.id] = '';
    });

    const { data, setData, post, processing } = useForm({
        answers: initialAnswers,
    });

    const handleAnswerChange = (
        questionId: number,
        value: string | number | boolean,
    ) => {
        setData('answers', {
            ...data.answers,
            [questionId]: value,
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('surveys.submit', survey.uuid));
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
                            {survey.is_anonymous && (
                                <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-bold uppercase text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
                                    Respon Anonim
                                </span>
                            )}
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {survey.title}
                        </h2>
                    </div>

                    <Link
                        href={route('surveys.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title={`Pengisian Kuesioner - ${survey.title}`} />

            <div className="py-6">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Notice if already taken */}
                    {survey.has_taken ? (
                        <div className="space-y-4 rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-sm dark:border-emerald-800 dark:bg-gray-800">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
                                <svg
                                    className="h-8 w-8"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                Anda Telah Mengisi Survei Ini
                            </h3>
                            <p className="mx-auto max-w-md text-sm text-gray-600 dark:text-gray-400">
                                Terima kasih atas waktu dan partisipasi Anda.
                                Umpan balik yang Anda berikan sangat berharga
                                bagi peningkatan budaya dan kenyamanan kerja di
                                perusahaan.
                            </p>
                            <div className="pt-2">
                                <Link
                                    href={route('surveys.index')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                >
                                    Kembali ke Beranda Survei
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Privacy Notice Banner */}
                            {survey.is_anonymous && (
                                <div className="flex items-center gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/20">
                                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-purple-200 text-purple-700 dark:bg-purple-800 dark:text-purple-300">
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
                                    </div>
                                    <p className="text-xs leading-relaxed text-purple-800 dark:text-purple-200">
                                        Survei ini bersifat{' '}
                                        <span className="font-bold">
                                            Anonim
                                        </span>
                                        . Nama dan NIK Anda tidak akan disimpan
                                        bersama jawaban kuesioner. Harap berikan
                                        jawaban yang sejujurnya.
                                    </p>
                                </div>
                            )}

                            {/* Questions Card */}
                            <div className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                {survey.questions.map((q, idx) => (
                                    <div
                                        key={q.id}
                                        className="space-y-3 border-b border-gray-100 pb-6 last:border-b-0 dark:border-gray-700"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <span className="mr-2 font-mono text-xs font-bold text-gray-400 dark:text-gray-500">
                                                    #{idx + 1}
                                                </span>
                                                {q.category_tag && (
                                                    <span className="mr-2 rounded bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                        {q.category_tag}
                                                    </span>
                                                )}
                                                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                                    {q.text}
                                                </span>
                                            </div>
                                            {q.is_required && (
                                                <span className="flex-shrink-0 text-xs font-semibold text-red-500">
                                                    *
                                                </span>
                                            )}
                                        </div>

                                        {/* Input Type: Scale 1 - 5 */}
                                        {q.type === 'scale_1_5' && (
                                            <div className="space-y-2 pt-2">
                                                <div className="grid grid-cols-5 gap-2">
                                                    {[1, 2, 3, 4, 5].map(
                                                        (val) => {
                                                            const isSelected =
                                                                data.answers[
                                                                    q.id
                                                                ] === val;
                                                            return (
                                                                <button
                                                                    key={val}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleAnswerChange(
                                                                            q.id,
                                                                            val,
                                                                        )
                                                                    }
                                                                    className={`min-h-[44px] rounded-xl border px-2 py-3 text-center text-sm font-bold transition ${
                                                                        isSelected
                                                                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                                                                            : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300 dark:hover:bg-gray-700'
                                                                    }`}
                                                                >
                                                                    {val}
                                                                </button>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                                <div className="flex justify-between px-1 text-[11px] text-gray-500 dark:text-gray-400">
                                                    <span>
                                                        1: Sangat Tidak Setuju
                                                    </span>
                                                    <span>3: Netral</span>
                                                    <span>
                                                        5: Sangat Setuju
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Input Type: Scale 0 - 10 (eNPS) */}
                                        {q.type === 'scale_0_10' && (
                                            <div className="space-y-2 pt-2">
                                                <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
                                                    {[
                                                        0, 1, 2, 3, 4, 5, 6, 7,
                                                        8, 9, 10,
                                                    ].map((val) => {
                                                        const isSelected =
                                                            data.answers[
                                                                q.id
                                                            ] === val;
                                                        let activeClasses =
                                                            'bg-indigo-600 border-indigo-600 text-white';
                                                        if (val <= 6)
                                                            activeClasses =
                                                                'bg-rose-600 border-rose-600 text-white';
                                                        else if (val <= 8)
                                                            activeClasses =
                                                                'bg-amber-600 border-amber-600 text-white';
                                                        else
                                                            activeClasses =
                                                                'bg-emerald-600 border-emerald-600 text-white';

                                                        return (
                                                            <button
                                                                key={val}
                                                                type="button"
                                                                onClick={() =>
                                                                    handleAnswerChange(
                                                                        q.id,
                                                                        val,
                                                                    )
                                                                }
                                                                className={`min-h-[44px] rounded-lg border px-1 py-3 text-center text-xs font-bold transition ${
                                                                    isSelected
                                                                        ? activeClasses
                                                                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300 dark:hover:bg-gray-700'
                                                                }`}
                                                            >
                                                                {val}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <div className="flex justify-between px-1 text-[11px] text-gray-500 dark:text-gray-400">
                                                    <span className="text-rose-600 dark:text-rose-400">
                                                        0: Sangat Tidak Mungkin
                                                    </span>
                                                    <span className="text-emerald-600 dark:text-emerald-400">
                                                        10: Sangat Mungkin
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Input Type: Boolean */}
                                        {q.type === 'boolean' && (
                                            <div className="flex gap-4 pt-2">
                                                {[
                                                    {
                                                        val: true,
                                                        label: 'Ya / Sesuai',
                                                    },
                                                    {
                                                        val: false,
                                                        label: 'Tidak / Belum Sesuai',
                                                    },
                                                ].map((opt) => {
                                                    const isSelected =
                                                        data.answers[q.id] ===
                                                        opt.val;
                                                    return (
                                                        <button
                                                            key={String(
                                                                opt.val,
                                                            )}
                                                            type="button"
                                                            onClick={() =>
                                                                handleAnswerChange(
                                                                    q.id,
                                                                    opt.val,
                                                                )
                                                            }
                                                            className={`min-h-[44px] flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                                                                isSelected
                                                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                                                    : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300'
                                                            }`}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Input Type: Text */}
                                        {q.type === 'text' && (
                                            <div className="pt-2">
                                                <textarea
                                                    rows={3}
                                                    value={String(
                                                        data.answers[q.id] ??
                                                            '',
                                                    )}
                                                    onChange={(e) =>
                                                        handleAnswerChange(
                                                            q.id,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Tuliskan masukan atau saran konstruktif Anda di sini..."
                                                    className="w-full rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end gap-3">
                                <Link
                                    href={route('surveys.index')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                                >
                                    {processing
                                        ? 'Mengirimkan...'
                                        : 'Kirim Respon Kuesioner'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
