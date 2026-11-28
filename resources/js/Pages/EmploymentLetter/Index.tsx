import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { LetterSummary, LetterTypeOption } from '@/types/employment-letter';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
}

interface Props {
    myLetters: PaginatedData<LetterSummary> | null;
    teamLetters: PaginatedData<LetterSummary> | null;
    canApprove: boolean;
    availableTypes: LetterTypeOption[];
}

export default function LetterIndex({
    myLetters,
    teamLetters,
    canApprove,
}: Props) {
    const [activeTab, setActiveTab] = useState<'my' | 'team'>('my');

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Disetujui
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        Ditolak
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Menunggu Persetujuan
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900">
                            Surat Keterangan Kerja & Paklaring
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Layanan penerbitan surat keterangan kerja aktif dan
                            surat pengalaman kerja resmi berstandar hukum
                            ketenagakerjaan.
                        </p>
                    </div>

                    <Link
                        href={route('employment-letters.create')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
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
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        Ajukan Surat Keterangan
                    </Link>
                </div>
            }
        >
            <Head title="Surat Keterangan Kerja & Paklaring" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {canApprove && (
                        <div className="flex border-b border-slate-200">
                            <button
                                type="button"
                                onClick={() => setActiveTab('my')}
                                className={`min-h-[44px] border-b-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'my'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                                }`}
                            >
                                Pengajuan Saya{' '}
                                {myLetters && (
                                    <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                        {myLetters.total}
                                    </span>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('team')}
                                className={`min-h-[44px] border-b-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'team'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                                }`}
                            >
                                Verifikasi Tim / HR{' '}
                                {teamLetters && (
                                    <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                        {teamLetters.total}
                                    </span>
                                )}
                            </button>
                        </div>
                    )}

                    {activeTab === 'my' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Riwayat Pengajuan Surat Saya
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Daftar permohonan surat keterangan kerja
                                    aktif atau paklaring yang telah Anda ajukan.
                                </p>
                            </div>

                            {myLetters && myLetters.data.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">
                                                    Jenis Surat
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tujuan / Keperluan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Nomor Surat
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tanggal Terbit
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-right font-semibold">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {myLetters.data.map((letter) => (
                                                <tr
                                                    key={letter.uuid}
                                                    className="transition-colors hover:bg-slate-50/75"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-900">
                                                            {
                                                                letter.letter_type_label
                                                            }
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            Diajukan:{' '}
                                                            {letter.created_at}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-700">
                                                        {letter.purpose}
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-xs text-slate-800">
                                                        {letter.letter_number || (
                                                            <span className="italic text-slate-400">
                                                                Belum terbit
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-600">
                                                        {letter.issued_at ||
                                                            '-'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(
                                                            letter.status,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="inline-flex items-center gap-2">
                                                            <Link
                                                                href={route(
                                                                    'employment-letters.show',
                                                                    letter.uuid,
                                                                )}
                                                                className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-100"
                                                            >
                                                                Detail
                                                            </Link>
                                                            {letter.status ===
                                                                'approved' && (
                                                                <a
                                                                    href={route(
                                                                        'employment-letters.print',
                                                                        letter.uuid,
                                                                    )}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex min-h-[36px] items-center rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                                                                >
                                                                    Cetak
                                                                </a>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-12 text-center">
                                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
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
                                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                            />
                                        </svg>
                                    </div>
                                    <h4 className="text-sm font-semibold text-slate-900">
                                        Belum Ada Pengajuan Surat
                                    </h4>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Anda belum pernah mengajukan surat
                                        keterangan kerja atau paklaring.
                                    </p>
                                    <div className="mt-4">
                                        <Link
                                            href={route(
                                                'employment-letters.create',
                                            )}
                                            className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                                        >
                                            Buat Pengajuan Pertama
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {myLetters && myLetters.last_page > 1 && (
                                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                                    <span>
                                        Halaman {myLetters.current_page} dari{' '}
                                        {myLetters.last_page}
                                    </span>
                                    <div className="flex gap-2">
                                        {myLetters.prev_page_url && (
                                            <Link
                                                href={myLetters.prev_page_url}
                                                className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                            >
                                                Sebelumnya
                                            </Link>
                                        )}
                                        {myLetters.next_page_url && (
                                            <Link
                                                href={myLetters.next_page_url}
                                                className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                            >
                                                Berikutnya
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'team' && canApprove && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Daftar Pengajuan Surat Tim / Karyawan
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Verifikasi permohonan surat keterangan dan
                                    terbitkan nomor surat resmi perusahaan.
                                </p>
                            </div>

                            {teamLetters && teamLetters.data.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">
                                                    Karyawan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Jenis Surat
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tujuan / Keperluan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Nomor Surat
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-right font-semibold">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {teamLetters.data.map((letter) => (
                                                <tr
                                                    key={letter.uuid}
                                                    className="transition-colors hover:bg-slate-50/75"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-900">
                                                            {
                                                                letter.employee_name
                                                            }
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {
                                                                letter.employee_number
                                                            }{' '}
                                                            |{' '}
                                                            {letter.department}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-800">
                                                            {
                                                                letter.letter_type_label
                                                            }
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {letter.created_at}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-700">
                                                        {letter.purpose}
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-xs text-slate-800">
                                                        {letter.letter_number || (
                                                            <span className="italic text-slate-400">
                                                                Menunggu Terbit
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(
                                                            letter.status,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="inline-flex items-center gap-2">
                                                            <Link
                                                                href={route(
                                                                    'employment-letters.show',
                                                                    letter.uuid,
                                                                )}
                                                                className="inline-flex min-h-[36px] items-center rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                                                            >
                                                                {letter.status ===
                                                                'pending'
                                                                    ? 'Tinjau'
                                                                    : 'Detail'}
                                                            </Link>
                                                            {letter.status ===
                                                                'approved' && (
                                                                <a
                                                                    href={route(
                                                                        'employment-letters.print',
                                                                        letter.uuid,
                                                                    )}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                                                                >
                                                                    Cetak
                                                                </a>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-12 text-center text-slate-500">
                                    <p className="text-sm">
                                        Tidak ada permohonan surat kerja yang
                                        perlu ditinjau saat ini.
                                    </p>
                                </div>
                            )}

                            {teamLetters && teamLetters.last_page > 1 && (
                                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                                    <span>
                                        Halaman {teamLetters.current_page} dari{' '}
                                        {teamLetters.last_page}
                                    </span>
                                    <div className="flex gap-2">
                                        {teamLetters.prev_page_url && (
                                            <Link
                                                href={teamLetters.prev_page_url}
                                                className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                            >
                                                Sebelumnya
                                            </Link>
                                        )}
                                        {teamLetters.next_page_url && (
                                            <Link
                                                href={teamLetters.next_page_url}
                                                className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                            >
                                                Berikutnya
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
