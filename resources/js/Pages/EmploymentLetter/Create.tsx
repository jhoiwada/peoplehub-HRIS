import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    LetterEmployee,
    LetterTypeOption,
    LetterTypeValue,
} from '@/types/employment-letter';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Props {
    employee: LetterEmployee;
    availableTypes: LetterTypeOption[];
}

export default function CreateLetter({ employee, availableTypes }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        letter_type: LetterTypeValue;
        purpose: string;
        notes: string;
    }>({
        letter_type: 'active_employment',
        purpose: '',
        notes: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('employment-letters.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('employment-letters.index')}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                        title="Kembali ke Daftar Surat"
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
                            Pengajuan Surat Keterangan Kerja
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Pilih jenis surat dan cantumkan tujuan resmi
                            permohonan dokumen kepegawaian Anda.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Pengajuan Surat Keterangan Kerja" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    {/* Ringkasan Profil Karyawan */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="text-sm font-semibold text-slate-900">
                            Data Pemohon (Karyawan)
                        </h3>
                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-lg bg-slate-50 p-3">
                                <span className="block text-xs text-slate-500">
                                    Nama Lengkap
                                </span>
                                <span className="text-sm font-semibold text-slate-900">
                                    {employee.full_name}
                                </span>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-3">
                                <span className="block text-xs text-slate-500">
                                    Nomor Induk Karyawan
                                </span>
                                <span className="text-sm font-semibold text-slate-900">
                                    {employee.employee_number}
                                </span>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-3">
                                <span className="block text-xs text-slate-500">
                                    Departemen / Jabatan
                                </span>
                                <span className="text-sm font-semibold text-slate-900">
                                    {employee.department} - {employee.position}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Form Pengajuan */}
                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        {/* Pilihan Jenis Surat */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-900">
                                Pilih Jenis Surat Keterangan{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {availableTypes.map((type) => {
                                    const isSelected =
                                        data.letter_type === type.value;
                                    return (
                                        <div
                                            key={type.value}
                                            onClick={() =>
                                                setData(
                                                    'letter_type',
                                                    type.value,
                                                )
                                            }
                                            className={`cursor-pointer rounded-xl border p-4 transition-all ${
                                                isSelected
                                                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500'
                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <span className="inline-block rounded bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">
                                                        {type.code}
                                                    </span>
                                                    <h4 className="mt-1 text-sm font-semibold text-slate-900">
                                                        {type.label}
                                                    </h4>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {type.value ===
                                                        'active_employment'
                                                            ? 'Menerangkan status aktif bekerja untuk keperluan bank (KPR/KTA), visa kedutaan, paspor, atau dinas.'
                                                            : 'Menerangkan riwayat masa bakti dan apresiasi kerja untuk karyawan yang telah menyelesaikan kontrak atau resign.'}
                                                    </p>
                                                </div>
                                                <input
                                                    type="radio"
                                                    name="letter_type"
                                                    value={type.value}
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        setData(
                                                            'letter_type',
                                                            type.value,
                                                        )
                                                    }
                                                    className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            {errors.letter_type && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.letter_type}
                                </p>
                            )}
                        </div>

                        {/* Tujuan / Keperluan */}
                        <div>
                            <label
                                htmlFor="purpose"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Tujuan / Keperluan Surat{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="purpose"
                                type="text"
                                value={data.purpose}
                                onChange={(e) =>
                                    setData('purpose', e.target.value)
                                }
                                placeholder="Contoh: Pengajuan KPR Bank Mandiri / Pengajuan Visa ke Jepang / Pembukaan Rekening"
                                className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Tujuan ini akan dicantumkan secara resmi pada
                                badan surat keterangan.
                            </p>
                            {errors.purpose && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.purpose}
                                </p>
                            )}
                        </div>

                        {/* Catatan Tambahan */}
                        <div>
                            <label
                                htmlFor="notes"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Catatan Tambahan (Opsional)
                            </label>
                            <textarea
                                id="notes"
                                rows={3}
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                placeholder="Tuliskan keterangan spesifik yang perlu diperhatikan oleh HR Admin..."
                                className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            {errors.notes && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.notes}
                                </p>
                            )}
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                            <Link
                                href={route('employment-letters.index')}
                                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Memproses...'
                                    : 'Kirim Permohonan Surat'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
