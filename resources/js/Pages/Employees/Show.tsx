import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Employee } from '@/types/employee';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';

interface Props {
    employee: Employee;
    canRevealPii: boolean;
}

interface DecryptedPii {
    national_id: string;
    tax_id?: string;
    bank_account_no?: string;
    bpjs_health_no?: string;
    bpjs_employment_no?: string;
}

export default function Show({ employee, canRevealPii }: Props) {
    const [activeTab, setActiveTab] = useState<
        'personal' | 'career' | 'family' | 'documents'
    >('personal');
    const [revealedPii, setRevealedPii] = useState<DecryptedPii | null>(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const [revealError, setRevealError] = useState<string | null>(null);

    const handleRevealPii = async () => {
        setIsRevealing(true);
        setRevealError(null);
        try {
            const res = await axios.post<DecryptedPii>(
                route('employees.reveal-pii', employee.id),
            );
            setRevealedPii(res.data);
        } catch (err: unknown) {
            const message =
                axios.isAxiosError(err) && err.response?.data?.message
                    ? err.response.data.message
                    : 'Gagal membuka data pribadi. Pastikan Anda memiliki izin akses.';
            setRevealError(message);
        } finally {
            setIsRevealing(false);
        }
    };

    const handleDelete = () => {
        if (
            confirm(
                `Apakah Anda yakin ingin menonaktifkan karyawan ${employee.full_name}?`,
            )
        ) {
            router.delete(route('employees.destroy', employee.id));
        }
    };

    const getInitials = (name: string): string => {
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-lg font-bold text-white shadow-sm">
                            {getInitials(employee.full_name)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                    {employee.full_name}
                                </h1>
                                <span className="rounded border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                    {employee.status}
                                </span>
                            </div>
                            <p className="font-mono text-sm text-slate-600 dark:text-slate-400">
                                NIK: {employee.employee_number} &bull;{' '}
                                {employee.position?.name || 'Staff'} (
                                {employee.department?.name || 'Umum'})
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('employees.index')}
                            className="inline-flex min-h-[44px] items-center rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                            &larr; Kembali
                        </Link>
                        <Link
                            href={route('employees.edit', employee.id)}
                            className="inline-flex min-h-[44px] items-center rounded bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                        >
                            Ubah Data
                        </Link>
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="min-h-[44px] rounded border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/50"
                        >
                            Nonaktifkan
                        </button>
                    </div>
                </div>
            }
        >
            <Head title={`Profil Karyawan: ${employee.full_name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Tab Bar */}
                    <div className="rounded-t-lg border-b border-slate-200 bg-white px-4 dark:border-slate-700 dark:bg-slate-800">
                        <nav
                            className="-mb-px flex space-x-6 overflow-x-auto"
                            aria-label="Tabs"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveTab('personal')}
                                className={`min-h-[48px] whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                    activeTab === 'personal'
                                        ? 'border-emerald-700 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400'
                                }`}
                            >
                                Data Pribadi & Kontak
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('career')}
                                className={`min-h-[48px] whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                    activeTab === 'career'
                                        ? 'border-emerald-700 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400'
                                }`}
                            >
                                Struktur Organisasi & Karir
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('family')}
                                className={`min-h-[48px] whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                    activeTab === 'family'
                                        ? 'border-emerald-700 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400'
                                }`}
                            >
                                Keluarga & Tanggungan (
                                {employee.families?.length || 0})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('documents')}
                                className={`min-h-[48px] whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                    activeTab === 'documents'
                                        ? 'border-emerald-700 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400'
                                }`}
                            >
                                Dokumen Kepegawaian (
                                {employee.documents?.length || 0})
                            </button>
                        </nav>
                    </div>

                    {/* Tab 1: Data Pribadi & Privasi */}
                    {activeTab === 'personal' && (
                        <div className="space-y-6 rounded-b-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {/* Kotak UU PDP & Data Sensitif */}
                            <div className="rounded border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                            Perlindungan Data Sensitif (UU PDP
                                            No. 27/2022)
                                        </h3>
                                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                                            Kolom NIK KTP, NPWP, Rekening, dan
                                            BPJS tersimpan dalam enkripsi
                                            kriptografi. Pembukaan data akan
                                            dicatat ke dalam audit trail.
                                        </p>
                                    </div>
                                    {canRevealPii && !revealedPii && (
                                        <button
                                            type="button"
                                            onClick={handleRevealPii}
                                            disabled={isRevealing}
                                            className="min-h-[44px] shrink-0 rounded bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                                        >
                                            {isRevealing
                                                ? 'Membuka...'
                                                : 'Buka Data Sensitif'}
                                        </button>
                                    )}
                                </div>

                                {revealError && (
                                    <div className="mt-3 rounded border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                                        {revealError}
                                    </div>
                                )}

                                {revealedPii && (
                                    <div className="mt-3 rounded border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 dark:bg-blue-950 dark:text-blue-200">
                                        Data pribadi telah dibuka. Aksi audit
                                        ini tercatat atas nama akun Anda.
                                    </div>
                                )}
                            </div>

                            {/* Grid Detail Pribadi */}
                            <div className="grid grid-cols-1 gap-6 text-sm md:grid-cols-2">
                                <div>
                                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Identitas Utama
                                    </h4>
                                    <dl className="space-y-3">
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Nama Lengkap
                                            </dt>
                                            <dd className="font-semibold text-slate-900 dark:text-slate-100">
                                                {employee.full_name}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Nama Panggilan
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.nickname || '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                NIK KTP
                                            </dt>
                                            <dd className="font-mono font-medium text-slate-900 dark:text-slate-100">
                                                {revealedPii
                                                    ? revealedPii.national_id
                                                    : employee.masked_national_id ||
                                                      '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Jenis Kelamin
                                            </dt>
                                            <dd className="capitalize text-slate-800 dark:text-slate-200">
                                                {employee.gender === 'male'
                                                    ? 'Laki-laki'
                                                    : 'Perempuan'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Tempat, Tanggal Lahir
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.birth_place || '-'},{' '}
                                                {employee.birth_date}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Agama
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.religion || '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Status Pernikahan
                                            </dt>
                                            <dd className="capitalize text-slate-800 dark:text-slate-200">
                                                {employee.marital_status || '-'}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <div>
                                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Pajak & Informasi Bank
                                    </h4>
                                    <dl className="space-y-3">
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                NPWP
                                            </dt>
                                            <dd className="font-mono text-slate-900 dark:text-slate-100">
                                                {revealedPii
                                                    ? revealedPii.tax_id
                                                    : (employee.has_tax_id ??
                                                        Boolean(
                                                            employee.tax_id,
                                                        ))
                                                      ? 'Tersimpan (Terenkripsi)'
                                                      : '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Status PTKP
                                            </dt>
                                            <dd className="font-semibold text-slate-900 dark:text-slate-100">
                                                {employee.ptkp_status}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Bank & No Rekening
                                            </dt>
                                            <dd className="font-mono text-slate-900 dark:text-slate-100">
                                                {employee.bank_name || 'Bank'} :{' '}
                                                {revealedPii
                                                    ? revealedPii.bank_account_no
                                                    : employee.masked_bank_account_no ||
                                                      '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Atas Nama Rekening
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.bank_account_name ||
                                                    '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                BPJS Kesehatan
                                            </dt>
                                            <dd className="font-mono text-slate-900 dark:text-slate-100">
                                                {revealedPii
                                                    ? revealedPii.bpjs_health_no
                                                    : (employee.has_bpjs_health_no ??
                                                        Boolean(
                                                            employee.bpjs_health_no,
                                                        ))
                                                      ? 'Tersimpan (Terenkripsi)'
                                                      : '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                BPJS Ketenagakerjaan
                                            </dt>
                                            <dd className="font-mono text-slate-900 dark:text-slate-100">
                                                {revealedPii
                                                    ? revealedPii.bpjs_employment_no
                                                    : (employee.has_bpjs_employment_no ??
                                                        Boolean(
                                                            employee.bpjs_employment_no,
                                                        ))
                                                      ? 'Tersimpan (Terenkripsi)'
                                                      : '-'}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>

                            {/* Alamat & Kontak */}
                            <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
                                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Kontak & Alamat Tempat Tinggal
                                </h4>
                                <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                                    <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                                        <span className="mb-1 block text-xs text-slate-500">
                                            Email & Telepon:
                                        </span>
                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                            Kantor: {employee.email_work || '-'}
                                        </div>
                                        <div className="text-slate-700 dark:text-slate-300">
                                            Pribadi:{' '}
                                            {employee.email_personal || '-'}
                                        </div>
                                        <div className="text-slate-700 dark:text-slate-300">
                                            Telepon: {employee.phone || '-'}
                                        </div>
                                    </div>
                                    <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                                        <span className="mb-1 block text-xs text-slate-500">
                                            Alamat:
                                        </span>
                                        <div className="text-slate-900 dark:text-slate-100">
                                            KTP: {employee.address_ktp || '-'}
                                        </div>
                                        <div className="mt-1 text-slate-700 dark:text-slate-300">
                                            Domisili:{' '}
                                            {employee.address_domicile || '-'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Karir & Organisasi */}
                    {activeTab === 'career' && (
                        <div className="space-y-6 rounded-b-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="grid grid-cols-1 gap-6 text-sm md:grid-cols-2">
                                <div>
                                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Penempatan Kerja
                                    </h4>
                                    <dl className="space-y-3">
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Perusahaan
                                            </dt>
                                            <dd className="font-semibold text-slate-900 dark:text-slate-100">
                                                {employee.company?.name || '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Cabang Fisik
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.branch?.name || '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Departemen
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.department?.name ||
                                                    '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Jabatan Resmi
                                            </dt>
                                            <dd className="font-semibold text-slate-900 dark:text-slate-100">
                                                {employee.position?.name || '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Atasan Langsung
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.manager ? (
                                                    <Link
                                                        href={route(
                                                            'employees.show',
                                                            employee.manager.id,
                                                        )}
                                                        className="font-medium text-blue-800 hover:underline dark:text-blue-400"
                                                    >
                                                        {
                                                            employee.manager
                                                                .full_name
                                                        }{' '}
                                                        (
                                                        {
                                                            employee.manager
                                                                .employee_number
                                                        }
                                                        )
                                                    </Link>
                                                ) : (
                                                    'Tidak Ada (Level Tertinggi)'
                                                )}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <div>
                                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Perjanjian Kerja
                                    </h4>
                                    <dl className="space-y-3">
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Status Ikatan Kerja
                                            </dt>
                                            <dd className="font-semibold capitalize text-slate-900 dark:text-slate-100">
                                                {employee.employment_status}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Tanggal Mulai Bergabung
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.join_date}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Mulai Kontrak
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.contract_start || '-'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-700/60">
                                            <dt className="text-slate-500">
                                                Selesai Kontrak
                                            </dt>
                                            <dd className="text-slate-800 dark:text-slate-200">
                                                {employee.contract_end || '-'}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>

                            {/* Riwayat Karir Timeline */}
                            <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
                                <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Catatan Rekam Jejak Karir
                                </h4>
                                {!employee.histories ||
                                employee.histories.length === 0 ? (
                                    <p className="text-xs text-slate-500">
                                        Belum ada catatan mutasi atau promosi.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {employee.histories.map((h) => (
                                            <div
                                                key={h.id}
                                                className="flex justify-between rounded border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                                            >
                                                <div>
                                                    <span className="font-bold uppercase text-slate-900 dark:text-slate-100">
                                                        {h.type}
                                                    </span>{' '}
                                                    <span className="text-slate-500">
                                                        pada {h.effective_date}
                                                    </span>
                                                    <p className="mt-1 text-slate-700 dark:text-slate-300">
                                                        {h.notes ||
                                                            'Perubahan data kepegawaian'}
                                                    </p>
                                                </div>
                                                <div className="text-slate-400">
                                                    Dicatat oleh{' '}
                                                    {h.creator?.name ||
                                                        'Sistem'}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tab 3: Keluarga */}
                    {activeTab === 'family' && (
                        <div className="rounded-b-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {!employee.families ||
                            employee.families.length === 0 ? (
                                <div className="py-8 text-center">
                                    <p className="text-sm text-slate-500">
                                        Belum ada anggota keluarga atau kontak
                                        darurat yang didaftarkan.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 dark:bg-slate-900">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Nama
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Hubungan
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Tanggal Lahir
                                                </th>
                                                <th className="px-4 py-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Tanggungan PTKP
                                                </th>
                                                <th className="px-4 py-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Kontak Darurat
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    No. Telepon
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {employee.families.map((f) => (
                                                <tr key={f.id}>
                                                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                                                        {f.name}
                                                    </td>
                                                    <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-300">
                                                        {f.relationship}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                                                        {f.birth_date || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        {f.is_dependent ? (
                                                            <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                                                                Ya
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                Tidak
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        {f.is_emergency_contact ? (
                                                            <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                                                                Ya
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                Tidak
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                                                        {f.phone || '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 4: Dokumen */}
                    {activeTab === 'documents' && (
                        <div className="rounded-b-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {!employee.documents ||
                            employee.documents.length === 0 ? (
                                <div className="py-8 text-center">
                                    <p className="text-sm text-slate-500">
                                        Belum ada berkas dokumen kepegawaian
                                        yang diunggah.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 dark:bg-slate-900">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Jenis Dokumen
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Judul Berkas
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Ukuran
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Masa Berlaku
                                                </th>
                                                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Pengunggah
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {employee.documents.map((d) => (
                                                <tr key={d.id}>
                                                    <td className="px-4 py-3 text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                                                        {d.type}
                                                    </td>
                                                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                                                        {d.title}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-slate-500">
                                                        {(
                                                            d.size / 1024
                                                        ).toFixed(1)}{' '}
                                                        KB
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                                        {d.expires_at ||
                                                            'Permanen'}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                                        {d.uploader?.name ||
                                                            'Sistem'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
