import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface EmployeeOption {
    id: number;
    name: string;
    department: string;
    position: string;
    resign_date?: string | null;
}

interface InterviewerOption {
    id: number;
    name: string;
    email: string;
}

interface ChecklistOption {
    id: number;
    title: string;
    employee_id: number;
}

interface Props {
    employees: EmployeeOption[];
    interviewers: InterviewerOption[];
    offboarding_checklists: ChecklistOption[];
}

export default function Create({
    employees,
    interviewers,
    offboarding_checklists,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        employee_id: employees.length > 0 ? String(employees[0].id) : '',
        interview_date: new Date().toISOString().split('T')[0],
        scheduled_at: '',
        interviewer_id:
            interviewers.length > 0 ? String(interviewers[0].id) : '',
        offboarding_checklist_id: '',
        destination_company: '',
        new_position: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('exit-interviews.store'));
    };

    // Filter offboarding checklist sesuai karyawan yang dipilih
    const selectedEmployeeChecklists = offboarding_checklists.filter(
        (chk) => String(chk.employee_id) === String(data.employee_id),
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Jadwalkan Wawancara Keluar
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-600">
                            Inisiasi sesi wawancara akhir kerja dan formulir
                            refleksi untuk karyawan yang mengundurkan diri.
                        </p>
                    </div>
                    <Link
                        href={route('exit-interviews.index')}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title="Jadwalkan Wawancara Keluar" />

            <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Pilih Karyawan */}
                        <div>
                            <label className="mb-1 block text-sm font-bold text-gray-900">
                                Karyawan yang Mengundurkan Diri{' '}
                                <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.employee_id}
                                onChange={(e) => {
                                    setData('employee_id', e.target.value);
                                    setData('offboarding_checklist_id', '');
                                }}
                                className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Pilih Karyawan</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name}, {emp.department} (
                                        {emp.position}){' '}
                                        {emp.resign_date
                                            ? `[Resign: ${emp.resign_date}]`
                                            : ''}
                                    </option>
                                ))}
                            </select>
                            {errors.employee_id && (
                                <p className="mt-1.5 text-xs text-red-600">
                                    {errors.employee_id}
                                </p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                Hanya satu sesi wawancara keluar aktif yang
                                diizinkan untuk setiap karyawan.
                            </p>
                        </div>

                        {/* Tanggal & Waktu Wawancara */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-bold text-gray-900">
                                    Tanggal Wawancara{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.interview_date}
                                    onChange={(e) =>
                                        setData(
                                            'interview_date',
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.interview_date && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.interview_date}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-bold text-gray-900">
                                    Waktu Tatap Muka (Opsional)
                                </label>
                                <input
                                    type="datetime-local"
                                    value={data.scheduled_at}
                                    onChange={(e) =>
                                        setData('scheduled_at', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.scheduled_at && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.scheduled_at}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Pewawancara HR */}
                        <div>
                            <label className="mb-1 block text-sm font-bold text-gray-900">
                                Pewawancara / Reviewer HR
                            </label>
                            <select
                                value={data.interviewer_id}
                                onChange={(e) =>
                                    setData('interviewer_id', e.target.value)
                                }
                                className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Pilih Staf HR</option>
                                {interviewers.map((usr) => (
                                    <option key={usr.id} value={usr.id}>
                                        {usr.name} ({usr.email})
                                    </option>
                                ))}
                            </select>
                            {errors.interviewer_id && (
                                <p className="mt-1.5 text-xs text-red-600">
                                    {errors.interviewer_id}
                                </p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                Staf HR yang akan memandu sesi wawancara dan
                                merekam catatan kualitatif.
                            </p>
                        </div>

                        {/* Integrasi Checklist Offboarding */}
                        <div>
                            <label className="mb-1 block text-sm font-bold text-gray-900">
                                Tautkan Berkas Checklist Offboarding (Opsional)
                            </label>
                            <select
                                value={data.offboarding_checklist_id}
                                onChange={(e) =>
                                    setData(
                                        'offboarding_checklist_id',
                                        e.target.value,
                                    )
                                }
                                className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">
                                    Tidak ditautkan / Belum ada
                                </option>
                                {selectedEmployeeChecklists.map((chk) => (
                                    <option key={chk.id} value={chk.id}>
                                        {chk.title}
                                    </option>
                                ))}
                            </select>
                            {errors.offboarding_checklist_id && (
                                <p className="mt-1.5 text-xs text-red-600">
                                    {errors.offboarding_checklist_id}
                                </p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                Menghubungkan sesi exit interview langsung
                                dengan proses serah terima tugas & checklist
                                keluar karyawan.
                            </p>
                        </div>

                        {/* Rencana Karir Baru (Opsional) */}
                        <div className="border-t border-gray-200 pt-5">
                            <h4 className="mb-3 text-sm font-bold text-gray-900">
                                Informasi Tambahan (Jika Telah Diketahui)
                            </h4>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-gray-700">
                                        Perusahaan Tujuan Baru
                                    </label>
                                    <input
                                        type="text"
                                        value={data.destination_company}
                                        onChange={(e) =>
                                            setData(
                                                'destination_company',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: PT Teknologi Bangsa"
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-gray-700">
                                        Posisi Baru
                                    </label>
                                    <input
                                        type="text"
                                        value={data.new_position}
                                        onChange={(e) =>
                                            setData(
                                                'new_position',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Senior Software Engineer"
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tombol Simpan */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
                            <Link
                                href={route('exit-interviews.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Jadwalkan Wawancara'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
