import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BulkOvertimeDetail } from '@/types/bulkOvertime';
import { Head, Link, router } from '@inertiajs/react';

interface Props {
    order: BulkOvertimeDetail;
}

export default function Show({ order }: Props) {
    const handleCancel = () => {
        if (
            confirm(
                `Apakah Anda yakin ingin membatalkan Surat Perintah Lembur ${order.order_number}? Seluruh lembur karyawan terkait akan dibatalkan.`,
            )
        ) {
            router.post(route('overtime.bulk.cancel', order.uuid));
        }
    };

    const renderStatusBadge = (label: string, color: string) => {
        const colorClasses: Record<string, string> = {
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            green: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            amber: 'bg-amber-100 text-amber-800 border-amber-200',
            rose: 'bg-rose-100 text-rose-800 border-rose-200',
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

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded bg-indigo-100 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-700">
                                {order.order_number}
                            </span>
                            {renderStatusBadge(
                                order.status_label,
                                order.status_color,
                            )}
                        </div>
                        <h2 className="mt-1 text-2xl font-bold text-gray-900">
                            {order.title}
                        </h2>
                        <p className="text-sm text-gray-600">
                            {order.department_name}{' '}
                            {order.project_name
                                ? `• Proyek: ${order.project_name}`
                                : ''}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('overtime.bulk.index')}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            Daftar SPL
                        </Link>
                        <Link
                            href={route('overtime.bulk.print', order.uuid)}
                            target="_blank"
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            <svg
                                className="mr-1.5 h-4 w-4 text-gray-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                />
                            </svg>
                            Cetak SPL (PDF/A4)
                        </Link>
                        {order.status !== 'cancelled' && (
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="inline-flex min-h-[44px] items-center rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                            >
                                Batalkan SPL
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`SPL - ${order.order_number}`} />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Ringkasan Metrik */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Karyawan Ditugaskan
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-gray-900">
                            {order.total_employees} Orang
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-indigo-600">
                            Durasi per Orang
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                            {order.duration_hours} Jam
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            {order.start_time} - {order.end_time}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
                            Total Jam Kolektif
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                            {order.total_hours} Jam
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-purple-600">
                            Estimasi Total Biaya
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-purple-700">
                            {formatCurrency(order.total_estimated_cost)}
                        </p>
                    </div>
                </div>

                {/* Dua Kolom: Info Detail & Tabel Karyawan */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Info Rincian SPL */}
                    <div className="space-y-4">
                        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 text-xs shadow-sm">
                            <h3 className="border-b pb-2 text-sm font-bold text-gray-900">
                                Detail Surat Perintah Lembur
                            </h3>
                            <div>
                                <span className="block text-gray-500">
                                    Tanggal Pelaksanaan:
                                </span>
                                <span className="font-semibold text-gray-900">
                                    {order.date}
                                </span>
                                {order.is_holiday && (
                                    <span className="py-0.2 ml-1 inline-block rounded border border-rose-200 bg-rose-50 px-1.5 text-[10px] font-bold text-rose-700">
                                        Hari Libur / Weekend
                                    </span>
                                )}
                            </div>
                            <div>
                                <span className="block text-gray-500">
                                    Bentuk Kompensasi:
                                </span>
                                <span className="font-semibold text-gray-800">
                                    {order.compensation_type_label}
                                </span>
                            </div>
                            <div>
                                <span className="block text-gray-500">
                                    Diterbitkan Oleh:
                                </span>
                                <span className="font-semibold text-gray-900">
                                    {order.creator_name || 'Manajemen'}
                                </span>
                                {order.created_at && (
                                    <span className="block text-[11px] text-gray-400">
                                        Pada: {order.created_at}
                                    </span>
                                )}
                            </div>
                            {order.project_name && (
                                <div>
                                    <span className="block text-gray-500">
                                        Proyek Lembur:
                                    </span>
                                    <span className="font-semibold text-indigo-700">
                                        [{order.project_code}]{' '}
                                        {order.project_name}
                                    </span>
                                </div>
                            )}
                            <div>
                                <span className="block text-gray-500">
                                    Alasan & Target Tugas:
                                </span>
                                <p className="mt-1 whitespace-pre-line rounded-lg border border-gray-100 bg-gray-50 p-2.5 text-gray-800">
                                    {order.reason}
                                </p>
                            </div>
                            {order.notes && (
                                <div>
                                    <span className="block text-gray-500">
                                        Catatan Tambahan:
                                    </span>
                                    <p className="mt-0.5 italic text-gray-700">
                                        {order.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tabel Daftar Karyawan yang Ditugaskan */}
                    <div className="lg:col-span-2">
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-bold text-gray-900">
                                    Daftar Karyawan yang Ditugaskan (
                                    {order.employees.length} Orang)
                                </h3>
                                <span className="text-xs text-gray-500">
                                    Status: Otomatis Disetujui (Approved)
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                        <tr>
                                            <th className="px-6 py-3.5">
                                                Karyawan
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Departemen & Posisi
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Jam Multiplier
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Estimasi Upah
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {order.employees.map((emp) => (
                                            <tr
                                                key={emp.id}
                                                className="transition-colors hover:bg-gray-50/75"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="font-bold text-gray-900">
                                                        {emp.name}
                                                    </div>
                                                    <div className="font-mono text-xs text-gray-500">
                                                        {emp.employee_number}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="text-gray-900">
                                                        {emp.department}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {emp.position}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-bold text-indigo-700">
                                                    {emp.multiplier_hours} Jam
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                                                    {formatCurrency(
                                                        emp.calculated_amount,
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                                                        Disetujui
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
