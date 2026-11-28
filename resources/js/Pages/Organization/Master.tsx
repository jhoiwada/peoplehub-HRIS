import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface BranchRow {
    id: number;
    uuid: string;
    code: string;
    name: string;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
    geofence_radius_m: number;
    timezone: string;
    is_active: boolean;
    employees_count: number;
}

interface DepartmentRow {
    id: number;
    uuid: string;
    code: string;
    name: string;
    parent_id: number | null;
    parent_name: string | null;
    is_active: boolean;
    employees_count: number;
}

interface PositionRow {
    id: number;
    uuid: string;
    code: string;
    name: string;
    department_id: number | null;
    department_name: string;
    grade_id: number | null;
    grade_name: string;
    is_active: boolean;
    employees_count: number;
}

interface GradeRow {
    id: number;
    code: string;
    name: string;
    level: number;
}

export default function OrganizationMaster({
    branches,
    departments,
    positions,
    grades,
    canManage,
    flash,
}: PageProps<{
    branches: BranchRow[];
    departments: DepartmentRow[];
    positions: PositionRow[];
    grades: GradeRow[];
    canManage: boolean;
}>) {
    const [tab, setTab] = useState<'branches' | 'departments' | 'positions'>(
        'branches',
    );
    const [branchModal, setBranchModal] = useState<{
        open: boolean;
        editing: BranchRow | null;
    }>({ open: false, editing: null });
    const [deptModal, setDeptModal] = useState<{
        open: boolean;
        editing: DepartmentRow | null;
    }>({ open: false, editing: null });
    const [posModal, setPosModal] = useState<{
        open: boolean;
        editing: PositionRow | null;
    }>({ open: false, editing: null });

    const branchForm = useForm({
        code: '',
        name: '',
        address: '',
        latitude: '',
        longitude: '',
        geofence_radius_m: '150',
        timezone: 'Asia/Jakarta',
        is_active: true,
    });

    const deptForm = useForm({
        code: '',
        name: '',
        parent_id: '',
        is_active: true,
    });

    const posForm = useForm({
        code: '',
        name: '',
        department_id: '',
        grade_id: '',
        is_active: true,
    });

    const openBranchModal = (item: BranchRow | null) => {
        branchForm.clearErrors();
        branchForm.setData({
            code: item?.code ?? '',
            name: item?.name ?? '',
            address: item?.address ?? '',
            latitude:
                item?.latitude !== null && item?.latitude !== undefined
                    ? String(item.latitude)
                    : '',
            longitude:
                item?.longitude !== null && item?.longitude !== undefined
                    ? String(item.longitude)
                    : '',
            geofence_radius_m: String(item?.geofence_radius_m ?? 150),
            timezone: item?.timezone ?? 'Asia/Jakarta',
            is_active: item?.is_active ?? true,
        });
        setBranchModal({ open: true, editing: item });
    };

    const submitBranch = (e: FormEvent) => {
        e.preventDefault();
        if (branchModal.editing) {
            branchForm.patch(
                route(
                    'organization.master.branches.update',
                    branchModal.editing.uuid,
                ),
                {
                    preserveScroll: true,
                    onSuccess: () =>
                        setBranchModal({ open: false, editing: null }),
                },
            );
        } else {
            branchForm.post(route('organization.master.branches.store'), {
                preserveScroll: true,
                onSuccess: () => setBranchModal({ open: false, editing: null }),
            });
        }
    };

    const detectBranchGps = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition((pos) => {
            branchForm.setData((prev) => ({
                ...prev,
                latitude: pos.coords.latitude.toFixed(6),
                longitude: pos.coords.longitude.toFixed(6),
            }));
        });
    };

    const openDeptModal = (item: DepartmentRow | null) => {
        deptForm.clearErrors();
        deptForm.setData({
            code: item?.code ?? '',
            name: item?.name ?? '',
            parent_id: item?.parent_id ? String(item.parent_id) : '',
            is_active: item?.is_active ?? true,
        });
        setDeptModal({ open: true, editing: item });
    };

    const submitDept = (e: FormEvent) => {
        e.preventDefault();
        if (deptModal.editing) {
            deptForm.patch(
                route(
                    'organization.master.departments.update',
                    deptModal.editing.uuid,
                ),
                {
                    preserveScroll: true,
                    onSuccess: () =>
                        setDeptModal({ open: false, editing: null }),
                },
            );
        } else {
            deptForm.post(route('organization.master.departments.store'), {
                preserveScroll: true,
                onSuccess: () => setDeptModal({ open: false, editing: null }),
            });
        }
    };

    const openPosModal = (item: PositionRow | null) => {
        posForm.clearErrors();
        posForm.setData({
            code: item?.code ?? '',
            name: item?.name ?? '',
            department_id: item?.department_id
                ? String(item.department_id)
                : '',
            grade_id: item?.grade_id ? String(item.grade_id) : '',
            is_active: item?.is_active ?? true,
        });
        setPosModal({ open: true, editing: item });
    };

    const submitPos = (e: FormEvent) => {
        e.preventDefault();
        if (posModal.editing) {
            posForm.patch(
                route(
                    'organization.master.positions.update',
                    posModal.editing.uuid,
                ),
                {
                    preserveScroll: true,
                    onSuccess: () =>
                        setPosModal({ open: false, editing: null }),
                },
            );
        } else {
            posForm.post(route('organization.master.positions.store'), {
                preserveScroll: true,
                onSuccess: () => setPosModal({ open: false, editing: null }),
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Master Cabang, Divisi &amp; Jabatan
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            Konfigurasi koordinat geofence kantor cabang serta
                            struktur divisi dan jabatan perusahaan.
                        </p>
                    </div>
                    <Link
                        href={route('organization.chart')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                    >
                        Lihat Bagan Organisasi
                    </Link>
                </div>
            }
        >
            <Head title="Master Organisasi" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {flash?.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-[#064E3B]/20 bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                    >
                        {flash.success}
                    </div>
                )}

                {/* Tabs + Add Action */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-2">
                        {[
                            {
                                id: 'branches',
                                label: `Cabang (${branches.length})`,
                            },
                            {
                                id: 'departments',
                                label: `Divisi (${departments.length})`,
                            },
                            {
                                id: 'positions',
                                label: `Jabatan (${positions.length})`,
                            },
                        ].map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() =>
                                    setTab(
                                        t.id as
                                            | 'branches'
                                            | 'departments'
                                            | 'positions',
                                    )
                                }
                                className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                    tab === t.id
                                        ? 'bg-[#064E3B] text-white dark:bg-emerald-600'
                                        : 'border border-[#E7E2D8] bg-[#FAF9F6] text-slate-700 hover:bg-white dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-200'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {canManage && (
                        <PrimaryButton
                            type="button"
                            onClick={() => {
                                if (tab === 'branches') openBranchModal(null);
                                else if (tab === 'departments')
                                    openDeptModal(null);
                                else openPosModal(null);
                            }}
                        >
                            {tab === 'branches'
                                ? '+ Tambah Cabang'
                                : tab === 'departments'
                                  ? '+ Tambah Divisi'
                                  : '+ Tambah Jabatan'}
                        </PrimaryButton>
                    )}
                </div>

                {/* Tab 1: Branches */}
                {tab === 'branches' && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {branches.map((b) => (
                            <div
                                key={b.uuid}
                                className="flex flex-col justify-between rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="rounded bg-[#F4F1EA] px-2 py-0.5 text-[11px] font-bold text-[#064E3B] dark:bg-[#192822] dark:text-emerald-300">
                                                {b.code}
                                            </span>
                                            <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                                                {b.name}
                                            </h2>
                                        </div>
                                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-300">
                                            {b.employees_count} Staf
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                                        {b.address || 'Alamat belum diatur'}
                                    </p>
                                    <div className="mt-3 space-y-1 rounded-xl bg-[#FAF9F6] p-3 text-xs text-slate-700 dark:bg-[#0B1310] dark:text-slate-300">
                                        <p>
                                            Radius Geofence:{' '}
                                            <strong>
                                                {b.geofence_radius_m} meter
                                            </strong>
                                        </p>
                                        <p>
                                            Zona Waktu:{' '}
                                            <strong>{b.timezone}</strong>
                                        </p>
                                        <p>
                                            Koordinat:{' '}
                                            <strong>
                                                {b.latitude ?? '-'},{' '}
                                                {b.longitude ?? '-'}
                                            </strong>
                                        </p>
                                    </div>
                                </div>
                                {canManage && (
                                    <div className="mt-4 flex justify-end gap-2">
                                        <SecondaryButton
                                            type="button"
                                            onClick={() => openBranchModal(b)}
                                        >
                                            Ubah
                                        </SecondaryButton>
                                        {b.employees_count === 0 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.delete(
                                                        route(
                                                            'organization.master.branches.destroy',
                                                            b.uuid,
                                                        ),
                                                    )
                                                }
                                                className="min-h-[44px] rounded-lg border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Tab 2: Departments */}
                {tab === 'departments' && (
                    <div className="rounded-2xl border border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                        <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B]">
                            {departments.map((d) => (
                                <div
                                    key={d.uuid}
                                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded bg-[#F4F1EA] px-2 py-0.5 text-[11px] font-bold text-[#064E3B] dark:bg-[#192822] dark:text-emerald-300">
                                                {d.code}
                                            </span>
                                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                {d.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                            Induk:{' '}
                                            {d.parent_name ?? 'Divisi Utama'} |
                                            Karyawan: {d.employees_count}
                                        </p>
                                    </div>
                                    {canManage && (
                                        <div className="flex items-center gap-2">
                                            <SecondaryButton
                                                type="button"
                                                onClick={() => openDeptModal(d)}
                                            >
                                                Ubah
                                            </SecondaryButton>
                                            {d.employees_count === 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.delete(
                                                            route(
                                                                'organization.master.departments.destroy',
                                                                d.uuid,
                                                            ),
                                                        )
                                                    }
                                                    className="min-h-[44px] rounded-lg border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Tab 3: Positions */}
                {tab === 'positions' && (
                    <div className="rounded-2xl border border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                        <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B]">
                            {positions.map((p) => (
                                <div
                                    key={p.uuid}
                                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded bg-[#F4F1EA] px-2 py-0.5 text-[11px] font-bold text-[#064E3B] dark:bg-[#192822] dark:text-emerald-300">
                                                {p.code}
                                            </span>
                                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                {p.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                            Divisi: {p.department_name} | Grade:{' '}
                                            {p.grade_name} | Pemegang Jabatan:{' '}
                                            {p.employees_count}
                                        </p>
                                    </div>
                                    {canManage && (
                                        <div className="flex items-center gap-2">
                                            <SecondaryButton
                                                type="button"
                                                onClick={() => openPosModal(p)}
                                            >
                                                Ubah
                                            </SecondaryButton>
                                            {p.employees_count === 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.delete(
                                                            route(
                                                                'organization.master.positions.destroy',
                                                                p.uuid,
                                                            ),
                                                        )
                                                    }
                                                    className="min-h-[44px] rounded-lg border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Cabang */}
            <Modal
                show={branchModal.open}
                onClose={() => setBranchModal({ open: false, editing: null })}
                maxWidth="lg"
            >
                <form onSubmit={submitBranch} className="space-y-4 p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {branchModal.editing
                            ? 'Ubah Cabang & Geofence'
                            : 'Tambah Cabang Baru'}
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Kode Cabang
                            </label>
                            <input
                                type="text"
                                required
                                value={branchForm.data.code}
                                onChange={(e) =>
                                    branchForm.setData('code', e.target.value)
                                }
                                className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                            />
                            {branchForm.errors.code && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {branchForm.errors.code}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Nama Cabang
                            </label>
                            <input
                                type="text"
                                required
                                value={branchForm.data.name}
                                onChange={(e) =>
                                    branchForm.setData('name', e.target.value)
                                }
                                className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Alamat Lengkap
                        </label>
                        <input
                            type="text"
                            value={branchForm.data.address}
                            onChange={(e) =>
                                branchForm.setData('address', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Latitude GPS
                            </label>
                            <input
                                type="text"
                                value={branchForm.data.latitude}
                                onChange={(e) =>
                                    branchForm.setData(
                                        'latitude',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Longitude GPS
                            </label>
                            <input
                                type="text"
                                value={branchForm.data.longitude}
                                onChange={(e) =>
                                    branchForm.setData(
                                        'longitude',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                            />
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={detectBranchGps}
                        className="text-xs font-semibold text-[#064E3B] underline dark:text-emerald-300"
                    >
                        Gunakan Koordinat GPS Perangkat Saat Ini
                    </button>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Radius Geofence (meter)
                            </label>
                            <input
                                type="number"
                                min={25}
                                max={5000}
                                required
                                value={branchForm.data.geofence_radius_m}
                                onChange={(e) =>
                                    branchForm.setData(
                                        'geofence_radius_m',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Zona Waktu
                            </label>
                            <select
                                value={branchForm.data.timezone}
                                onChange={(e) =>
                                    branchForm.setData(
                                        'timezone',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                            >
                                <option value="Asia/Jakarta">
                                    Asia/Jakarta (WIB)
                                </option>
                                <option value="Asia/Makassar">
                                    Asia/Makassar (WITA)
                                </option>
                                <option value="Asia/Jayapura">
                                    Asia/Jayapura (WIT)
                                </option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <SecondaryButton
                            type="button"
                            onClick={() =>
                                setBranchModal({ open: false, editing: null })
                            }
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={branchForm.processing}
                        >
                            Simpan Cabang
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Divisi */}
            <Modal
                show={deptModal.open}
                onClose={() => setDeptModal({ open: false, editing: null })}
                maxWidth="md"
            >
                <form onSubmit={submitDept} className="space-y-4 p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {deptModal.editing
                            ? 'Ubah Divisi'
                            : 'Tambah Divisi Baru'}
                    </h2>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Kode Divisi
                        </label>
                        <input
                            type="text"
                            required
                            value={deptForm.data.code}
                            onChange={(e) =>
                                deptForm.setData('code', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        />
                        {deptForm.errors.code && (
                            <p className="mt-1 text-xs text-rose-600">
                                {deptForm.errors.code}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Nama Divisi
                        </label>
                        <input
                            type="text"
                            required
                            value={deptForm.data.name}
                            onChange={(e) =>
                                deptForm.setData('name', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Induk Divisi (Opsional)
                        </label>
                        <select
                            value={deptForm.data.parent_id}
                            onChange={(e) =>
                                deptForm.setData('parent_id', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        >
                            <option value="">Tidak ada (Divisi Puncak)</option>
                            {departments
                                .filter((d) => d.id !== deptModal.editing?.id)
                                .map((d) => (
                                    <option key={d.id} value={String(d.id)}>
                                        {d.name}
                                    </option>
                                ))}
                        </select>
                        {deptForm.errors.parent_id && (
                            <p className="mt-1 text-xs text-rose-600">
                                {deptForm.errors.parent_id}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <SecondaryButton
                            type="button"
                            onClick={() =>
                                setDeptModal({ open: false, editing: null })
                            }
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={deptForm.processing}
                        >
                            Simpan Divisi
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Jabatan */}
            <Modal
                show={posModal.open}
                onClose={() => setPosModal({ open: false, editing: null })}
                maxWidth="md"
            >
                <form onSubmit={submitPos} className="space-y-4 p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {posModal.editing
                            ? 'Ubah Jabatan'
                            : 'Tambah Jabatan Baru'}
                    </h2>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Kode Jabatan
                        </label>
                        <input
                            type="text"
                            required
                            value={posForm.data.code}
                            onChange={(e) =>
                                posForm.setData('code', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        />
                        {posForm.errors.code && (
                            <p className="mt-1 text-xs text-rose-600">
                                {posForm.errors.code}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Nama Jabatan
                        </label>
                        <input
                            type="text"
                            required
                            value={posForm.data.name}
                            onChange={(e) =>
                                posForm.setData('name', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Divisi
                        </label>
                        <select
                            value={posForm.data.department_id}
                            onChange={(e) =>
                                posForm.setData('department_id', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        >
                            <option value="">Lintas Divisi</option>
                            {departments.map((d) => (
                                <option key={d.id} value={String(d.id)}>
                                    {d.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Grade / Level
                        </label>
                        <select
                            value={posForm.data.grade_id}
                            onChange={(e) =>
                                posForm.setData('grade_id', e.target.value)
                            }
                            className="mt-1 min-h-[44px] w-full rounded-lg border-slate-300 text-sm dark:border-slate-700 dark:bg-[#0B1310]"
                        >
                            <option value="">Tanpa Grade</option>
                            {grades.map((g) => (
                                <option key={g.id} value={String(g.id)}>
                                    {g.name} (Level {g.level})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <SecondaryButton
                            type="button"
                            onClick={() =>
                                setPosModal({ open: false, editing: null })
                            }
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={posForm.processing}
                        >
                            Simpan Jabatan
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
