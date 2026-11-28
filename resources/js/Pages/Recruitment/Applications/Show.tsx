import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ApplicationDetail, ApplicationStageType } from '@/types/recruitment';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface StageOption {
    value: string;
    label: string;
}

interface ApplicationShowProps {
    application: ApplicationDetail;
    stages: StageOption[];
}

export default function ApplicationShow({
    application,
    stages,
}: ApplicationShowProps) {
    const [showStageModal, setShowStageModal] = useState(false);
    const [showConvertModal, setShowConvertModal] = useState(false);

    // Form Pembaruan Tahapan Seleksi
    const stageForm = useForm({
        stage: application.current_stage,
        interview_notes: application.interview_notes || '',
        rejection_reason: application.rejection_reason || '',
    });

    // Form Konversi ke Karyawan
    const convertForm = useForm({
        national_id: '',
        birth_date: '1995-01-01',
        gender: 'male',
    });

    const handleStageSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        stageForm.post(
            route('recruitment.applications.stage', application.uuid),
            {
                onSuccess: () => setShowStageModal(false),
            },
        );
    };

    const handleConvertSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        convertForm.post(
            route('recruitment.applications.convert', application.uuid),
            {
                onSuccess: () => setShowConvertModal(false),
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                                Pelamar Posisi: {application.job.title}
                            </span>
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    application.current_stage_variant ===
                                    'success'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                        : application.current_stage_variant ===
                                            'danger'
                                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                }`}
                            >
                                {application.current_stage_label}
                            </span>
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {application.applicant_name}
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowStageModal(true)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                        >
                            Ubah Tahapan Seleksi
                        </button>
                        {application.is_hired && !application.is_converted && (
                            <button
                                type="button"
                                onClick={() => setShowConvertModal(true)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                            >
                                Konversi Jadi Karyawan
                            </button>
                        )}
                        <Link
                            href={route(
                                'recruitment.jobs.show',
                                application.job.uuid,
                            )}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Kembali ke Lowongan
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Pelamar: ${application.applicant_name}`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Status Banner jika Sudah Menjadi Karyawan */}
                    {application.is_converted && application.hired_employee && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                            <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
                                Kandidat Telah Resmi Menjadi Karyawan PeopleHub
                            </h3>
                            <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                                Terdaftar dengan NIP:{' '}
                                <strong>
                                    {application.hired_employee.employee_number}
                                </strong>{' '}
                                ({application.hired_employee.full_name}). Data
                                telah terintegrasi di modul Kepegawaian &
                                Payroll.
                            </p>
                        </div>
                    )}

                    {/* Informasi Profil Pelamar */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Data Kontak Kandidat
                            </h3>
                            <div className="mt-4 space-y-3 text-xs">
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Nama Lengkap
                                    </span>
                                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                        {application.applicant_name}
                                    </span>
                                </div>
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Email
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {application.email}
                                    </span>
                                </div>
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Nomor Telepon
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {application.phone}
                                    </span>
                                </div>
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Tautan CV / Portfolio
                                    </span>
                                    {application.resume_url ? (
                                        <a
                                            href={application.resume_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="font-bold text-indigo-600 underline hover:text-indigo-800 dark:text-indigo-400"
                                        >
                                            Buka Dokumen CV &rarr;
                                        </a>
                                    ) : (
                                        <span className="text-gray-400">
                                            Tidak dilampirkan
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Lamaran & Kompensasi
                            </h3>
                            <div className="mt-4 space-y-3 text-xs">
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Lowongan yang Dilamar
                                    </span>
                                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                        {application.job.title}
                                    </span>
                                </div>
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Divisi Penempatan
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {application.job.department_name}
                                    </span>
                                </div>
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Ekspektasi Gaji
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {application.expected_salary
                                            ? `Rp ${Number(application.expected_salary).toLocaleString('id-ID')}`
                                            : 'Dapat dinegosiasikan'}
                                    </span>
                                </div>
                                <div>
                                    <span className="block font-medium text-gray-400">
                                        Tanggal Pengajuan
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {application.applied_date}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Catatan Wawancara & Alasan Penolakan */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            Catatan Tim Rekrutmen & Feedback Wawancara
                        </h3>
                        <div className="mt-3 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
                            {application.interview_notes ? (
                                <p className="whitespace-pre-line">
                                    {application.interview_notes}
                                </p>
                            ) : (
                                <p className="italic text-gray-400">
                                    Belum ada catatan wawancara yang dicatatkan.
                                </p>
                            )}
                        </div>

                        {application.rejection_reason && (
                            <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-700">
                                <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400">
                                    Alasan Penolakan Kandidat:
                                </h4>
                                <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                                    {application.rejection_reason}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Perubahan Tahapan Seleksi */}
            <Modal
                show={showStageModal}
                onClose={() => setShowStageModal(false)}
            >
                <form onSubmit={handleStageSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Perbarui Tahapan Seleksi Kandidat
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Pindahkan kandidat ke tahapan berikutnya atau catatkan
                        hasil wawancara.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label
                                htmlFor="stage"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Tahapan Seleksi Baru
                            </label>
                            <select
                                id="stage"
                                value={stageForm.data.stage}
                                onChange={(e) =>
                                    stageForm.setData(
                                        'stage',
                                        e.target.value as ApplicationStageType,
                                    )
                                }
                                className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 text-sm font-semibold dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                required
                            >
                                {stages.map((st) => (
                                    <option key={st.value} value={st.value}>
                                        {st.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="interview_notes"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Catatan Hasil Wawancara / Evaluasi
                            </label>
                            <textarea
                                id="interview_notes"
                                rows={4}
                                value={stageForm.data.interview_notes}
                                onChange={(e) =>
                                    stageForm.setData(
                                        'interview_notes',
                                        e.target.value,
                                    )
                                }
                                placeholder="Catatan kelebihan, hasil tes teknis, ekspektasi kesesuaian budaya kerja..."
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            />
                        </div>

                        {stageForm.data.stage === 'rejected' && (
                            <div>
                                <label
                                    htmlFor="rejection_reason"
                                    className="block text-xs font-semibold text-rose-600 dark:text-rose-400"
                                >
                                    Alasan Tidak Lolos / Penolakan
                                </label>
                                <textarea
                                    id="rejection_reason"
                                    rows={3}
                                    value={stageForm.data.rejection_reason}
                                    onChange={(e) =>
                                        stageForm.setData(
                                            'rejection_reason',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Alasan tidak melanjutkan kandidat ke tahapan berikutnya..."
                                    className="mt-1 block w-full rounded-lg border-rose-300 text-sm dark:border-rose-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                />
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowStageModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <PrimaryButton
                            disabled={stageForm.processing}
                            className="min-h-[44px]"
                        >
                            {stageForm.processing
                                ? 'Menyimpan...'
                                : 'Simpan Tahapan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konversi ke Karyawan Baru */}
            <Modal
                show={showConvertModal}
                onClose={() => setShowConvertModal(false)}
            >
                <form onSubmit={handleConvertSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        Konversi Kandidat ke Karyawan Baru
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Kandidat akan didaftarkan sebagai Karyawan Aktif dengan
                        nomor induk pegawai otomatis di divisi{' '}
                        {application.job.department_name}.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label
                                htmlFor="national_id"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                NIK KTP (16 Digit - Opsional)
                            </label>
                            <TextInput
                                id="national_id"
                                type="text"
                                maxLength={16}
                                value={convertForm.data.national_id}
                                onChange={(e) =>
                                    convertForm.setData(
                                        'national_id',
                                        e.target.value,
                                    )
                                }
                                placeholder="Kosongkan untuk nomor acak otomatis"
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="gender"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Jenis Kelamin
                                </label>
                                <select
                                    id="gender"
                                    value={convertForm.data.gender}
                                    onChange={(e) =>
                                        convertForm.setData(
                                            'gender',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 text-sm font-semibold dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                >
                                    <option value="male">Laki-laki</option>
                                    <option value="female">Perempuan</option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="birth_date"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Tanggal Lahir
                                </label>
                                <TextInput
                                    id="birth_date"
                                    type="date"
                                    value={convertForm.data.birth_date}
                                    onChange={(e) =>
                                        convertForm.setData(
                                            'birth_date',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowConvertModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={convertForm.processing}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                        >
                            {convertForm.processing
                                ? 'Memproses...'
                                : 'Konfirmasi Konversi Karyawan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
