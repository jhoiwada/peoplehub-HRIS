import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { EmployeeProfileFormData } from '@/types/employee-change-request';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Props {
    currentData: EmployeeProfileFormData;
}

export default function ChangeRequestCreate({ currentData }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        phone: currentData.phone,
        email_personal: currentData.email_personal,
        address_domicile: currentData.address_domicile,
        address_ktp: currentData.address_ktp,
        bank_name: currentData.bank_name,
        bank_account_no: currentData.bank_account_no,
        bank_account_name: currentData.bank_account_name,
        reason: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('profile.change-requests.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('profile.change-requests.index')}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                        title="Kembali ke Daftar Permohonan"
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
                            Pengajuan Pembaruan Data Diri
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Ubah bidang data yang perlu diperbarui. Data baru
                            akan aktif setelah disetujui oleh tim HR.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Pengajuan Pembaruan Data Diri" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    {/* Ringkasan Identitas Karyawan */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <span className="block text-xs font-medium text-slate-500">
                            Pemohon
                        </span>
                        <h3 className="text-base font-bold text-slate-900">
                            {currentData.full_name} (
                            {currentData.employee_number})
                        </h3>
                    </div>

                    <form
                        onSubmit={submit}
                        className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        {/* Bagian 1: Kontak & Komunikasi */}
                        <div>
                            <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                                1. Kontak & Komunikasi Pribadi
                            </h4>
                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Nomor Telepon / WhatsApp
                                    </label>
                                    <input
                                        id="phone"
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData('phone', e.target.value)
                                        }
                                        placeholder="Contoh: 081234567890"
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.phone && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label
                                        htmlFor="email_personal"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Email Pribadi
                                    </label>
                                    <input
                                        id="email_personal"
                                        type="email"
                                        value={data.email_personal}
                                        onChange={(e) =>
                                            setData(
                                                'email_personal',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="nama@gmail.com"
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.email_personal && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.email_personal}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Bagian 2: Alamat Tempat Tinggal */}
                        <div>
                            <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                                2. Alamat Domisili & KTP
                            </h4>
                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="address_domicile"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Alamat Domisili (Tempat Tinggal Saat
                                        Ini)
                                    </label>
                                    <textarea
                                        id="address_domicile"
                                        rows={3}
                                        value={data.address_domicile}
                                        onChange={(e) =>
                                            setData(
                                                'address_domicile',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Alamat tempat tinggal riil..."
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.address_domicile && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.address_domicile}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label
                                        htmlFor="address_ktp"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Alamat Sesuai KTP
                                    </label>
                                    <textarea
                                        id="address_ktp"
                                        rows={3}
                                        value={data.address_ktp}
                                        onChange={(e) =>
                                            setData(
                                                'address_ktp',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Alamat resmi di kartu identitas..."
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.address_ktp && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.address_ktp}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Bagian 3: Rekening Bank Payroll */}
                        <div>
                            <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                                3. Rekening Bank Penggajian (Payroll)
                            </h4>
                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <label
                                        htmlFor="bank_name"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Nama Bank
                                    </label>
                                    <input
                                        id="bank_name"
                                        type="text"
                                        value={data.bank_name}
                                        onChange={(e) =>
                                            setData('bank_name', e.target.value)
                                        }
                                        placeholder="Contoh: BCA / Bank Mandiri / BNI"
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.bank_name && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.bank_name}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label
                                        htmlFor="bank_account_no"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Nomor Rekening
                                    </label>
                                    <input
                                        id="bank_account_no"
                                        type="text"
                                        value={data.bank_account_no}
                                        onChange={(e) =>
                                            setData(
                                                'bank_account_no',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Nomor rekening baru..."
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.bank_account_no && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.bank_account_no}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label
                                        htmlFor="bank_account_name"
                                        className="block text-xs font-semibold text-slate-700"
                                    >
                                        Nama Pemilik Rekening
                                    </label>
                                    <input
                                        id="bank_account_name"
                                        type="text"
                                        value={data.bank_account_name}
                                        onChange={(e) =>
                                            setData(
                                                'bank_account_name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Harus sesuai buku tabungan..."
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    {errors.bank_account_name && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.bank_account_name}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Alasan Perubahan */}
                        <div>
                            <label
                                htmlFor="reason"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Alasan Permohonan Perubahan Data (Opsional)
                            </label>
                            <textarea
                                id="reason"
                                rows={2}
                                value={data.reason}
                                onChange={(e) =>
                                    setData('reason', e.target.value)
                                }
                                placeholder="Contoh: Pindah tempat tinggal / Pembukaan rekening bank baru untuk penggajian..."
                                className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            {errors.reason && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.reason}
                                </p>
                            )}
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                            <Link
                                href={route('profile.change-requests.index')}
                                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Mengirim...'
                                    : 'Kirim Permohonan ke HR'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
