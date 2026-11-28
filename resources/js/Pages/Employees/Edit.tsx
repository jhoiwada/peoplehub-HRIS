import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    Branch,
    Company,
    Department,
    Employee,
    Position,
} from '@/types/employee';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface Props {
    employee: Employee;
    companies: Company[];
    branches: Branch[];
    departments: Department[];
    positions: Position[];
    employmentStatuses: { value: string; label: string }[];
    employeeStatuses: { value: string; label: string }[];
    ptkpOptions: string[];
}

export default function Edit({
    employee,
    companies,
    branches,
    departments,
    positions,
    employmentStatuses,
    employeeStatuses,
    ptkpOptions,
}: Props) {
    const { data, setData, put, processing, errors } = useForm({
        company_id: employee.company_id || '',
        branch_id: employee.branch_id || '',
        department_id: employee.department_id || '',
        position_id: employee.position_id || '',
        manager_id: employee.manager_id || '',
        employee_number: employee.employee_number || '',
        full_name: employee.full_name || '',
        nickname: employee.nickname || '',
        email_work: employee.email_work || '',
        email_personal: employee.email_personal || '',
        phone: employee.phone || '',
        gender: employee.gender || 'male',
        birth_place: employee.birth_place || '',
        birth_date: employee.birth_date || '',
        religion: employee.religion || '',
        marital_status: employee.marital_status || '',
        national_id: employee.national_id || '',
        tax_id: employee.tax_id || '',
        ptkp_status: employee.ptkp_status || 'TK/0',
        bpjs_health_no: employee.bpjs_health_no || '',
        bpjs_employment_no: employee.bpjs_employment_no || '',
        address_ktp: employee.address_ktp || '',
        address_domicile: employee.address_domicile || '',
        bank_name: employee.bank_name || '',
        bank_account_no: employee.bank_account_no || '',
        bank_account_name: employee.bank_account_name || '',
        employment_status: employee.employment_status || 'permanent',
        join_date: employee.join_date || '',
        contract_start: employee.contract_start || '',
        contract_end: employee.contract_end || '',
        resign_date: employee.resign_date || '',
        status: employee.status || 'active',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('employees.update', employee.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Ubah Data Karyawan: {employee.full_name}
                        </h1>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Perbarui informasi profil dan penempatan kerja
                            karyawan.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('employees.show', employee.id)}
                            className="inline-flex min-h-[44px] items-center rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                            Batal
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Ubah Data: ${employee.full_name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Nama Lengkap{' '}
                                    <span className="text-rose-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.full_name}
                                    onChange={(e) =>
                                        setData('full_name', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.full_name && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.full_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    NIK Internal{' '}
                                    <span className="text-rose-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.employee_number}
                                    onChange={(e) =>
                                        setData(
                                            'employee_number',
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.employee_number && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.employee_number}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Status Akun Karyawan{' '}
                                    <span className="text-rose-600">*</span>
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) =>
                                        setData(
                                            'status',
                                            e.target.value as
                                                | 'active'
                                                | 'inactive'
                                                | 'resigned'
                                                | 'terminated',
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {employeeStatuses.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Perusahaan
                                </label>
                                <select
                                    value={data.company_id}
                                    onChange={(e) =>
                                        setData(
                                            'company_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {companies.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Cabang Kantor
                                </label>
                                <select
                                    value={data.branch_id}
                                    onChange={(e) =>
                                        setData(
                                            'branch_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Departemen
                                </label>
                                <select
                                    value={data.department_id}
                                    onChange={(e) =>
                                        setData(
                                            'department_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Jabatan
                                </label>
                                <select
                                    value={data.position_id}
                                    onChange={(e) =>
                                        setData(
                                            'position_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {positions.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Status Kepegawaian
                                </label>
                                <select
                                    value={data.employment_status}
                                    onChange={(e) =>
                                        setData(
                                            'employment_status',
                                            e.target.value as
                                                | 'permanent'
                                                | 'contract'
                                                | 'probation'
                                                | 'intern',
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {employmentStatuses.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Status PTKP Pajak PPh 21
                                </label>
                                <select
                                    value={data.ptkp_status}
                                    onChange={(e) =>
                                        setData('ptkp_status', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {ptkpOptions.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Email Kantor
                                </label>
                                <input
                                    type="email"
                                    value={data.email_work}
                                    onChange={(e) =>
                                        setData('email_work', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Nomor Telepon
                                </label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">
                            <Link
                                href={route('employees.show', employee.id)}
                                className="inline-flex min-h-[44px] items-center rounded bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-slate-700 dark:text-slate-300"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-[44px] rounded bg-emerald-700 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
