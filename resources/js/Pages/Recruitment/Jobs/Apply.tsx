import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface JobInfo {
    id: number;
    uuid: string;
    title: string;
    job_code: string;
    department_name: string;
    employment_type: string;
    requirements: string;
    job_description: string;
}

interface ApplyProps {
    job: JobInfo;
}

export default function JobApply({ job }: ApplyProps) {
    const { data, setData, post, processing, errors } = useForm({
        applicant_name: '',
        email: '',
        phone: '',
        resume_url: '',
        expected_salary: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('recruitment.applications.store', job.uuid));
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 dark:bg-gray-900">
            <Head title={`Lamar Pekerjaan: ${job.title}`} />

            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                {/* Header Posisi */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                    <span className="font-mono text-xs font-bold text-gray-500 dark:text-gray-400">
                        {job.job_code} &bull; {job.department_name} &bull;{' '}
                        {job.employment_type}
                    </span>
                    <h1 className="mt-2 text-2xl font-black text-gray-900 dark:text-gray-100">
                        {job.title}
                    </h1>
                    <div className="mt-4 border-t border-gray-100 pt-4 text-xs leading-relaxed text-gray-600 dark:border-gray-700 dark:text-gray-300">
                        <h4 className="font-bold text-gray-800 dark:text-gray-200">
                            Deskripsi Pekerjaan:
                        </h4>
                        <p className="mt-1 whitespace-pre-line">
                            {job.job_description}
                        </p>

                        <h4 className="mt-4 font-bold text-gray-800 dark:text-gray-200">
                            Kualifikasi:
                        </h4>
                        <p className="mt-1 whitespace-pre-line">
                            {job.requirements}
                        </p>
                    </div>
                </div>

                {/* Form Pendaftaran Lamaran */}
                <form
                    onSubmit={submit}
                    className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800"
                >
                    <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Kirimkan Lamaran Anda
                    </h2>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Lengkapi data diri dan tautan CV/Portofolio Anda untuk
                        mempermudah proses seleksi berkas.
                    </p>

                    <div className="mt-6 space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="applicant_name"
                                value="Nama Lengkap"
                            />
                            <TextInput
                                id="applicant_name"
                                type="text"
                                value={data.applicant_name}
                                onChange={(e) =>
                                    setData('applicant_name', e.target.value)
                                }
                                placeholder="Masukkan nama lengkap Anda"
                                className="mt-1 block w-full"
                                required
                            />
                            {errors.applicant_name && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.applicant_name}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="email"
                                    value="Alamat Email Aktif"
                                />
                                <TextInput
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    placeholder="nama@email.com"
                                    className="mt-1 block w-full"
                                    required
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="phone"
                                    value="Nomor Telepon / WhatsApp"
                                />
                                <TextInput
                                    id="phone"
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    placeholder="081234567890"
                                    className="mt-1 block w-full"
                                    required
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="resume_url"
                                value="Tautan CV / Resume / LinkedIn (Opsional)"
                            />
                            <TextInput
                                id="resume_url"
                                type="url"
                                value={data.resume_url}
                                onChange={(e) =>
                                    setData('resume_url', e.target.value)
                                }
                                placeholder="https://linkedin.com/in/... atau tautan Google Drive CV"
                                className="mt-1 block w-full"
                            />
                            {errors.resume_url && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.resume_url}
                                </p>
                            )}
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="expected_salary"
                                value="Ekspektasi Gaji Bulanan (Rp) (Opsional)"
                            />
                            <TextInput
                                id="expected_salary"
                                type="number"
                                min="0"
                                value={data.expected_salary}
                                onChange={(e) =>
                                    setData('expected_salary', e.target.value)
                                }
                                placeholder="Contoh: 12000000"
                                className="mt-1 block w-full"
                            />
                            {errors.expected_salary && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.expected_salary}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-5 dark:border-gray-700">
                        <Link
                            href={route('recruitment.jobs.show', job.uuid)}
                            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            &larr; Kembali ke Detail Lowongan
                        </Link>
                        <PrimaryButton
                            disabled={processing}
                            className="min-h-[44px]"
                        >
                            {processing
                                ? 'Mengirimkan...'
                                : 'Kirim Lamaran Sekarang'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </div>
    );
}
