import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { SurveyCreateProps } from '@/types/survey';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

export default function SurveyCreate({
    surveyTypes,
    questionTypes,
}: SurveyCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        type: 'engagement',
        description: '',
        is_anonymous: true,
        target_audience: 'all',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
        questions: [
            {
                question_text:
                    'Saya merasa dihargai dan diakui atas kontribusi kerja saya di PeopleHub.',
                question_type: 'scale_1_5',
                category_tag: 'Apresiasi & Budaya',
                is_required: true,
            },
            {
                question_text:
                    'Seberapa besar kemungkinan Anda merekomendasikan PeopleHub sebagai tempat bekerja yang baik kepada rekan/keluarga?',
                question_type: 'scale_0_10',
                category_tag: 'eNPS',
                is_required: true,
            },
            {
                question_text:
                    'Apa saran konkret Anda untuk meningkatkan kenyamanan dan produktivitas kerja di perusahaan?',
                question_type: 'text',
                category_tag: 'Umpan Balik',
                is_required: false,
            },
        ],
    });

    const addQuestion = () => {
        setData('questions', [
            ...data.questions,
            {
                question_text: '',
                question_type: 'scale_1_5',
                category_tag: 'Kepuasan Kerja',
                is_required: true,
            },
        ]);
    };

    const removeQuestion = (index: number) => {
        if (data.questions.length <= 1) {
            alert('Survei harus memiliki minimal 1 pertanyaan.');
            return;
        }
        const updated = data.questions.filter((_, i) => i !== index);
        setData('questions', updated);
    };

    const updateQuestion = (
        index: number,
        field:
            'question_text' | 'question_type' | 'category_tag' | 'is_required',
        value: string | boolean,
    ) => {
        const updated = [...data.questions];
        updated[index] = { ...updated[index], [field]: value };
        setData('questions', updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('surveys.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Rancang Kuesioner Survei Baru
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Tentukan judul, periode aktif, dan susun butir
                            pertanyaan skala rating atau uraian masukan.
                        </p>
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
            <Head title="Rancang Survei Baru" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Section 1: Informasi Pokok Survei */}
                        <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <h3 className="border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                1. Informasi & Periode Survei
                            </h3>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Judul Survei{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: Survei Keterikatan Karyawan Kuartal IV 2026 / Pulse Check Kesejahteraan Kerja"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    required
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Jenis Survei{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.type}
                                        onChange={(e) =>
                                            setData('type', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    >
                                        {surveyTypes.map((t) => (
                                            <option
                                                key={t.value}
                                                value={t.value}
                                            >
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Sasaran Responden
                                    </label>
                                    <select
                                        value={data.target_audience}
                                        onChange={(e) =>
                                            setData(
                                                'target_audience',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    >
                                        <option value="all">
                                            Seluruh Karyawan Perusahaan (All
                                            Employees)
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tanggal Mulai{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                'start_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        required
                                    />
                                    {errors.start_date && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tanggal Berakhir{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) =>
                                            setData('end_date', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        required
                                    />
                                    {errors.end_date && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-purple-100 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/20">
                                <div>
                                    <label className="text-sm font-semibold text-purple-900 dark:text-purple-200">
                                        Survei Bersifat Anonim (Anonymous
                                        Response)
                                    </label>
                                    <p className="text-xs text-purple-700 dark:text-purple-300">
                                        Identitas karyawan dirahasiakan penuh
                                        untuk menjamin objektivitas dan
                                        kejujuran umpan balik.
                                    </p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={data.is_anonymous}
                                    onChange={(e) =>
                                        setData(
                                            'is_anonymous',
                                            e.target.checked,
                                        )
                                    }
                                    className="h-5 w-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Deskripsi & Pengantar Survei
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Jelaskan maksud, tujuan, dan instruksi pengisian survei kepada karyawan..."
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                />
                            </div>
                        </div>

                        {/* Section 2: Butir-Butir Pertanyaan */}
                        <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                        2. Butir-Butir Pertanyaan Kuesioner
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {data.questions.length} Pertanyaan
                                        Disusun
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={addQuestion}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-900/40 dark:text-indigo-300"
                                >
                                    + Tambah Pertanyaan
                                </button>
                            </div>

                            <div className="space-y-4">
                                {data.questions.map((q, idx) => (
                                    <div
                                        key={idx}
                                        className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="rounded bg-gray-200 px-2 py-0.5 font-mono text-xs font-bold text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                                                Pertanyaan #{idx + 1}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeQuestion(idx)
                                                }
                                                className="text-xs font-medium text-rose-600 hover:text-rose-800 dark:text-rose-400"
                                            >
                                                Hapus
                                            </button>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                                                Teks Pernyataan / Pertanyaan{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="text"
                                                value={q.question_text}
                                                onChange={(e) =>
                                                    updateQuestion(
                                                        idx,
                                                        'question_text',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: Saya merasa memiliki sarana dan peralatan kerja yang memadai."
                                                className="w-full rounded-md border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    Format Jawaban
                                                </label>
                                                <select
                                                    value={q.question_type}
                                                    onChange={(e) =>
                                                        updateQuestion(
                                                            idx,
                                                            'question_type',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-md border-gray-300 text-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                                >
                                                    {questionTypes.map((qt) => (
                                                        <option
                                                            key={qt.value}
                                                            value={qt.value}
                                                        >
                                                            {qt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    Dimensi / Tag Kategori
                                                </label>
                                                <input
                                                    type="text"
                                                    value={q.category_tag || ''}
                                                    onChange={(e) =>
                                                        updateQuestion(
                                                            idx,
                                                            'category_tag',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Contoh: Fasilitas, Budaya, eNPS"
                                                    className="w-full rounded-md border-gray-300 text-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                                />
                                            </div>

                                            <div className="flex items-center pt-5">
                                                <label className="flex cursor-pointer items-center text-xs text-gray-700 dark:text-gray-300">
                                                    <input
                                                        type="checkbox"
                                                        checked={q.is_required}
                                                        onChange={(e) =>
                                                            updateQuestion(
                                                                idx,
                                                                'is_required',
                                                                e.target
                                                                    .checked,
                                                            )
                                                        }
                                                        className="mr-2 h-4 w-4 rounded border-gray-300 text-indigo-600"
                                                    />
                                                    Wajib Diisi (Mandatory)
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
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
                                    ? 'Menyimpan...'
                                    : 'Simpan Kuesioner Survei'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
