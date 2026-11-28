import { LetterPrintData } from '@/types/employment-letter';
import { Head } from '@inertiajs/react';

interface Props {
    letter: LetterPrintData;
}

export default function PrintLetter({ letter }: Props) {
    const handlePrint = () => {
        window.print();
    };

    const isPaklaring = letter.letter_type === 'experience_paklaring';

    return (
        <div className="min-h-screen bg-slate-100 py-6 text-slate-900 print:bg-white print:py-0">
            <Head title={`Cetak - ${letter.letter_number}`} />

            {/* Floating Action Bar (Hidden during printing) */}
            <div className="mx-auto mb-6 flex max-w-4xl items-center justify-between px-4 print:hidden">
                <button
                    type="button"
                    onClick={() => window.close()}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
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
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                    Tutup Halaman
                </button>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <svg
                            className="mr-2 h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                            />
                        </svg>
                        Cetak Dokumen Resmi (Ctrl+P)
                    </button>
                </div>
            </div>

            {/* Official Letter Document (A4 Print-Ready Area) */}
            <div className="mx-auto min-h-[297mm] max-w-4xl bg-white p-12 shadow-xl sm:p-16 print:m-0 print:min-h-0 print:max-w-none print:p-8 print:shadow-none">
                {/* Official Letterhead (Kop Surat) */}
                <header className="border-b-2 border-slate-900 pb-4">
                    <div className="flex items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-900 text-2xl font-black text-white">
                                PH
                            </div>
                            <div>
                                <h1 className="text-xl font-extrabold uppercase tracking-tight text-slate-900">
                                    {letter.company.legal_name}
                                </h1>
                                <p className="text-xs text-slate-600">
                                    {letter.company.address}
                                </p>
                                <p className="text-xs text-slate-500">
                                    Telepon: {letter.company.phone} | Website:
                                    www.peoplehub.co.id
                                </p>
                            </div>
                        </div>
                    </div>
                    {/* Double Border standard formal letterhead */}
                    <div className="mt-4 border-b border-slate-400"></div>
                </header>

                {/* Letter Title & Number */}
                <div className="my-8 text-center">
                    <h2 className="text-lg font-bold uppercase tracking-wider text-slate-900 underline underline-offset-4">
                        {isPaklaring
                            ? 'Surat Pengalaman Kerja'
                            : 'Surat Keterangan Kerja'}
                    </h2>
                    {isPaklaring && (
                        <p className="font-serif text-xs italic text-slate-500">
                            Certificate of Employment
                        </p>
                    )}
                    <p className="mt-2 font-mono text-sm font-semibold text-slate-800">
                        Nomor: {letter.letter_number}
                    </p>
                </div>

                {/* Letter Body */}
                <div className="space-y-6 text-sm leading-relaxed text-slate-800">
                    <p>
                        Yang bertanda tangan di bawah ini menerangkan dengan
                        sebenarnya bahwa:
                    </p>

                    {/* Table of Employee Details */}
                    <div className="my-4 ml-6 space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                            <span className="font-medium text-slate-600">
                                Nama Lengkap
                            </span>
                            <span className="col-span-2 font-bold text-slate-900">
                                : {letter.employee.full_name}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <span className="font-medium text-slate-600">
                                Nomor Induk Karyawan
                            </span>
                            <span className="col-span-2 text-slate-900">
                                : {letter.employee.employee_number}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <span className="font-medium text-slate-600">
                                Jabatan
                            </span>
                            <span className="col-span-2 text-slate-900">
                                : {letter.employee.position}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <span className="font-medium text-slate-600">
                                Departemen / Divisi
                            </span>
                            <span className="col-span-2 text-slate-900">
                                : {letter.employee.department}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <span className="font-medium text-slate-600">
                                Lokasi Penugasan
                            </span>
                            <span className="col-span-2 text-slate-900">
                                : {letter.employee.branch}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <span className="font-medium text-slate-600">
                                Tanggal Mulai Bekerja
                            </span>
                            <span className="col-span-2 text-slate-900">
                                : {letter.employee.join_date_formatted}
                            </span>
                        </div>
                        {isPaklaring &&
                            letter.employee.resign_date_formatted && (
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="font-medium text-slate-600">
                                        Tanggal Selesai Bekerja
                                    </span>
                                    <span className="col-span-2 text-slate-900">
                                        :{' '}
                                        {letter.employee.resign_date_formatted}
                                    </span>
                                </div>
                            )}
                    </div>

                    {/* Legal Clause Paragraph */}
                    {!isPaklaring ? (
                        <p className="text-justify indent-8">
                            Adalah benar bahwa yang bersangkutan merupakan
                            karyawan aktif di{' '}
                            <strong>{letter.company.legal_name}</strong>{' '}
                            terhitung sejak tanggal{' '}
                            <strong>
                                {letter.employee.join_date_formatted}
                            </strong>{' '}
                            sampai dengan saat ini, dengan catatan kinerja dan
                            kedisiplinan yang baik. Surat keterangan ini
                            diterbitkan atas permintaan yang bersangkutan untuk
                            keperluan <strong>{letter.purpose}</strong>.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-justify indent-8">
                                Adalah benar bahwa yang bersangkutan pernah
                                bekerja pada{' '}
                                <strong>{letter.company.legal_name}</strong>{' '}
                                terhitung sejak tanggal{' '}
                                <strong>
                                    {letter.employee.join_date_formatted}
                                </strong>{' '}
                                sampai dengan{' '}
                                <strong>
                                    {letter.employee.resign_date_formatted ||
                                        letter.issued_date_formatted}
                                </strong>{' '}
                                dengan jabatan terakhir sebagai{' '}
                                <strong>{letter.employee.position}</strong>.
                            </p>
                            <p className="text-justify indent-8">
                                Selama menjalankan tugas dan tanggung jawabnya,
                                yang bersangkutan telah menunjukkan dedikasi,
                                integritas, dan kontribusi yang tinggi kepada
                                perusahaan. Manajemen perusahaan mengucapkan
                                terima kasih yang sebesar-besarnya atas segala
                                pengabdian yang telah diberikan dan mendoakan
                                kesuksesan yang bersangkutan di masa depan.
                            </p>
                        </div>
                    )}

                    <p className="text-justify indent-8">
                        Demikian surat keterangan ini dibuat dengan
                        sebenar-benarnya untuk dapat dipergunakan sebagaimana
                        mestinya oleh pihak yang berkepentingan.
                    </p>
                </div>

                {/* Sign-off & Stamp Section */}
                <div className="mt-16 flex justify-end">
                    <div className="w-72 text-center">
                        <p className="text-xs text-slate-600">
                            Jakarta, {letter.issued_date_formatted}
                        </p>
                        <p className="mt-1 text-xs font-bold text-slate-900">
                            {letter.company.legal_name}
                        </p>

                        {/* Signature Area with Verification QR Simulation */}
                        <div className="my-6 flex items-center justify-center">
                            <div className="relative flex h-24 w-48 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50/60 p-2 text-center">
                                <div className="text-slate-400">
                                    <svg
                                        className="mx-auto h-8 w-8 text-indigo-400 opacity-60"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="1.5"
                                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                        />
                                    </svg>
                                    <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                        Digital Verified Signature
                                    </span>
                                </div>
                            </div>
                        </div>

                        <p className="text-sm font-bold text-slate-900 underline">
                            {letter.signer.name}
                        </p>
                        <p className="text-xs text-slate-600">
                            {letter.signer.position}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
