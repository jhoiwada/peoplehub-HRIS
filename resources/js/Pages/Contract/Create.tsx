import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface EmployeeOption {
    id: number;
    label: string;
    current_status: string;
}

interface Option {
    value: string;
    label: string;
}

interface ContractCreateProps {
    employees: EmployeeOption[];
    contractTypes: Option[];
}

export default function ContractCreate({
    employees,
    contractTypes,
}: ContractCreateProps) {
    const today = new Date().toISOString().split('T')[0];
    const oneYearLater = new Date(
        new Date().setFullYear(new Date().getFullYear() + 1),
    )
        .toISOString()
        .split('T')[0];

    const { data, setData, post, processing, errors } = useForm({
        employee_id: employees[0]?.id ? String(employees[0].id) : '',
        contract_type: 'contract',
        sequence_number: '1',
        start_date: today,
        end_date: oneYearLater,
        base_salary: '7000000',
        contract_number: '',
        notes: '',
    });

    const isPermanent = data.contract_type === 'permanent';

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('contracts.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pendaftaran Kontrak Kerja Karyawan
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pencatatan ikatan kerja PKWT, masa percobaan, atau
                            perjanjian kerja tetap.
                        </p>
                    </div>
                    <Link
                        href={route('contracts.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Daftarkan Kontrak Baru" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800"
                    >
                        <div className="space-y-6">
                            <div>
                                <InputLabel
                                    htmlFor="employee_id"
                                    value="Karyawan yang Dikontrak"
                                />
                                <select
                                    id="employee_id"
                                    value={data.employee_id}
                                    onChange={(e) =>
                                        setData('employee_id', e.target.value)
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                >
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.employee_id && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.employee_id}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="contract_type"
                                        value="Bentuk Perjanjian Kerja"
                                    />
                                    <select
                                        id="contract_type"
                                        value={data.contract_type}
                                        onChange={(e) =>
                                            setData(
                                                'contract_type',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {contractTypes.map((t) => (
                                            <option
                                                key={t.value}
                                                value={t.value}
                                            >
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.contract_type && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.contract_type}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="sequence_number"
                                        value="Urutan Kontrak Ke-"
                                    />
                                    <TextInput
                                        id="sequence_number"
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={data.sequence_number}
                                        onChange={(e) =>
                                            setData(
                                                'sequence_number',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.sequence_number && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.sequence_number}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="start_date"
                                        value="Tanggal Mulai Berlaku"
                                    />
                                    <TextInput
                                        id="start_date"
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                'start_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.start_date && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="end_date"
                                        value="Tanggal Berakhir Kontrak"
                                    />
                                    <TextInput
                                        id="end_date"
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) =>
                                            setData('end_date', e.target.value)
                                        }
                                        disabled={isPermanent}
                                        className="mt-1 block w-full disabled:bg-gray-100 dark:disabled:bg-gray-800"
                                        required={!isPermanent}
                                    />
                                    {isPermanent && (
                                        <p className="mt-1 text-[11px] text-gray-500">
                                            Karyawan Tetap (PKWTT) tidak
                                            memiliki batasan tanggal berakhir.
                                        </p>
                                    )}
                                    {errors.end_date && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="base_salary"
                                        value="Gaji Pokok / Upah Dasar (Rp)"
                                    />
                                    <TextInput
                                        id="base_salary"
                                        type="number"
                                        min="0"
                                        value={data.base_salary}
                                        onChange={(e) =>
                                            setData(
                                                'base_salary',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        Dasar penghitungan uang kompensasi PP
                                        35/2021 Pasal 15.
                                    </p>
                                    {errors.base_salary && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.base_salary}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="contract_number"
                                        value="Nomor Dokumen Kontrak (Opsional)"
                                    />
                                    <TextInput
                                        id="contract_number"
                                        type="text"
                                        value={data.contract_number}
                                        onChange={(e) =>
                                            setData(
                                                'contract_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Otomatis sistem (misal: 001/PKWT-1/HRD-PH/2026)"
                                        className="mt-1 block w-full font-mono text-sm"
                                    />
                                    {errors.contract_number && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.contract_number}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="notes"
                                    value="Catatan Kontrak / Ketentuan Khusus (Opsional)"
                                />
                                <textarea
                                    id="notes"
                                    rows={3}
                                    value={data.notes}
                                    onChange={(e) =>
                                        setData('notes', e.target.value)
                                    }
                                    placeholder="Ketentuan penalti, evaluasi probasi, klausul kerahasiaan..."
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                />
                                {errors.notes && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.notes}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
                            <Link
                                href={route('contracts.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                            >
                                Batal
                            </Link>
                            <PrimaryButton
                                disabled={processing}
                                className="min-h-[44px]"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Daftarkan Kontrak'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
