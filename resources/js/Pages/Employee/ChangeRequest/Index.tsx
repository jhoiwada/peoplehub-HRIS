import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ChangeRequestSummary } from '@/types/employee-change-request';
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
    myRequests: PaginatedData<ChangeRequestSummary> | null;
    teamRequests: PaginatedData<ChangeRequestSummary> | null;
    canManage: boolean;
}

export default function ChangeRequestIndex({
    myRequests,
    teamRequests,
    canManage,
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
                        Menunggu Verifikasi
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
                            Pengajuan Perubahan Data Mandiri
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Layanan pembaruan data kontak, alamat, dan rekening
                            bank dengan verifikasi resmi HR.
                        </p>
                    </div>

                    <Link
                        href={route('profile.change-requests.create')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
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
                        Ajukan Perubahan Data
                    </Link>
                </div>
            }
        >
            <Head title="Pengajuan Perubahan Data Mandiri" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {/* Tabs Seleksi */}
                    {canManage && (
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
                                {myRequests && (
                                    <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                        {myRequests.total}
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
                                Verifikasi HR{' '}
                                {teamRequests && (
                                    <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                        {teamRequests.total}
                                    </span>
                                )}
                            </button>
                        </div>
                    )}

                    {/* Tab: Pengajuan Saya */}
                    {activeTab === 'my' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Riwayat Permohonan Perubahan Data Saya
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Daftar permohonan pembaruan data diri yang
                                    telah Anda kirimkan ke tim HR.
                                </p>
                            </div>

                            {myRequests && myRequests.data.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">
                                                    Kolom yang Diubah
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Alasan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tanggal Diajukan
                                                </th>
                                                <th className="px-6 py-3 text-right font-semibold">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {myRequests.data.map((req) => (
                                                <tr
                                                    key={req.uuid}
                                                    className="transition-colors hover:bg-slate-50/75"
                                                >
                                                    <td className="px-6 py-4 font-semibold text-slate-900">
                                                        {req.changed_fields ||
                                                            'Data Diri'}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-700">
                                                        {req.reason || '-'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(
                                                            req.status,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-500">
                                                        {req.created_at}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link
                                                            href={route(
                                                                'profile.change-requests.show',
                                                                req.uuid,
                                                            )}
                                                            className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
                                                        >
                                                            Rincian
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-12 text-center text-slate-500">
                                    <h4 className="text-sm font-semibold text-slate-900">
                                        Belum Ada Pengajuan Perubahan Data
                                    </h4>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Data profil Anda saat ini masih sesuai
                                        dengan catatan kepegawaian.
                                    </p>
                                    <div className="mt-4">
                                        <Link
                                            href={route(
                                                'profile.change-requests.create',
                                            )}
                                            className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                                        >
                                            Ajukan Perubahan Baru
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {myRequests && myRequests.last_page > 1 && (
                                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                                    <span>
                                        Halaman {myRequests.current_page} dari{' '}
                                        {myRequests.last_page}
                                    </span>
                                    <div className="flex gap-2">
                                        {myRequests.prev_page_url && (
                                            <Link
                                                href={myRequests.prev_page_url}
                                                className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                            >
                                                Sebelumnya
                                            </Link>
                                        )}
                                        {myRequests.next_page_url && (
                                            <Link
                                                href={myRequests.next_page_url}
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

                    {/* Tab: Verifikasi HR */}
                    {activeTab === 'team' && canManage && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-4">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Antrean Verifikasi Perubahan Data Karyawan
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Tinjau perbandingan data lama vs data baru
                                    yang diajukan oleh personil perusahaan.
                                </p>
                            </div>

                            {teamRequests && teamRequests.data.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">
                                                    Karyawan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Bidang Data yang Diajukan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Alasan
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tanggal Diajukan
                                                </th>
                                                <th className="px-6 py-3 text-right font-semibold">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {teamRequests.data.map((req) => (
                                                <tr
                                                    key={req.uuid}
                                                    className="transition-colors hover:bg-slate-50/75"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-900">
                                                            {req.employee_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {
                                                                req.employee_number
                                                            }{' '}
                                                            | {req.department}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 font-semibold text-slate-800">
                                                        {req.changed_fields ||
                                                            'Data Diri'}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-700">
                                                        {req.reason || '-'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(
                                                            req.status,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-500">
                                                        {req.created_at}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link
                                                            href={route(
                                                                'profile.change-requests.show',
                                                                req.uuid,
                                                            )}
                                                            className="inline-flex min-h-[36px] items-center rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                                                        >
                                                            {req.status ===
                                                            'pending'
                                                                ? 'Verifikasi'
                                                                : 'Detail'}
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-12 text-center text-slate-500">
                                    <p className="text-sm">
                                        Tidak ada permohonan perubahan data yang
                                        perlu diverifikasi saat ini.
                                    </p>
                                </div>
                            )}

                            {teamRequests && teamRequests.last_page > 1 && (
                                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                                    <span>
                                        Halaman {teamRequests.current_page} dari{' '}
                                        {teamRequests.last_page}
                                    </span>
                                    <div className="flex gap-2">
                                        {teamRequests.prev_page_url && (
                                            <Link
                                                href={
                                                    teamRequests.prev_page_url
                                                }
                                                className="rounded border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50"
                                            >
                                                Sebelumnya
                                            </Link>
                                        )}
                                        {teamRequests.next_page_url && (
                                            <Link
                                                href={
                                                    teamRequests.next_page_url
                                                }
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
