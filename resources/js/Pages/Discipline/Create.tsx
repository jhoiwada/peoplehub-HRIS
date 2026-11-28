import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface Option {
    value: string;
    label: string;
}

interface EmployeeOption {
    id: number;
    label: string;
}

interface DisciplineCreateProps {
    activeEmployees: EmployeeOption[];
    warningLevels: Option[];
    violationCategories: Option[];
}

export default function DisciplineCreate({
    activeEmployees,
    warningLevels,
    violationCategories,
}: DisciplineCreateProps) {
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors } = useForm({
        employee_id: activeEmployees[0]?.id
            ? String(activeEmployees[0].id)
            : '',
        warning_level: 'sp_1',
        violation_category: 'attendance',
        incident_date: today,
        issued_date: today,
        warning_letter_number: '',
        subject: '',
        description: '',
        improvement_plan: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('discipline.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Penerbitan Surat Peringatan Disiplin
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Penerbitan surat teguran atau surat peringatan resmi
                            (SP-1, SP-2, SP-3) sesuai UU Ketenagakerjaan.
                        </p>
                    </div>
                    <Link
                        href={route('discipline.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Penerbitan Surat Peringatan" />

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
                                    value="Karyawan yang Bersangkutan"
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
                                    {activeEmployees.map((emp) => (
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
                                        htmlFor="warning_level"
                                        value="Tingkatan Peringatan"
                                    />
                                    <select
                                        id="warning_level"
                                        value={data.warning_level}
                                        onChange={(e) =>
                                            setData(
                                                'warning_level',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {warningLevels.map((lvl) => (
                                            <option
                                                key={lvl.value}
                                                value={lvl.value}
                                            >
                                                {lvl.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.warning_level && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.warning_level}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="violation_category"
                                        value="Kategori Pelanggaran"
                                    />
                                    <select
                                        id="violation_category"
                                        value={data.violation_category}
                                        onChange={(e) =>
                                            setData(
                                                'violation_category',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {violationCategories.map((cat) => (
                                            <option
                                                key={cat.value}
                                                value={cat.value}
                                            >
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.violation_category && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.violation_category}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="incident_date"
                                        value="Tanggal Kejadian Pelanggaran"
                                    />
                                    <TextInput
                                        id="incident_date"
                                        type="date"
                                        value={data.incident_date}
                                        onChange={(e) =>
                                            setData(
                                                'incident_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.incident_date && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.incident_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="issued_date"
                                        value="Tanggal Penerbitan Surat"
                                    />
                                    <TextInput
                                        id="issued_date"
                                        type="date"
                                        value={data.issued_date}
                                        onChange={(e) =>
                                            setData(
                                                'issued_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        Masa berlaku otomatis berlaku selama 6
                                        bulan sejak tanggal ini.
                                    </p>
                                    {errors.issued_date && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.issued_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="warning_letter_number"
                                    value="Nomor Surat Resmi (Opsional)"
                                />
                                <TextInput
                                    id="warning_letter_number"
                                    type="text"
                                    value={data.warning_letter_number}
                                    onChange={(e) =>
                                        setData(
                                            'warning_letter_number',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Kosongkan untuk penomoran otomatis sistem (contoh: 001/SP-1/HRD-PH/XI/2026)"
                                    className="mt-1 block w-full font-mono text-sm"
                                />
                                {errors.warning_letter_number && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.warning_letter_number}
                                    </p>
                                )}
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="subject"
                                    value="Perihal Surat Peringatan"
                                />
                                <TextInput
                                    id="subject"
                                    type="text"
                                    value={data.subject}
                                    onChange={(e) =>
                                        setData('subject', e.target.value)
                                    }
                                    placeholder="Contoh: Peringatan Ketidakhadiran Tanpa Keterangan Sah Lebih Dari 3 Hari Berturut-turut"
                                    className="mt-1 block w-full"
                                    required
                                />
                                {errors.subject && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.subject}
                                    </p>
                                )}
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="description"
                                    value="Uraian Kronologis & Pelanggaran Tata Tertib"
                                />
                                <textarea
                                    id="description"
                                    rows={4}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Jelaskan secara rinci kronologi kejadian, bukti temuan, dan pasal Peraturan Perusahaan yang dilanggar..."
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="improvement_plan"
                                    value="Rencana Perbaikan & Komitmen Karyawan (Opsional)"
                                />
                                <textarea
                                    id="improvement_plan"
                                    rows={3}
                                    value={data.improvement_plan}
                                    onChange={(e) =>
                                        setData(
                                            'improvement_plan',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Langkah perbaikan yang wajib dipenuhi oleh karyawan dalam jangka waktu tertentu..."
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                />
                                {errors.improvement_plan && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.improvement_plan}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
                            <Link
                                href={route('discipline.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                            >
                                Batal
                            </Link>
                            <PrimaryButton
                                disabled={processing}
                                className="min-h-[44px]"
                            >
                                {processing
                                    ? 'Menerbitkan...'
                                    : 'Terbitkan Surat Peringatan'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
