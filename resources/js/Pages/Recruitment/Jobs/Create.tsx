import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface DepartmentOption {
    id: number;
    name: string;
}

interface PositionOption {
    id: number;
    name: string;
    department_id: number;
}

interface Option {
    value: string;
    label: string;
}

interface JobsCreateProps {
    departments: DepartmentOption[];
    positions: PositionOption[];
    employmentTypes: Option[];
}

export default function JobsCreate({
    departments,
    positions,
    employmentTypes,
}: JobsCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        department_id: departments[0]?.id ? String(departments[0].id) : '',
        position_id: '',
        job_code: '',
        employment_type: 'permanent',
        slots: '1',
        min_salary: '',
        max_salary: '',
        requirements: '',
        job_description: '',
        status: 'published',
    });

    const filteredPositions = positions.filter(
        (p) => String(p.department_id) === String(data.department_id),
    );

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('recruitment.jobs.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pembukaan Lowongan Kerja Baru
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Tentukan spesifikasi jabatan, kualifikasi yang
                            dicari, dan rentang kompensasi.
                        </p>
                    </div>
                    <Link
                        href={route('recruitment.jobs.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Buka Lowongan Baru" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800"
                    >
                        <div className="space-y-6">
                            <div>
                                <InputLabel
                                    htmlFor="title"
                                    value="Judul Posisi Lowongan Kerja"
                                />
                                <TextInput
                                    id="title"
                                    type="text"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: Senior Backend Engineer / HR Talent Acquisition"
                                    className="mt-1 block w-full"
                                    required
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="department_id"
                                        value="Divisi / Departemen"
                                    />
                                    <select
                                        id="department_id"
                                        value={data.department_id}
                                        onChange={(e) => {
                                            setData(
                                                'department_id',
                                                e.target.value,
                                            );
                                            setData('position_id', '');
                                        }}
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                        required
                                    >
                                        {departments.map((dept) => (
                                            <option
                                                key={dept.id}
                                                value={dept.id}
                                            >
                                                {dept.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.department_id && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.department_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="position_id"
                                        value="Jabatan Terkait (Opsional)"
                                    />
                                    <select
                                        id="position_id"
                                        value={data.position_id}
                                        onChange={(e) =>
                                            setData(
                                                'position_id',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">
                                            Posisi Jabatan Baru (Otomatis)
                                        </option>
                                        {filteredPositions.map((pos) => (
                                            <option key={pos.id} value={pos.id}>
                                                {pos.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.position_id && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.position_id}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                                <div>
                                    <InputLabel
                                        htmlFor="employment_type"
                                        value="Bentuk Hubungan Kerja"
                                    />
                                    <select
                                        id="employment_type"
                                        value={data.employment_type}
                                        onChange={(e) =>
                                            setData(
                                                'employment_type',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {employmentTypes.map((t) => (
                                            <option
                                                key={t.value}
                                                value={t.value}
                                            >
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.employment_type && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.employment_type}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="slots"
                                        value="Kuota Lowongan"
                                    />
                                    <TextInput
                                        id="slots"
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={data.slots}
                                        onChange={(e) =>
                                            setData('slots', e.target.value)
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.slots && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.slots}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="job_code"
                                        value="Kode Lowongan (Opsional)"
                                    />
                                    <TextInput
                                        id="job_code"
                                        type="text"
                                        value={data.job_code}
                                        onChange={(e) =>
                                            setData('job_code', e.target.value)
                                        }
                                        placeholder="Otomatis sistem"
                                        className="mt-1 block w-full font-mono text-sm"
                                    />
                                    {errors.job_code && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.job_code}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="min_salary"
                                        value="Estimasi Gaji Minimal (Rp)"
                                    />
                                    <TextInput
                                        id="min_salary"
                                        type="number"
                                        min="0"
                                        value={data.min_salary}
                                        onChange={(e) =>
                                            setData(
                                                'min_salary',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: 10000000"
                                        className="mt-1 block w-full"
                                    />
                                    {errors.min_salary && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.min_salary}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="max_salary"
                                        value="Estimasi Gaji Maksimal (Rp)"
                                    />
                                    <TextInput
                                        id="max_salary"
                                        type="number"
                                        min="0"
                                        value={data.max_salary}
                                        onChange={(e) =>
                                            setData(
                                                'max_salary',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: 18000000"
                                        className="mt-1 block w-full"
                                    />
                                    {errors.max_salary && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.max_salary}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="job_description"
                                    value="Uraian Tugas & Tanggung Jawab"
                                />
                                <textarea
                                    id="job_description"
                                    rows={4}
                                    value={data.job_description}
                                    onChange={(e) =>
                                        setData(
                                            'job_description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jelaskan peran harian, ruang lingkup proyek, dan ekspektasi kerja..."
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                />
                                {errors.job_description && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.job_description}
                                    </p>
                                )}
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="requirements"
                                    value="Kualifikasi & Persyaratan Keahlian"
                                />
                                <textarea
                                    id="requirements"
                                    rows={4}
                                    value={data.requirements}
                                    onChange={(e) =>
                                        setData('requirements', e.target.value)
                                    }
                                    placeholder="Kualifikasi pendidikan, pengalaman kerja, sertifikasi, keahlian teknis..."
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                />
                                {errors.requirements && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.requirements}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
                            <Link
                                href={route('recruitment.jobs.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                            >
                                Batal
                            </Link>
                            <PrimaryButton
                                disabled={processing}
                                className="min-h-[44px]"
                            >
                                {processing
                                    ? 'Membuka...'
                                    : 'Buka Lowongan Sekarang'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
