import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ExitInterviewDetail } from '@/types/exitInterview';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    interview: ExitInterviewDetail;
    is_hr_or_admin: boolean;
    is_owner: boolean;
}

export default function Show({ interview, is_hr_or_admin, is_owner }: Props) {
    const [showCompleteForm, setShowCompleteForm] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        hr_interview_notes: interview.hr_interview_notes || '',
        turnover_risk_mitigation: interview.turnover_risk_mitigation || '',
        is_preventable: interview.is_preventable ?? false,
    });

    const handleComplete = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('exit-interviews.complete', interview.uuid), {
            onSuccess: () => setShowCompleteForm(false),
        });
    };

    const renderStatusBadge = (label: string, color: string) => {
        const colorClasses: Record<string, string> = {
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            amber: 'bg-amber-100 text-amber-800 border-amber-200',
            green: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            gray: 'bg-gray-100 text-gray-800 border-gray-200',
        };
        const cls = colorClasses[color] || colorClasses.gray;
        return (
            <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${cls}`}
            >
                {label}
            </span>
        );
    };

    const dimensionList = [
        {
            label: 'Kejelasan Peran & Tugas',
            val: interview.rating_role_clarity,
        },
        {
            label: 'Lingkungan & Fasilitas Kerja',
            val: interview.rating_work_environment,
        },
        {
            label: 'Kepemimpinan Atasan Langsung',
            val: interview.rating_direct_supervisor,
        },
        {
            label: 'Kompensasi & Paket Benefit',
            val: interview.rating_compensation,
        },
        {
            label: 'Peluang Pertumbuhan Karir',
            val: interview.rating_career_opportunity,
        },
        {
            label: 'Pengalaman Keseluruhan',
            val: interview.rating_overall_experience,
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                                Wawancara Keluar
                            </span>
                            {renderStatusBadge(
                                interview.status_label,
                                interview.status_color,
                            )}
                        </div>
                        <h2 className="mt-1 text-2xl font-bold text-gray-900">
                            {interview.employee_name} (
                            {interview.employee_number})
                        </h2>
                        <p className="text-sm text-gray-600">
                            {interview.department_name},{' '}
                            {interview.position_name}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('exit-interviews.index')}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            Kembali ke Daftar
                        </Link>
                        {is_owner && interview.status !== 'completed' && (
                            <Link
                                href={route(
                                    'exit-interviews.fill',
                                    interview.uuid,
                                )}
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow transition-colors hover:bg-indigo-700"
                            >
                                {interview.status === 'submitted'
                                    ? 'Perbarui Kuesioner'
                                    : 'Isi Kuesioner Sekarang'}
                            </Link>
                        )}
                        {is_hr_or_admin && interview.status !== 'completed' && (
                            <button
                                type="button"
                                onClick={() =>
                                    setShowCompleteForm(!showCompleteForm)
                                }
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow transition-colors hover:bg-emerald-700"
                            >
                                {showCompleteForm
                                    ? 'Tutup Form Review'
                                    : 'Selesaikan Wawancara (HR)'}
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Wawancara Keluar - ${interview.employee_name}`} />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Panel Form Review HR jika tombol diklik */}
                {is_hr_or_admin && showCompleteForm && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-6 shadow-sm">
                        <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-emerald-950">
                            <svg
                                className="h-5 w-5 text-emerald-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            Penyelesaian Wawancara Tatap Muka & Evaluasi HR
                        </h3>
                        <p className="mb-4 text-xs text-emerald-800">
                            Isi catatan hasil diskusi tatap muka dengan karyawan
                            dan tentukan apakah alasan pengunduran diri ini
                            termasuk kasus yang dapat dicegah (preventable).
                        </p>

                        <form onSubmit={handleComplete} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-bold text-gray-900">
                                    Catatan Wawancara Tatap Muka HR (Rahasia /
                                    Internal HR)
                                </label>
                                <textarea
                                    rows={4}
                                    value={data.hr_interview_notes}
                                    onChange={(e) =>
                                        setData(
                                            'hr_interview_notes',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Ringkasan poin penting dari sesi tatap muka, klarifikasi isu, atau dinamika tim..."
                                    className="w-full rounded-lg border-gray-300 bg-white text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                />
                                {errors.hr_interview_notes && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.hr_interview_notes}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-gray-900">
                                    Rekomendasi Rencana Mitigasi Retensi (Action
                                    Plan)
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.turnover_risk_mitigation}
                                    onChange={(e) =>
                                        setData(
                                            'turnover_risk_mitigation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Tindakan korektif yang disarankan bagi departemen ini agar karyawan lain tidak ikut mengundurkan diri..."
                                    className="w-full rounded-lg border-gray-300 bg-white text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                />
                                {errors.turnover_risk_mitigation && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.turnover_risk_mitigation}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border border-emerald-200 bg-white p-4">
                                <label className="mb-2 block text-xs font-bold text-gray-900">
                                    Klasifikasi Turnover: Apakah Kepergian Ini
                                    Dapat Dicegah (Preventable)?
                                </label>
                                <div className="flex items-center gap-4">
                                    <label className="inline-flex cursor-pointer items-center text-sm text-gray-700">
                                        <input
                                            type="radio"
                                            name="is_preventable"
                                            checked={
                                                data.is_preventable === true
                                            }
                                            onChange={() =>
                                                setData('is_preventable', true)
                                            }
                                            className="min-h-[20px] min-w-[20px] text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="ml-2 font-semibold text-rose-700">
                                            Dapat Dicegah (Preventable)
                                        </span>
                                        <span className="ml-1 text-xs text-gray-500">
                                            (isu gaji, kepemimpinan, beban
                                            kerja)
                                        </span>
                                    </label>
                                    <label className="inline-flex cursor-pointer items-center text-sm text-gray-700">
                                        <input
                                            type="radio"
                                            name="is_preventable"
                                            checked={
                                                data.is_preventable === false
                                            }
                                            onChange={() =>
                                                setData('is_preventable', false)
                                            }
                                            className="min-h-[20px] min-w-[20px] text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="ml-2 font-semibold text-gray-700">
                                            Tidak Dapat Dicegah (Unpreventable)
                                        </span>
                                        <span className="ml-1 text-xs text-gray-500">
                                            (pindah kota, urusan keluarga,
                                            sakit)
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCompleteForm(false)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan & Selesaikan Sesi'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Ringkasan Metrik Sesi */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Skor Rata-rata
                        </p>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-2xl font-extrabold text-gray-900">
                                {interview.average_rating}
                            </span>
                            <span className="text-xs text-gray-500">/ 5.0</span>
                        </div>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Alasan Utama
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-gray-900">
                            {interview.primary_reason_label || 'Belum diisi'}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Loyalitas
                        </p>
                        <p className="mt-1 text-xs font-semibold text-gray-800">
                            Recommend:{' '}
                            {interview.would_recommend === null
                                ? '-'
                                : interview.would_recommend
                                  ? 'Ya'
                                  : 'Tidak'}{' '}
                            | Rejoin:{' '}
                            {interview.willing_to_rejoin === null
                                ? '-'
                                : interview.willing_to_rejoin
                                  ? 'Ya'
                                  : 'Tidak'}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Status Pencegahan
                        </p>
                        <p className="mt-1 text-sm font-bold">
                            {interview.is_preventable === null ||
                            interview.is_preventable === undefined ? (
                                <span className="text-xs italic text-gray-400">
                                    Belum dianalisis
                                </span>
                            ) : interview.is_preventable ? (
                                <span className="text-rose-600">
                                    Dapat Dicegah (Preventable)
                                </span>
                            ) : (
                                <span className="text-emerald-600">
                                    Tidak Dapat Dicegah
                                </span>
                            )}
                        </p>
                    </div>
                </div>

                {/* Dua Kolom: Profil & Tanggapan Kuesioner */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Kolom Kiri: Info Profil & Jadwal */}
                    <div className="space-y-6">
                        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                            <h3 className="border-b border-gray-100 pb-2 text-sm font-bold text-gray-900">
                                Informasi Karyawan & Sesi
                            </h3>
                            <div className="space-y-2.5 text-xs">
                                <div>
                                    <span className="block text-gray-500">
                                        Nama Lengkap:
                                    </span>
                                    <span className="font-semibold text-gray-900">
                                        {interview.employee_name}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-gray-500">
                                        Nomor Induk Pegawai:
                                    </span>
                                    <span className="font-mono text-gray-800">
                                        {interview.employee_number}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-gray-500">
                                        Departemen & Cabang:
                                    </span>
                                    <span className="font-semibold text-gray-900">
                                        {interview.department_name} (
                                        {interview.branch_name})
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-gray-500">
                                        Jabatan:
                                    </span>
                                    <span className="text-gray-800">
                                        {interview.position_name}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-gray-500">
                                        Masa Kerja:
                                    </span>
                                    <span className="text-gray-800">
                                        Join: {interview.join_date || '-'} |
                                        Resign: {interview.resign_date || '-'}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-gray-500">
                                        Pewawancara HR:
                                    </span>
                                    <span className="font-semibold text-indigo-700">
                                        {interview.interviewer_name ||
                                            'Belum ditugaskan'}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-gray-500">
                                        Tanggal Wawancara:
                                    </span>
                                    <span className="text-gray-800">
                                        {interview.interview_date}{' '}
                                        {interview.scheduled_at
                                            ? `(${interview.scheduled_at})`
                                            : ''}
                                    </span>
                                </div>
                                {interview.offboarding_checklist_uuid && (
                                    <div className="border-t border-gray-100 pt-2">
                                        <span className="mb-1 block text-gray-500">
                                            Checklist Offboarding Terhubung:
                                        </span>
                                        <Link
                                            href={`/checklists/${interview.offboarding_checklist_uuid}`}
                                            className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                                        >
                                            Buka Lembar Checklist Offboarding
                                            <svg
                                                className="ml-1 h-3.5 w-3.5"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                                />
                                            </svg>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Info Karir Baru */}
                        {(interview.destination_company ||
                            interview.new_position) && (
                            <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                                <h3 className="border-b border-gray-100 pb-2 text-sm font-bold text-gray-900">
                                    Tujuan Karir Berikutnya
                                </h3>
                                <div className="space-y-2 text-xs">
                                    {interview.destination_company && (
                                        <div>
                                            <span className="block text-gray-500">
                                                Perusahaan Tujuan:
                                            </span>
                                            <span className="font-semibold text-gray-800">
                                                {interview.destination_company}
                                            </span>
                                        </div>
                                    )}
                                    {interview.new_position && (
                                        <div>
                                            <span className="block text-gray-500">
                                                Posisi Baru:
                                            </span>
                                            <span className="text-gray-800">
                                                {interview.new_position}
                                            </span>
                                        </div>
                                    )}
                                    {interview.new_salary_increase_pct && (
                                        <div>
                                            <span className="block text-gray-500">
                                                Estimasi Kenaikan Gaji:
                                            </span>
                                            <span className="font-semibold text-emerald-700">
                                                +
                                                {
                                                    interview.new_salary_increase_pct
                                                }
                                                %
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Kolom Kanan: Detail Respon & Catatan HR */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Rating 6 Dimensi */}
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                            <h3 className="mb-4 flex items-center justify-between text-base font-bold text-gray-900">
                                <span>Hasil Evaluasi Kepuasan Karyawan</span>
                                <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                                    Skala 1 - 5
                                </span>
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {dimensionList.map((dim, idx) => {
                                    const rating = dim.val || 0;
                                    const pct = (rating / 5) * 100;
                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-lg border border-gray-100 bg-gray-50 p-3.5"
                                        >
                                            <div className="mb-1.5 flex items-center justify-between">
                                                <span className="text-xs font-semibold text-gray-800">
                                                    {dim.label}
                                                </span>
                                                <span className="text-xs font-bold text-indigo-700">
                                                    {rating > 0
                                                        ? `${rating} / 5`
                                                        : '-'}
                                                </span>
                                            </div>
                                            <div className="h-2 w-full rounded-full bg-gray-200">
                                                <div
                                                    className="h-2 rounded-full bg-indigo-600 transition-all"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Uraian Alasan & Umpan Balik Kualitatif */}
                        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                            <h3 className="border-b border-gray-100 pb-2 text-base font-bold text-gray-900">
                                Refleksi & Umpan Balik Karyawan
                            </h3>

                            <div>
                                <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-700">
                                    Rincian Alasan Pengunduran Diri
                                </h4>
                                <div className="whitespace-pre-line rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm text-gray-800">
                                    {interview.reason_details || (
                                        <span className="italic text-gray-400">
                                            Tidak ada catatan rincian alasan.
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-700">
                                    Pengalaman Paling Positif Selama Bekerja
                                </h4>
                                <div className="whitespace-pre-line rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm text-gray-800">
                                    {interview.best_experience || (
                                        <span className="italic text-gray-400">
                                            Tidak ada catatan pengalaman
                                            positif.
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-700">
                                    Saran Perbaikan untuk Perusahaan
                                </h4>
                                <div className="whitespace-pre-line rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm text-gray-800">
                                    {interview.improvement_suggestions || (
                                        <span className="italic text-gray-400">
                                            Tidak ada saran tertulis yang
                                            diberikan.
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Catatan Wawancara HR Resmi */}
                        {(interview.hr_interview_notes ||
                            interview.turnover_risk_mitigation ||
                            interview.status === 'completed') && (
                            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                                    <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
                                        <svg
                                            className="h-5 w-5 text-indigo-600"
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
                                        Hasil Wawancara Tatap Muka & Evaluasi HR
                                    </h3>
                                    {interview.completed_at && (
                                        <span className="text-xs text-gray-500">
                                            Selesai pada:{' '}
                                            {interview.completed_at}
                                        </span>
                                    )}
                                </div>

                                {interview.hr_interview_notes && (
                                    <div>
                                        <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-700">
                                            Catatan Wawancara HR
                                        </h4>
                                        <div className="whitespace-pre-line rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 text-sm text-gray-800">
                                            {interview.hr_interview_notes}
                                        </div>
                                    </div>
                                )}

                                {interview.turnover_risk_mitigation && (
                                    <div>
                                        <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-700">
                                            Rencana Mitigasi Retensi Karyawan
                                        </h4>
                                        <div className="whitespace-pre-line rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-sm text-gray-800">
                                            {interview.turnover_risk_mitigation}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
