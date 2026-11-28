import { BusinessTripItem } from '@/types/travel';
import { Head, Link } from '@inertiajs/react';

interface BusinessTripPrintProps {
    trip: BusinessTripItem;
}

export default function BusinessTripPrint({ trip }: BusinessTripPrintProps) {
    const handlePrint = () => {
        window.print();
    };

    const formatCurrency = (val: number | null) => {
        if (val === null || val === undefined) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    return (
        <div className="min-h-screen bg-slate-100 py-8 text-black dark:bg-slate-900 print:m-0 print:bg-white print:p-0">
            <Head title={`Cetak SPPD - ${trip.sppd_number || trip.title}`} />

            {/* Print Header Controls: Hidden on Print */}
            <div className="mx-auto mb-6 flex max-w-4xl items-center justify-between px-4 print:hidden">
                <Link
                    href={route('business-trips.show', trip.uuid)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    &larr; Kembali ke Rincian
                </Link>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handlePrint}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <svg
                            className="mr-2 h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H7a2 2 0 00-2 2v4h10z"
                            />
                        </svg>
                        Cetak / Simpan PDF
                    </button>
                </div>
            </div>

            {/* Paper Document Container */}
            <div className="mx-auto max-w-4xl rounded-xl bg-white p-10 shadow-lg sm:p-14 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
                {/* Kop Surat Perusahaan */}
                <div className="border-b-4 border-black pb-4 text-center">
                    <h1 className="font-serif text-2xl font-black uppercase tracking-wider text-black">
                        {trip.company_name || 'PEOPLEHUB CORPORATION'}
                    </h1>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-gray-800">
                        Pusat Operasional Bisnis & Manajemen Sumber Daya Manusia
                    </p>
                    <p className="mt-1 text-xs text-gray-700">
                        Kawasan Niaga Terpadu Sudirman Lot 28, Jakarta Selatan
                        12190 &bull; Telp: (021) 555-0199 &bull; Email:
                        hrd@peoplehub.id
                    </p>
                </div>
                <div className="mb-6 mt-1 border-t border-black"></div>

                {/* Judul & Nomor SPPD */}
                <div className="mb-8 text-center">
                    <h2 className="font-serif text-lg font-bold uppercase tracking-wide underline">
                        SURAT PERINTAH PERJALANAN DINAS (SPPD)
                    </h2>
                    <p className="mt-1 font-mono text-sm font-semibold">
                        Nomor: {trip.sppd_number || 'DRAFT / BELUM DITERBITKAN'}
                    </p>
                </div>

                {/* Tabel 10 Poin Resmi SPPD Standar Indonesia */}
                <div className="mb-8 border border-black text-sm">
                    <table className="w-full border-collapse">
                        <tbody>
                            <tr className="border-b border-black">
                                <td className="w-12 border-r border-black px-3 py-2 text-center align-top font-bold">
                                    1.
                                </td>
                                <td className="w-64 border-r border-black px-3 py-2 align-top font-semibold">
                                    Pejabat Berwenang yang Memberi Perintah
                                </td>
                                <td className="px-3 py-2 align-top font-medium">
                                    Direktur Operasional / HR & Finance
                                    Management
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    2.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    Nama Pegawai yang Diperintahkan
                                </td>
                                <td className="px-3 py-2 align-top text-base font-bold">
                                    {trip.employee_name}
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    3.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    a. Nomor Induk Karyawan (NIK)
                                    <br />
                                    b. Jabatan / Unit Kerja
                                    <br />
                                    c. Tingkat Biaya Perjalanan Dinas
                                </td>
                                <td className="px-3 py-2 align-top">
                                    a. {trip.employee_number}
                                    <br />
                                    b. {trip.position} / {trip.department}
                                    <br />
                                    c. Standar Korporat Tingkat II
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    4.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    Maksud & Agenda Perjalanan Dinas
                                </td>
                                <td className="px-3 py-2 align-top">
                                    <span className="mb-1 block font-bold">
                                        {trip.title}
                                    </span>
                                    <p className="text-xs leading-relaxed">
                                        {trip.purpose}
                                    </p>
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    5.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    Alat Angkutan / Moda Transportasi
                                </td>
                                <td className="px-3 py-2 align-top font-medium">
                                    {trip.transport_label}
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    6.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    a. Tempat Berangkat
                                    <br />
                                    b. Tempat Tujuan
                                </td>
                                <td className="px-3 py-2 align-top">
                                    a. {trip.origin}
                                    <br />
                                    b. {trip.destination}
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    7.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    a. Lamanya Perjalanan Dinas
                                    <br />
                                    b. Tanggal Berangkat
                                    <br />
                                    c. Tanggal Harus Kembali
                                </td>
                                <td className="px-3 py-2 align-top">
                                    a. {trip.total_days} ({trip.total_days}{' '}
                                    hari)
                                    <br />
                                    b. {trip.formatted_departure_date}
                                    <br />
                                    c. {trip.formatted_return_date}
                                </td>
                            </tr>
                            <tr className="border-b border-black">
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    8.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    Pembebanan Anggaran
                                </td>
                                <td className="px-3 py-2 align-top">
                                    a. Entitas Perusahaan: {trip.company_name}
                                    <br />
                                    b. Uang Muka yang Disetujui:{' '}
                                    {formatCurrency(
                                        trip.cash_advance_requested,
                                    )}
                                    <br />
                                    c. Uang Saku Harian (Per Diem):{' '}
                                    {formatCurrency(trip.per_diem_daily_rate)} /
                                    hari
                                </td>
                            </tr>
                            <tr>
                                <td className="border-r border-black px-3 py-2 text-center align-top font-bold">
                                    9.
                                </td>
                                <td className="border-r border-black px-3 py-2 align-top font-semibold">
                                    Keterangan Lain-lain
                                </td>
                                <td className="px-3 py-2 align-top text-xs">
                                    Setelah tiba di tempat yang dituju, agar
                                    segera melapor kepada pejabat yang berwenang
                                    dan menyampaikan laporan pertanggungjawaban
                                    selambat-lambatnya 7 hari kerja setelah
                                    kembali.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Kolom Tanda Tangan */}
                <div className="mb-8 grid grid-cols-2 gap-8 pt-4 text-sm">
                    <div className="text-center">
                        <p className="text-xs font-medium uppercase text-gray-700">
                            Mengetahui / Menyetujui,
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                            Atasan Langsung (Manager)
                        </p>
                        <div className="flex h-24 items-end justify-center">
                            <span className="block w-48 border-b border-black">
                                {trip.manager_approved_by_name ||
                                    '...........................................'}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-600">
                            {trip.manager_approved_at
                                ? `Tgl: ${trip.manager_approved_at}`
                                : 'Tgl: ........................'}
                        </p>
                    </div>

                    <div className="text-center">
                        <p className="text-xs font-medium uppercase text-gray-700">
                            Dikeluarkan di: Jakarta
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                            Divisi HR & Finance
                        </p>
                        <div className="flex h-24 items-end justify-center">
                            <span className="block w-48 border-b border-black font-semibold">
                                {trip.finance_approved_by_name ||
                                    'HR & Finance Director'}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-600">
                            {trip.finance_approved_at
                                ? `Tgl: ${trip.finance_approved_at}`
                                : `Tgl: ${trip.created_at}`}
                        </p>
                    </div>
                </div>

                {/* Bagian Lembar Visum & Kedatangan (Halaman 2 / Lembar Belakang SPPD) */}
                <div className="mt-12 border-t-2 border-dashed border-gray-400 pt-8 text-sm">
                    <h3 className="mb-4 text-center font-bold uppercase tracking-wide">
                        LEMBAR VISUM KEDATANGAN & KEPULANGAN
                    </h3>
                    <div className="border border-black">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b border-black bg-gray-50">
                                    <th className="w-1/2 border-r border-black px-3 py-2 text-left font-semibold">
                                        I. Tiba di Lokasi Tujuan (
                                        {trip.destination})
                                    </th>
                                    <th className="w-1/2 px-3 py-2 text-left font-semibold">
                                        II. Berangkat Kembali ke Asal (
                                        {trip.origin})
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="h-36 border-r border-black px-3 py-4 align-top">
                                        <p className="text-xs text-gray-600">
                                            Pada Tanggal:
                                            .......................................
                                        </p>
                                        <p className="mt-2 text-xs text-gray-600">
                                            Kepala Kantor / Pejabat yang dituju:
                                        </p>
                                        <div className="flex h-16 items-end">
                                            <span className="block w-40 border-b border-black text-xs text-gray-400">
                                                (Tanda Tangan & Cap / Stempel)
                                            </span>
                                        </div>
                                    </td>
                                    <td className="h-36 px-3 py-4 align-top">
                                        <p className="text-xs text-gray-600">
                                            Pada Tanggal:
                                            .......................................
                                        </p>
                                        <p className="mt-2 text-xs text-gray-600">
                                            Kepala Kantor / Pejabat yang dituju:
                                        </p>
                                        <div className="flex h-16 items-end">
                                            <span className="block w-40 border-b border-black text-xs text-gray-400">
                                                (Tanda Tangan & Cap / Stempel)
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
