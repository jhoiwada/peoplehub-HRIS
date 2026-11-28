import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

interface OrgEmployee {
    id: number;
    uuid: string;
    full_name: string;
    employee_number: string;
    manager_id: number | null;
    branch_id: number | null;
    branch_name: string;
    department_id: number | null;
    department_name: string;
    position_name: string;
}

interface FilterOption {
    id: number;
    uuid: string;
    name: string;
}

interface TreeNode extends OrgEmployee {
    children: TreeNode[];
}

export default function OrganizationChart({
    auth,
    employees,
    branches,
    departments,
    currentEmployeeId,
}: PageProps<{
    employees: OrgEmployee[];
    branches: FilterOption[];
    departments: FilterOption[];
    currentEmployeeId: number | null;
}>) {
    const [search, setSearch] = useState('');
    const [branchFilter, setBranchFilter] = useState<string>('all');
    const [deptFilter, setDeptFilter] = useState<string>('all');
    const [collapsedIds, setCollapsedIds] = useState<Record<number, boolean>>(
        {},
    );
    const [focusedEmployeeId, setFocusedEmployeeId] = useState<number | null>(
        null,
    );

    const isAdmin = Boolean(
        auth.user.is_admin ||
        auth.user.roles?.includes('super_admin') ||
        auth.user.roles?.includes('hr_admin'),
    );

    const hasActiveFilter =
        search.trim() !== '' || branchFilter !== 'all' || deptFilter !== 'all';

    const filteredFlat = useMemo(() => {
        const q = search.toLowerCase().trim();
        return employees.filter((e) => {
            if (
                branchFilter !== 'all' &&
                String(e.branch_id) !== branchFilter
            ) {
                return false;
            }
            if (
                deptFilter !== 'all' &&
                String(e.department_id) !== deptFilter
            ) {
                return false;
            }
            if (!q) return true;
            return (
                e.full_name.toLowerCase().includes(q) ||
                e.employee_number.toLowerCase().includes(q) ||
                e.position_name.toLowerCase().includes(q) ||
                e.department_name.toLowerCase().includes(q)
            );
        });
    }, [employees, search, branchFilter, deptFilter]);

    const roots = useMemo(() => {
        const nodeMap = new Map<number, TreeNode>();
        for (const emp of employees) {
            nodeMap.set(emp.id, { ...emp, children: [] });
        }
        const rootNodes: TreeNode[] = [];
        for (const emp of employees) {
            const node = nodeMap.get(emp.id)!;
            if (
                emp.manager_id &&
                nodeMap.has(emp.manager_id) &&
                emp.manager_id !== emp.id
            ) {
                nodeMap.get(emp.manager_id)!.children.push(node);
            } else {
                rootNodes.push(node);
            }
        }
        return rootNodes;
    }, [employees]);

    const toggleCollapse = (id: number) => {
        setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleFindMe = () => {
        if (!currentEmployeeId) return;
        setSearch('');
        setBranchFilter('all');
        setDeptFilter('all');
        setCollapsedIds({});
        setFocusedEmployeeId(currentEmployeeId);

        setTimeout(() => {
            const el = document.getElementById(`org-node-${currentEmployeeId}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
    };

    const handleExpandAll = () => setCollapsedIds({});
    const handleCollapseAll = () => {
        const next: Record<number, boolean> = {};
        for (const e of employees) {
            next[e.id] = true;
        }
        setCollapsedIds(next);
    };

    const renderNode = (node: TreeNode, depth = 0) => {
        const isCollapsed = Boolean(collapsedIds[node.id]);
        const isCurrentUser = node.id === currentEmployeeId;
        const isFocused = node.id === focusedEmployeeId;

        return (
            <div
                key={node.id}
                className={
                    depth > 0
                        ? 'mt-3 border-l-2 border-[#E7E2D8] pl-4 dark:border-[#1F332B] sm:pl-7'
                        : 'mt-4'
                }
            >
                <div
                    id={`org-node-${node.id}`}
                    className={`flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                        isFocused || isCurrentUser
                            ? 'border-[#064E3B] bg-[#ECFDF5] shadow-sm ring-2 ring-[#064E3B]/20 dark:border-emerald-500 dark:bg-emerald-950/50'
                            : 'border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]'
                    }`}
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#064E3B] text-sm font-bold text-white dark:bg-emerald-600">
                            {node.full_name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                    {node.full_name}
                                </span>
                                {isCurrentUser && (
                                    <span className="rounded bg-[#B45309] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                        Anda
                                    </span>
                                )}
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                    {node.employee_number}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs font-semibold text-[#064E3B] dark:text-emerald-300">
                                {node.position_name}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                {node.department_name} | {node.branch_name}
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {node.children.length > 0 && (
                            <button
                                type="button"
                                onClick={() => toggleCollapse(node.id)}
                                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-200"
                            >
                                {isCollapsed
                                    ? `Tampilkan ${node.children.length} Bawahan`
                                    : `Sembunyikan (${node.children.length})`}
                            </button>
                        )}
                        {isAdmin && (
                            <Link
                                href={route('employees.show', node.id)}
                                className="inline-flex min-h-[40px] items-center rounded-lg border border-[#E7E2D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-emerald-300"
                            >
                                Profil
                            </Link>
                        )}
                    </div>
                </div>

                {!isCollapsed &&
                    node.children.map((child) => renderNode(child, depth + 1))}
            </div>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Bagan Organisasi Perusahaan
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            Hierarki garis pelaporan aktif ({employees.length}{' '}
                            karyawan).
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {currentEmployeeId && (
                            <PrimaryButton type="button" onClick={handleFindMe}>
                                Temukan Saya
                            </PrimaryButton>
                        )}
                        {isAdmin &&
                            route().has('organization.master.index') && (
                                <Link
                                    href={route('organization.master.index')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                                >
                                    Kelola Cabang &amp; Divisi
                                </Link>
                            )}
                    </div>
                </div>
            }
        >
            <Head title="Bagan Organisasi" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Filter Bar */}
                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, NIP, atau jabatan..."
                            aria-label="Cari karyawan di bagan"
                            className="min-h-[44px] rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 py-2 text-sm text-slate-900 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100 md:col-span-2"
                        />
                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            aria-label="Filter cabang"
                            className="min-h-[44px] rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100"
                        >
                            <option value="all">Semua Cabang</option>
                            {branches.map((b) => (
                                <option key={b.id} value={String(b.id)}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                        <select
                            value={deptFilter}
                            onChange={(e) => setDeptFilter(e.target.value)}
                            aria-label="Filter divisi"
                            className="min-h-[44px] rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100"
                        >
                            <option value="all">Semua Divisi</option>
                            {departments.map((d) => (
                                <option key={d.id} value={String(d.id)}>
                                    {d.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {!hasActiveFilter && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            <SecondaryButton
                                type="button"
                                onClick={handleExpandAll}
                            >
                                Buka Semua Cabang Pohon
                            </SecondaryButton>
                            <SecondaryButton
                                type="button"
                                onClick={handleCollapseAll}
                            >
                                Ringkas ke Pimpinan Puncak
                            </SecondaryButton>
                        </div>
                    )}
                </div>

                {/* Search Results Flat Grid OR Hierarchical Tree */}
                {hasActiveFilter ? (
                    filteredFlat.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#E7E2D8] bg-white p-10 text-center dark:border-[#1F332B] dark:bg-[#111C18]">
                            <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                                Tidak ada karyawan yang cocok dengan filter
                            </p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                Coba bersihkan kata kunci pencarian atau pilih
                                semua cabang dan divisi.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredFlat.map((emp) => (
                                <div
                                    key={emp.id}
                                    className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#064E3B] text-sm font-bold text-white">
                                            {emp.full_name.charAt(0)}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                                {emp.full_name}
                                            </p>
                                            <p className="text-xs font-semibold text-[#064E3B] dark:text-emerald-300">
                                                {emp.position_name}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
                                        {emp.employee_number} |{' '}
                                        {emp.department_name} |{' '}
                                        {emp.branch_name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    <div>
                        {roots.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#E7E2D8] bg-white p-10 text-center dark:border-[#1F332B] dark:bg-[#111C18]">
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Belum ada data karyawan aktif pada struktur
                                    organisasi.
                                </p>
                            </div>
                        ) : (
                            roots.map((root) => renderNode(root))
                        )}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
