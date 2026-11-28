import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ChecklistTypeValue } from '@/types/checklist';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface EmployeeOption {
    id: number;
    name: string;
}

interface TypeOption {
    value: ChecklistTypeValue;
    label: string;
}

interface Props {
    employees: EmployeeOption[];
    availableTypes: TypeOption[];
}

export default function ChecklistCreate({ employees, availableTypes }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        employee_id: number | string;
        type: ChecklistTypeValue;
        target_completion_date: string;
        notes: string;
    }>({
        employee_id: employees[0]?.id ?? '',
        type: 'onboarding',
        target_completion_date: '',
        notes: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('checklists.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('checklists.index')}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                        title="Kembali ke Daftar Checklist"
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
                            Inisiasi Checklist Karyawan
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Pilih karyawan dan jenis proses untuk menghasilkan
                            daftar tugas terstandarisasi.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Inisiasi Checklist Karyawan" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        {/* Pilih Karyawan */}
                        <div>
                            <label
                                htmlFor="employee_id"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Pilih Karyawan{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <select
                                id="employee_id"
                                value={data.employee_id}
                                onChange={(e) =>
                                    setData('employee_id', e.target.value)
                                }
                                className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            >
                                <option value="" disabled>
                                    Pilih Karyawan...
                                </option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name}
                                    </option>
                                ))}
                            </select>
                            {errors.employee_id && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.employee_id}
                                </p>
                            )}
                        </div>

                        {/* Pilihan Jenis Checklist */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-900">
                                Jenis Alur Checklist{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {availableTypes.map((type) => {
                                    const isSelected = data.type === type.value;
                                    return (
                                        <div
                                            key={type.value}
                                            onClick={() =>
                                                setData('type', type.value)
                                            }
                                            className={`cursor-pointer rounded-xl border p-4 transition-all ${
                                                isSelected
                                                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500'
                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h4 className="text-sm font-semibold text-slate-900">
                                                        {type.label}
                                                    </h4>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {type.value ===
                                                        'onboarding'
                                                            ? 'Persiapan akun IT, serah terima laptop, penandatanganan kontrak, dan BPJS.'
                                                            : 'Handover pekerjaan, pengembalian aset, penonaktifan akun, dan exit interview.'}
                                                    </p>
                                                </div>
                                                <input
                                                    type="radio"
                                                    name="type"
                                                    value={type.value}
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        setData(
                                                            'type',
                                                            type.value,
                                                        )
                                                    }
                                                    className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            {errors.type && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.type}
                                </p>
                            )}
                        </div>

                        {/* Target Selesai */}
                        <div>
                            <label
                                htmlFor="target_completion_date"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Target Tanggal Penyelesaian (Opsional)
                            </label>
                            <input
                                id="target_completion_date"
                                type="date"
                                value={data.target_completion_date}
                                onChange={(e) =>
                                    setData(
                                        'target_completion_date',
                                        e.target.value,
                                    )
                                }
                                className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Batas waktu yang diharapkan untuk menyelesaikan
                                seluruh butir checklist ini.
                            </p>
                            {errors.target_completion_date && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.target_completion_date}
                                </p>
                            )}
                        </div>

                        {/* Catatan Tambahan */}
                        <div>
                            <label
                                htmlFor="notes"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Catatan Khusus
                            </label>
                            <textarea
                                id="notes"
                                rows={3}
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                placeholder="Tuliskan instruksi atau catatan khusus bagi tim terkait..."
                                className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            {errors.notes && (
                                <p className="mt-1.5 text-xs text-rose-600">
                                    {errors.notes}
                                </p>
                            )}
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                            <Link
                                href={route('checklists.index')}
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
                                    ? 'Menginisiasi...'
                                    : 'Inisiasi Alur Checklist'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
