import { DisciplinaryDetail } from '@/types/discipline';
import { Head } from '@inertiajs/react';

interface DisciplinePrintProps {
    warning: DisciplinaryDetail;
}

export default function DisciplinePrint({ warning }: DisciplinePrintProps) {
    return (
        <div className="min-h-screen bg-neutral-100 p-4 sm:p-8 print:bg-white print:p-0">
            <Head title={`Cetak ${warning.warning_letter_number}`} />

            {/* Print Trigger Button (Hidden in Print Mode) */}
            <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between rounded-lg bg-white p-4 shadow-sm print:hidden">
                <span className="text-sm font-semibold text-neutral-700">
                    Pratinjau Cetak Surat Peringatan Resmi (Standar PP 35/2021)
                </span>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                    >
                        Cetak / Unduh PDF
                    </button>
                    <button
                        type="button"
                        onClick={() => window.close()}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                    >
                        Tutup
                    </button>
                </div>
            </div>

            {/* Formal Letter Paper Document */}
            <div className="mx-auto max-w-3xl border border-neutral-300 bg-white p-8 shadow-sm sm:p-12 print:border-none print:p-0 print:shadow-none">
                {/* Kop Surat Perusahaan */}
                <div className="border-b-2 border-neutral-900 pb-4 text-center">
                    <h1 className="text-xl font-black uppercase tracking-wider text-neutral-900">
                        {warning.company.legal_name}
                    </h1>
                    <p className="mt-1 text-xs text-neutral-600">
                        {warning.company.address}
                    </p>
                </div>

                {/* Judul Surat Resmi */}
                <div className="my-8 text-center">
                    <h2 className="text-base font-extrabold uppercase tracking-wider text-neutral-900 underline">
                        {warning.warning_level_label}
                    </h2>
                    <p className="mt-1 font-mono text-xs font-semibold text-neutral-700">
                        Nomor: {warning.warning_letter_number}
                    </p>
                </div>

                {/* Pembuka Surat */}
                <div className="space-y-4 text-xs leading-relaxed text-neutral-800">
                    <p>
                        Surat Peringatan ini diterbitkan oleh Manajemen
                        Perusahaan berdasarkan ketentuan Peraturan Perusahaan
                        (PP) / Perjanjian Kerja Bersama (PKB) serta Pasal 161 UU
                        Ketenagakerjaan jo. PP No. 35/2021, ditujukan kepada:
                    </p>

                    {/* Tabel Identitas Karyawan */}
                    <div className="my-4 rounded border border-neutral-300 p-4">
                        <table className="w-full text-xs">
                            <tbody>
                                <tr>
                                    <td className="w-36 py-1 font-semibold text-neutral-600">
                                        Nama Lengkap
                                    </td>
                                    <td className="py-1">:</td>
                                    <td className="py-1 font-bold text-neutral-900">
                                        {warning.employee.full_name}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="py-1 font-semibold text-neutral-600">
                                        Nomor Induk Pegawai
                                    </td>
                                    <td className="py-1">:</td>
                                    <td className="py-1 font-mono">
                                        {warning.employee.employee_number}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="py-1 font-semibold text-neutral-600">
                                        Divisi / Departemen
                                    </td>
                                    <td className="py-1">:</td>
                                    <td className="py-1">
                                        {warning.employee.department}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="py-1 font-semibold text-neutral-600">
                                        Jabatan
                                    </td>
                                    <td className="py-1">:</td>
                                    <td className="py-1">
                                        {warning.employee.position}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <p>
                        Sehubungan dengan tindakan pelanggaran tata tertib dan
                        disiplin kerja yang terjadi pada tanggal{' '}
                        <strong>{warning.incident_date}</strong> dengan perihal:
                    </p>

                    <div className="rounded bg-neutral-50 p-3 font-semibold text-neutral-900">
                        {warning.subject}
                    </div>

                    {/* Kronologis Pelanggaran */}
                    <div>
                        <span className="font-bold">Uraian Kejadian:</span>
                        <p className="mt-1 whitespace-pre-line text-neutral-700">
                            {warning.description}
                        </p>
                    </div>

                    {/* Rencana Perbaikan */}
                    {warning.improvement_plan && (
                        <div>
                            <span className="font-bold">
                                Rencana Perbaikan yang Wajib Dipenuhi:
                            </span>
                            <p className="mt-1 whitespace-pre-line text-neutral-700">
                                {warning.improvement_plan}
                            </p>
                        </div>
                    )}

                    {/* Ketentuan Masa Berlaku */}
                    <p className="text-justify">
                        Surat Peringatan ini berlaku selama{' '}
                        <strong>6 (enam) bulan</strong> terhitung sejak tanggal
                        diterbitkan (<strong>{warning.issued_date}</strong>)
                        sampai dengan tanggal{' '}
                        <strong>{warning.valid_until}</strong>. Apabila dalam
                        kurun waktu berlakunya surat peringatan ini yang
                        bersangkutan kembali melakukan pelanggaran disiplin
                        kerja, maka Perusahaan berhak memberikan sanksi yang
                        lebih berat hingga pemutusan hubungan kerja (PHK) sesuai
                        ketentuan perundang-undangan yang berlaku.
                    </p>
                </div>

                {/* Kolom Tanda Tangan */}
                <div className="mt-16 grid grid-cols-2 text-center text-xs text-neutral-900">
                    <div>
                        <p className="text-neutral-500">
                            Jakarta, {warning.issued_date}
                        </p>
                        <p className="mt-1 font-semibold">Diterbitkan Oleh,</p>
                        <div className="my-14 font-serif italic text-neutral-400">
                            (Meterai / Tanda Tangan)
                        </div>
                        <p className="font-bold uppercase underline">
                            {warning.issuer.name}
                        </p>
                        <p className="text-[11px] text-neutral-600">
                            Departemen Human Resources
                        </p>
                    </div>

                    <div>
                        <p className="text-neutral-500">&nbsp;</p>
                        <p className="mt-1 font-semibold">
                            Tanda Terima Karyawan,
                        </p>
                        <div className="my-14 font-serif italic text-neutral-400">
                            {warning.is_acknowledged ? (
                                <span className="font-sans text-xs font-bold text-emerald-700">
                                    [Telah Dikonfirmasi Digital:{' '}
                                    {warning.acknowledged_at}]
                                </span>
                            ) : (
                                '(Tanda Tangan Karyawan)'
                            )}
                        </div>
                        <p className="font-bold uppercase underline">
                            {warning.employee.full_name}
                        </p>
                        <p className="text-[11px] text-neutral-600">
                            Karyawan yang Bersangkutan
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
