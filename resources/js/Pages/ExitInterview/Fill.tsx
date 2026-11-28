import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ReasonOption } from '@/types/exitInterview';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface Props {
    interview: {
        id: number;
        uuid: string;
        employee_name: string;
        department_name: string;
        position_name: string;
        interview_date: string;
        primary_reason?: string | null;
        reason_details?: string | null;
        destination_company?: string | null;
        new_position?: string | null;
        new_salary_increase_pct?: string | number | null;
        rating_role_clarity?: number | null;
        rating_work_environment?: number | null;
        rating_direct_supervisor?: number | null;
        rating_compensation?: number | null;
        rating_career_opportunity?: number | null;
        rating_overall_experience?: number | null;
        would_recommend?: boolean | null;
        willing_to_rejoin?: boolean | null;
        best_experience?: string | null;
        improvement_suggestions?: string | null;
    };
    reasons: ReasonOption[];
}

export default function Fill({ interview, reasons }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        primary_reason: interview.primary_reason || '',
        reason_details: interview.reason_details || '',
        destination_company: interview.destination_company || '',
        new_position: interview.new_position || '',
        new_salary_increase_pct: interview.new_salary_increase_pct || '',
        rating_role_clarity: interview.rating_role_clarity || 3,
        rating_work_environment: interview.rating_work_environment || 3,
        rating_direct_supervisor: interview.rating_direct_supervisor || 3,
        rating_compensation: interview.rating_compensation || 3,
        rating_career_opportunity: interview.rating_career_opportunity || 3,
        rating_overall_experience: interview.rating_overall_experience || 3,
        would_recommend: interview.would_recommend ?? true,
        willing_to_rejoin: interview.willing_to_rejoin ?? true,
        best_experience: interview.best_experience || '',
        improvement_suggestions: interview.improvement_suggestions || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('exit-interviews.submit', interview.uuid));
    };

    const dimensions = [
        {
            key: 'rating_role_clarity' as const,
            label: '1. Kejelasan Peran & Tanggung Jawab Kerja',
            desc: 'Apakah ekspektasi pekerjaan, job description, dan target kerja Anda jelas dan terukur?',
        },
        {
            key: 'rating_work_environment' as const,
            label: '2. Lingkungan & Fasilitas Kerja',
            desc: 'Kenyamanan tempat kerja, kelengkapan alat kerja/laptop, serta suasana kerja tim sehari-hari.',
        },
        {
            key: 'rating_direct_supervisor' as const,
            label: '3. Kepemimpinan & Hubungan dengan Atasan Langsung',
            desc: 'Dukungan, bimbingan, keadilan, dan apresiasi yang diberikan oleh atasan langsung Anda.',
        },
        {
            key: 'rating_compensation' as const,
            label: '4. Kompensasi, Gaji & Paket Benefit',
            desc: 'Kesesuaian gaji pokok, tunjangan, asuransi kesehatan, dan benefit lain terhadap beban kerja dan pasar.',
        },
        {
            key: 'rating_career_opportunity' as const,
            label: '5. Peluang Pertumbuhan & Kemajuan Karir',
            desc: 'Kesempatan belajar keahlian baru, promosi jabatan, dan jenjang karir di dalam perusahaan.',
        },
        {
            key: 'rating_overall_experience' as const,
            label: '6. Pengalaman Menyeluruh Selama Bekerja',
            desc: 'Penilaian umum terhadap pengalaman kerja Anda selama berkarir di PeopleHub.',
        },
    ];

    const scoreLabels = [
        { score: 1, label: 'Sangat Tidak Puas' },
        { score: 2, label: 'Tidak Puas' },
        { score: 3, label: 'Cukup / Netral' },
        { score: 4, label: 'Puas' },
        { score: 5, label: 'Sangat Puas' },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Formulir Refleksi Akhir Kerja
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-600">
                            Kuesioner Wawancara Keluar Mandiri (
                            {interview.employee_name},{' '}
                            {interview.department_name})
                        </p>
                    </div>
                    <Link
                        href={route('exit-interviews.show', interview.uuid)}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                    >
                        Batal
                    </Link>
                </div>
            }
        >
            <Head title="Isi Kuesioner Wawancara Keluar" />

            <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Banner Edukasi & Kerahasiaan */}
                <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 p-5 text-indigo-900">
                    <div className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0 rounded-lg bg-indigo-100 p-2 text-indigo-700">
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-indigo-950">
                                Terima kasih atas dedikasi dan kontribusi Anda
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-indigo-800">
                                Pendapat dan evaluasi jujur Anda sangat penting
                                bagi manajemen PeopleHub untuk melakukan
                                evaluasi objektif terhadap sistem kerja, gaya
                                kepemimpinan, dan kesejahteraan rekan kerja
                                lainnya. Jawaban Anda akan digunakan secara
                                konstruktif untuk pembenahan internal.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Bagian 1: Alasan Utama Pengunduran Diri */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <h3 className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3 text-lg font-bold text-gray-900">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                                1
                            </span>
                            Alasan Utama Keputusan Pengunduran Diri
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-gray-800">
                                    Faktor Paling Berpengaruh dalam Keputusan
                                    Anda <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.primary_reason}
                                    onChange={(e) =>
                                        setData(
                                            'primary_reason',
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">
                                        Pilih Alasan Utama...
                                    </option>
                                    {reasons.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.primary_reason && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.primary_reason}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-gray-800">
                                    Penjelasan Lebih Rinci Mengenai Alasan Anda
                                </label>
                                <textarea
                                    rows={4}
                                    value={data.reason_details}
                                    onChange={(e) =>
                                        setData(
                                            'reason_details',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Ceritakan pertimbangan utama atau situasi yang mendorong Anda mengambil keputusan ini..."
                                    className="w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.reason_details && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.reason_details}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bagian 2: Karir & Tempat Kerja Selanjutnya (Opsional) */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <h3 className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3 text-lg font-bold text-gray-900">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                                2
                            </span>
                            Langkah Karir Selanjutnya (Opsional)
                        </h3>
                        <p className="mb-4 text-xs text-gray-500">
                            Informasi ini bersifat sukarela dan membantu tim HR
                            dalam memahami pembanding daya saing di industri.
                        </p>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700">
                                    Perusahaan Baru
                                </label>
                                <input
                                    type="text"
                                    value={data.destination_company}
                                    onChange={(e) =>
                                        setData(
                                            'destination_company',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Nama perusahaan (opsional)"
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700">
                                    Posisi Baru
                                </label>
                                <input
                                    type="text"
                                    value={data.new_position}
                                    onChange={(e) =>
                                        setData('new_position', e.target.value)
                                    }
                                    placeholder="Jabatan baru (opsional)"
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700">
                                    Kenaikan Gaji di Tempat Baru (%)
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="500"
                                    value={data.new_salary_increase_pct}
                                    onChange={(e) =>
                                        setData(
                                            'new_salary_increase_pct',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: 25 (%)"
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bagian 3: Skala Kepuasan 6 Dimensi Pengalaman Kerja */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <h3 className="mb-2 flex items-center gap-2 border-b border-gray-100 pb-3 text-lg font-bold text-gray-900">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                                3
                            </span>
                            Evaluasi Pengalaman Kerja (Skala 1 - 5)
                        </h3>
                        <p className="mb-6 text-xs text-gray-500">
                            Pilihlah skor 1 (Sangat Tidak Puas) hingga 5 (Sangat
                            Puas) pada setiap aspek pengalaman kerja berikut.
                        </p>

                        <div className="space-y-6">
                            {dimensions.map((dim) => {
                                const currentValue = data[dim.key] as number;
                                return (
                                    <div
                                        key={dim.key}
                                        className="rounded-xl border border-gray-100 bg-gray-50/75 p-4"
                                    >
                                        <div className="mb-2">
                                            <h4 className="text-sm font-bold text-gray-900">
                                                {dim.label}
                                            </h4>
                                            <p className="mt-0.5 text-xs text-gray-600">
                                                {dim.desc}
                                            </p>
                                        </div>
                                        <div className="mt-3 grid grid-cols-5 gap-2">
                                            {scoreLabels.map((sl) => {
                                                const isSelected =
                                                    currentValue === sl.score;
                                                return (
                                                    <button
                                                        key={sl.score}
                                                        type="button"
                                                        onClick={() =>
                                                            setData(
                                                                dim.key,
                                                                sl.score,
                                                            )
                                                        }
                                                        className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 text-center text-xs font-semibold transition-all ${
                                                            isSelected
                                                                ? 'border-indigo-600 bg-indigo-600 text-white shadow'
                                                                : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/30'
                                                        }`}
                                                    >
                                                        <span className="text-sm font-bold">
                                                            {sl.score}
                                                        </span>
                                                        <span className="hidden text-center text-[10px] leading-tight sm:inline">
                                                            {sl.label}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Bagian 4: Indikator Hubungan & Loyalitas */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <h3 className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3 text-lg font-bold text-gray-900">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                                4
                            </span>
                            Pandangan Masa Depan & Rekomendasi
                        </h3>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                <label className="mb-1 block text-sm font-bold text-gray-900">
                                    Apakah Anda merekomendasikan PeopleHub
                                    sebagai tempat berkarir kepada rekan Anda?
                                </label>
                                <div className="mt-3 flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('would_recommend', true)
                                        }
                                        className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
                                            data.would_recommend === true
                                                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        Ya, Direkomendasikan
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('would_recommend', false)
                                        }
                                        className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
                                            data.would_recommend === false
                                                ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        Tidak Direkomendasikan
                                    </button>
                                </div>
                            </div>

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                <label className="mb-1 block text-sm font-bold text-gray-900">
                                    Apakah Anda bersedia bergabung kembali di
                                    masa depan jika ada peluang yang tepat?
                                </label>
                                <div className="mt-3 flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('willing_to_rejoin', true)
                                        }
                                        className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
                                            data.willing_to_rejoin === true
                                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        Ya, Terbuka untuk Re-join
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('willing_to_rejoin', false)
                                        }
                                        className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
                                            data.willing_to_rejoin === false
                                                ? 'border-gray-700 bg-gray-700 text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        Tidak
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bagian 5: Umpan Balik Kualitatif Tertulis */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <h3 className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3 text-lg font-bold text-gray-900">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                                5
                            </span>
                            Umpan Balik Kualitatif & Pesan Perpisahan
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-gray-800">
                                    Pengalaman Paling Positif / Berkesan Selama
                                    Bekerja
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.best_experience}
                                    onChange={(e) =>
                                        setData(
                                            'best_experience',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Kekompakan tim kerja, kesempatan memimpin proyek X, atau fleksibilitas kerja..."
                                    className="w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-gray-800">
                                    Saran Perbaikan Konkret untuk Manajemen &
                                    Lingkungan Perusahaan
                                </label>
                                <textarea
                                    rows={4}
                                    value={data.improvement_suggestions}
                                    onChange={(e) =>
                                        setData(
                                            'improvement_suggestions',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Apa yang paling mendesak untuk dibenahi agar perusahaan dapat menahan talenta-talenta terbaiknya?"
                                    className="w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Tombol Simpan & Kirim */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Link
                            href={route('exit-interviews.show', interview.uuid)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                        >
                            {processing
                                ? 'Menyimpan Respon...'
                                : 'Kirim Respon Kuesioner Keluar'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
