import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { FormEventHandler, useRef, useState } from 'react';

export default function ImportCreate() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(
        null,
    );

    const { data, setData, post, processing, errors } = useForm<{
        file: File | null;
    }>({
        file: null,
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const f = e.target.files[0];
            setData('file', f);
            setSelectedFileName(f.name);
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!data.file) {
            alert('Silakan pilih berkas CSV terlebih dahulu.');
            return;
        }

        post(route('employees.import.store'), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('employees.import.index')}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                        title="Kembali ke Riwayat Import"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            />
                        </svg>
                    </Link>
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900">
                            Unggah Import Data Karyawan Massal
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Impor puluhan hingga ratusan data personil secara
                            instan dengan validasi otomatis format UU PDP.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Import Data Karyawan Massal" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    {/* Panduan & Tombol Download Template */}
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-6 shadow-sm">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Unduh Template Format Resmi
                                </h3>
                                <p className="mt-1 text-xs text-slate-600">
                                    Gunakan template CSV standar PeopleHub untuk
                                    memastikan susunan kolom sesuai dengan
                                    aturan sistem.
                                </p>
                            </div>
                            <a
                                href={route('employees.import.template')}
                                className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
                            >
                                <svg
                                    className="mr-2 h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                    />
                                </svg>
                                Unduh Template (.csv)
                            </a>
                        </div>

                        {/* Petunjuk Kolom Ringkas */}
                        <div className="mt-5 border-t border-indigo-100 pt-4 text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">
                                Petunjuk Pengisian Kolom:
                            </span>
                            <ul className="mt-2 grid list-disc grid-cols-1 gap-2 pl-5 sm:grid-cols-2">
                                <li>
                                    <strong>NIK KTP:</strong> Harus tepat 16
                                    digit angka (contoh: 3171011505900001).
                                </li>
                                <li>
                                    <strong>Jenis Kelamin:</strong> Gunakan L/P
                                    atau Laki-laki/Perempuan.
                                </li>
                                <li>
                                    <strong>Tanggal Lahir & Masuk:</strong>{' '}
                                    Format YYYY-MM-DD atau DD/MM/YYYY.
                                </li>
                                <li>
                                    <strong>Status Kepegawaian:</strong> Tetap,
                                    Kontrak, Probasi, atau Magang.
                                </li>
                                <li>
                                    <strong>Kode Cabang:</strong> Harus sesuai
                                    dengan kode cabang aktif (misal JKT-01).
                                </li>
                                <li>
                                    <strong>Kode Departemen:</strong> Harus
                                    sesuai kode divisi (misal ENG, HRD, FIN).
                                </li>
                                <li>
                                    <strong>Kode Jabatan:</strong> Harus sesuai
                                    kode master posisi di perusahaan.
                                </li>
                                <li>
                                    <strong>NIK Atasan (Opsional):</strong>{' '}
                                    Masukkan employee_number milik manajer.
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Form Upload Berkas */}
                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        <div>
                            <label className="block text-sm font-semibold text-slate-900">
                                Pilih Berkas CSV Karyawan{' '}
                                <span className="text-rose-500">*</span>
                            </label>

                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-8 text-center transition-colors hover:border-indigo-500 hover:bg-slate-50"
                            >
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                    <svg
                                        className="h-6 w-6"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                        />
                                    </svg>
                                </div>
                                <p className="mt-3 text-sm font-semibold text-slate-800">
                                    {selectedFileName ||
                                        'Klik di sini untuk memilih berkas CSV'}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Mendukung format .csv atau .txt (Maksimal
                                    10MB)
                                </p>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".csv,.txt"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </div>

                            {errors.file && (
                                <p className="mt-1.5 text-xs font-medium text-rose-600">
                                    {errors.file}
                                </p>
                            )}
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                            <Link
                                href={route('employees.import.index')}
                                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing || !data.file}
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <svg
                                            className="mr-2 h-4 w-4 animate-spin"
                                            viewBox="0 0 24 24"
                                        >
                                            <circle
                                                className="opacity-25"
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                                fill="none"
                                            />
                                            <path
                                                className="opacity-75"
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8v8H4z"
                                            />
                                        </svg>
                                        Memvalidasi & Mengimpor...
                                    </>
                                ) : (
                                    'Mulai Proses Import'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
