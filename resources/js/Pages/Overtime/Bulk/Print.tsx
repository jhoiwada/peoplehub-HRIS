import { Head } from '@inertiajs/react';

interface PrintEmployee {
    no: number;
    name: string;
    employee_number: string;
    department: string;
    position: string;
    multiplier_hours: number;
}

interface PrintOrder {
    order_number: string;
    title: string;
    reason: string;
    date: string;
    start_time: string;
    end_time: string;
    duration_hours: number;
    is_holiday: boolean;
    department_name: string;
    project_name?: string | null;
    creator_name?: string | null;
    compensation_type_label: string;
    total_employees: number;
    total_hours: number;
    total_estimated_cost: number;
    created_at: string;
    employees: PrintEmployee[];
}

interface Props {
    order: PrintOrder;
}

export default function Print({ order }: Props) {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-gray-100 py-8 font-sans text-gray-900 print:bg-white print:py-0">
            <Head title={`Cetak SPL - ${order.order_number}`} />

            {/* Tombol Aksi di Layar Browser */}
            <div className="mx-auto mb-6 flex max-w-4xl items-center justify-between px-4 print:hidden">
                <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow transition-colors hover:bg-indigo-700"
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
                            d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                        />
                    </svg>
                    Cetak Dokumen (Print / PDF)
                </button>
            </div>

            {/* Lembar Dokumen Formal Standar A4 */}
            <div className="mx-auto max-w-4xl rounded-xl border border-gray-200 bg-white p-10 shadow-lg sm:p-12 print:max-w-none print:border-none print:p-0 print:shadow-none">
                {/* Kop Surat Perusahaan */}
                <div className="mb-6 border-b-2 border-gray-900 pb-4 text-center">
                    <h1 className="text-xl font-extrabold uppercase tracking-wider text-gray-900">
                        PT PEOPLEHUB SOLUSI NUSANTARA
                    </h1>
                    <p className="mt-1 text-xs text-gray-600">
                        Gedung Cyber 2 Tower Lantai 18, Jl. HR Rasuna Said Blok
                        X-5 No. 13, Jakarta Selatan 12950
                    </p>
                    <p className="text-[11px] text-gray-500">
                        Telepon: (021) 5290-8800 • Email: hrd@peoplehub.co.id •
                        Website: www.peoplehub.co.id
                    </p>
                </div>

                {/* Judul & Nomor Surat */}
                <div className="mb-6 text-center">
                    <h2 className="text-base font-extrabold uppercase tracking-wide underline">
                        SURAT PERINTAH KERJA LEMBUR (SPL) KOLEKTIF
                    </h2>
                    <p className="mt-1 font-mono text-xs font-semibold text-gray-700">
                        Nomor: {order.order_number}
                    </p>
                    <p className="mt-0.5 text-[11px] italic text-gray-500">
                        Berdasarkan PP No. 35 Tahun 2021 & Kepmenakertrans No.
                        KEP.102/MEN/VI/2004
                    </p>
                </div>

                {/* Rincian Penugasan */}
                <div className="mb-6 space-y-2 text-xs leading-relaxed">
                    <p>
                        Pimpinan perusahaan dengan ini menugaskan karyawan yang
                        tercantum di bawah ini untuk melaksanakan pekerjaan
                        lembur dengan rincian operasional sebagai berikut:
                    </p>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3.5 print:border-gray-400 print:bg-white">
                        <div>
                            <span className="block font-semibold text-gray-600">
                                Judul Pekerjaan:
                            </span>
                            <span className="font-bold text-gray-900">
                                {order.title}
                            </span>
                        </div>
                        <div>
                            <span className="block font-semibold text-gray-600">
                                Departemen:
                            </span>
                            <span className="font-bold text-gray-900">
                                {order.department_name}
                            </span>
                        </div>
                        <div>
                            <span className="block font-semibold text-gray-600">
                                Hari / Tanggal Pelaksanaan:
                            </span>
                            <span className="font-bold text-gray-900">
                                {order.date}{' '}
                                {order.is_holiday
                                    ? '(Hari Libur Resmi / Weekend)'
                                    : '(Hari Kerja Biasa)'}
                            </span>
                        </div>
                        <div>
                            <span className="block font-semibold text-gray-600">
                                Waktu Pelaksanaan:
                            </span>
                            <span className="font-bold text-gray-900">
                                {order.start_time} s.d. {order.end_time} WIB (
                                {order.duration_hours} Jam)
                            </span>
                        </div>
                        <div>
                            <span className="block font-semibold text-gray-600">
                                Proyek Lembur:
                            </span>
                            <span className="font-bold text-gray-900">
                                {order.project_name || '-'}
                            </span>
                        </div>
                        <div>
                            <span className="block font-semibold text-gray-600">
                                Bentuk Kompensasi:
                            </span>
                            <span className="font-bold text-gray-900">
                                {order.compensation_type_label}
                            </span>
                        </div>
                        <div className="col-span-2 border-t border-gray-200 pt-1">
                            <span className="block font-semibold text-gray-600">
                                Alasan & Target Penyelesaian:
                            </span>
                            <span className="whitespace-pre-line text-gray-900">
                                {order.reason}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tabel Daftar Karyawan yang Ditugaskan */}
                <div className="mb-8">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-800">
                        Daftar Karyawan yang Ditugaskan ({order.total_employees}{' '}
                        Orang):
                    </h3>

                    <table className="w-full border-collapse border border-gray-400 text-xs">
                        <thead>
                            <tr className="bg-gray-100 font-bold text-gray-800 print:bg-gray-200">
                                <th className="w-10 border border-gray-400 px-2 py-2 text-center">
                                    No
                                </th>
                                <th className="border border-gray-400 px-3 py-2 text-left">
                                    NIP
                                </th>
                                <th className="border border-gray-400 px-3 py-2 text-left">
                                    Nama Karyawan
                                </th>
                                <th className="border border-gray-400 px-3 py-2 text-left">
                                    Departemen
                                </th>
                                <th className="border border-gray-400 px-3 py-2 text-left">
                                    Jabatan
                                </th>
                                <th className="w-24 border border-gray-400 px-3 py-2 text-center">
                                    Tanda Tangan / Kehadiran
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.employees.map((emp) => (
                                <tr key={emp.no}>
                                    <td className="border border-gray-400 px-2 py-2 text-center">
                                        {emp.no}
                                    </td>
                                    <td className="border border-gray-400 px-3 py-2 font-mono">
                                        {emp.employee_number}
                                    </td>
                                    <td className="border border-gray-400 px-3 py-2 font-semibold">
                                        {emp.name}
                                    </td>
                                    <td className="border border-gray-400 px-3 py-2">
                                        {emp.department}
                                    </td>
                                    <td className="border border-gray-400 px-3 py-2">
                                        {emp.position}
                                    </td>
                                    <td className="border border-gray-400 px-3 py-2 text-center text-gray-400">
                                        <div className="h-6"></div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Kolom Tanda Tangan Otorisasi */}
                <div className="mt-12 grid grid-cols-2 gap-8 pt-6 text-center text-xs">
                    <div>
                        <p className="font-semibold text-gray-600">
                            Diberikan Oleh (Pemberi Tugas),
                        </p>
                        <p className="mt-0.5 font-bold text-gray-800">
                            Manager / Kepala Departemen
                        </p>
                        <div className="flex h-20 items-end justify-center">
                            <p className="font-bold text-gray-900 underline">
                                (
                                {order.creator_name ||
                                    '....................................'}
                                )
                            </p>
                        </div>
                    </div>

                    <div>
                        <p className="font-semibold text-gray-600">
                            Mengetahui & Menyetujui,
                        </p>
                        <p className="mt-0.5 font-bold text-gray-800">
                            HRD & Personalia
                        </p>
                        <div className="flex h-20 items-end justify-center">
                            <p className="font-bold text-gray-900 underline">
                                ( Dewi Lestari, S.Psi. )
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Keterangan Cetak */}
                <div className="mt-8 flex justify-between border-t border-gray-200 pt-3 text-[10px] text-gray-400">
                    <span>Dokumen resmi sistem HRIS PeopleHub</span>
                    <span>Dicetak pada: {order.created_at}</span>
                </div>
            </div>
        </div>
    );
}
