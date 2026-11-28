import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';

interface ApprovalQueueItem {
    id: string;
    uuid: string;
    category: string;
    category_label: string;
    employee_name: string;
    employee_number: string;
    department: string;
    title: string;
    subtitle: string;
    submitted_at: string;
    status_label: string;
    approve_route: string;
    reject_route: string;
    reject_field: string;
    detail_route: string;
}

interface SubmissionItem {
    id: string;
    category_label: string;
    title: string;
    subtitle: string;
    status: string;
    status_label: string;
    submitted_at: string;
    detail_route: string;
}

export default function ApprovalsIndex({
    canApprove,
    pendingApprovals,
    mySubmissions,
}: PageProps<{
    canApprove: boolean;
    pendingApprovals: ApprovalQueueItem[];
    mySubmissions: SubmissionItem[];
}>) {
    const [activeTab, setActiveTab] = useState<'inbox' | 'mine'>(
        canApprove ? 'inbox' : 'mine',
    );
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [rejectTarget, setRejectTarget] = useState<ApprovalQueueItem | null>(
        null,
    );
    const [rejectReason, setRejectReason] = useState<string>('');
    const [rejectError, setRejectError] = useState<string>('');

    const categoryCounts = useMemo(() => {
        const counts: Record<string, { label: string; count: number }> = {};
        for (const item of pendingApprovals) {
            if (!counts[item.category]) {
                counts[item.category] = {
                    label: item.category_label,
                    count: 0,
                };
            }
            counts[item.category].count += 1;
        }
        return counts;
    }, [pendingApprovals]);

    const filteredInbox = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        return pendingApprovals.filter((item) => {
            if (
                selectedCategory !== 'all' &&
                item.category !== selectedCategory
            ) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                item.employee_name.toLowerCase().includes(q) ||
                item.employee_number.toLowerCase().includes(q) ||
                item.department.toLowerCase().includes(q) ||
                item.title.toLowerCase().includes(q) ||
                item.category_label.toLowerCase().includes(q)
            );
        });
    }, [pendingApprovals, selectedCategory, searchQuery]);

    const filteredMine = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) {
            return mySubmissions;
        }
        return mySubmissions.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.category_label.toLowerCase().includes(q) ||
                item.subtitle.toLowerCase().includes(q),
        );
    }, [mySubmissions, searchQuery]);

    const handleApprove = (item: ApprovalQueueItem) => {
        setProcessingId(item.id);
        router.post(
            item.approve_route,
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessingId(null),
            },
        );
    };

    const handleRejectSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) return;

        const clean = rejectReason.trim();
        if (clean.length < 3) {
            setRejectError('Alasan penolakan minimal 3 karakter.');
            return;
        }

        setProcessingId(rejectTarget.id);
        setRejectError('');
        router.post(
            rejectTarget.reject_route,
            { [rejectTarget.reject_field]: clean },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRejectTarget(null);
                    setRejectReason('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    setRejectError(
                        typeof first === 'string'
                            ? first
                            : 'Gagal menolak pengajuan.',
                    );
                },
                onFinish: () => setProcessingId(null),
            },
        );
    };

    const getSubmissionBadgeClass = (status: string): string => {
        if (
            status.includes('approved') ||
            status === 'paid' ||
            status === 'settled'
        ) {
            return 'border-[#064E3B]/20 bg-[#ECFDF5] text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
        }
        if (status.includes('reject') || status === 'cancelled') {
            return 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
        }
        return 'border-amber-200 bg-[#FFFBEB] text-[#92400E] dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Pusat Persetujuan Terpadu
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            {canApprove
                                ? 'Tinjau dan proses antrean pengajuan lintas modul dari satu tempat.'
                                : 'Pantau status seluruh pengajuan cuti, lembur, koreksi, klaim, dan dinas Anda.'}
                        </p>
                    </div>

                    {canApprove && (
                        <div className="inline-flex rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-1 dark:border-[#1F332B] dark:bg-[#0B1310]">
                            <button
                                type="button"
                                onClick={() => setActiveTab('inbox')}
                                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                    activeTab === 'inbox'
                                        ? 'bg-[#064E3B] text-white shadow-sm dark:bg-emerald-600'
                                        : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
                                }`}
                            >
                                Antrean Masuk ({pendingApprovals.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('mine')}
                                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                    activeTab === 'mine'
                                        ? 'bg-[#064E3B] text-white shadow-sm dark:bg-emerald-600'
                                        : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
                                }`}
                            >
                                Pengajuan Saya ({mySubmissions.length})
                            </button>
                        </div>
                    )}
                </div>
            }
        >
            <Head title="Pusat Persetujuan" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Search + Category Pills */}
                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative flex-1">
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama karyawan, NIP, divisi, atau perihal pengajuan..."
                                aria-label="Cari pengajuan"
                                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 py-2 text-sm text-slate-900 placeholder-slate-500 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100 dark:placeholder-slate-400"
                            />
                        </div>
                    </div>

                    {activeTab === 'inbox' &&
                        Object.keys(categoryCounts).length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategory('all')}
                                    className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                        selectedCategory === 'all'
                                            ? 'border-[#064E3B] bg-[#064E3B] text-white dark:border-emerald-600 dark:bg-emerald-600'
                                            : 'border-[#E7E2D8] bg-[#FAF9F6] text-slate-700 hover:bg-white dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-200'
                                    }`}
                                >
                                    Semua ({pendingApprovals.length})
                                </button>
                                {Object.entries(categoryCounts).map(
                                    ([key, meta]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() =>
                                                setSelectedCategory(key)
                                            }
                                            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                                selectedCategory === key
                                                    ? 'border-[#064E3B] bg-[#064E3B] text-white dark:border-emerald-600 dark:bg-emerald-600'
                                                    : 'border-[#E7E2D8] bg-[#FAF9F6] text-slate-700 hover:bg-white dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-200'
                                            }`}
                                        >
                                            {meta.label} ({meta.count})
                                        </button>
                                    ),
                                )}
                            </div>
                        )}
                </div>

                {/* Tab 1: Pending Approval Inbox */}
                {activeTab === 'inbox' && canApprove && (
                    <div className="space-y-3">
                        {filteredInbox.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#E7E2D8] bg-white p-10 text-center dark:border-[#1F332B] dark:bg-[#111C18]">
                                <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                                    Tidak ada antrean persetujuan yang menunggu
                                </p>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                    Semua pengajuan sesuai filter sudah
                                    ditinjau. Anda dapat beralih ke tab
                                    Pengajuan Saya atau kembali ke Beranda.
                                </p>
                            </div>
                        ) : (
                            filteredInbox.map((item) => {
                                const busy = processingId === item.id;
                                return (
                                    <div
                                        key={item.id}
                                        className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm transition hover:border-[#064E3B]/40 dark:border-[#1F332B] dark:bg-[#111C18] sm:p-5"
                                    >
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="rounded-md bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300">
                                                        {item.category_label}
                                                    </span>
                                                    <span className="rounded-md bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300">
                                                        {item.status_label}
                                                    </span>
                                                    <span className="text-xs text-slate-600 dark:text-slate-300">
                                                        Diajukan{' '}
                                                        {item.submitted_at}
                                                    </span>
                                                </div>

                                                <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                                                    {item.employee_name}{' '}
                                                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                                        ({item.employee_number}{' '}
                                                        / {item.department})
                                                    </span>
                                                </h2>
                                                <p className="mt-1 text-sm font-semibold text-[#064E3B] dark:text-emerald-300">
                                                    {item.title}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                                                    {item.subtitle}
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                                                <Link
                                                    href={item.detail_route}
                                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-200 dark:hover:bg-[#192822]"
                                                >
                                                    Detail
                                                </Link>
                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        setRejectTarget(item);
                                                        setRejectReason('');
                                                        setRejectError('');
                                                    }}
                                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 disabled:opacity-40 dark:border-rose-800 dark:bg-[#111C18] dark:text-rose-300 dark:hover:bg-rose-950/40"
                                                >
                                                    Tolak
                                                </button>
                                                <PrimaryButton
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        handleApprove(item)
                                                    }
                                                >
                                                    {busy
                                                        ? 'Memproses...'
                                                        : 'Setujui'}
                                                </PrimaryButton>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* Tab 2: My Submissions */}
                {activeTab === 'mine' && (
                    <div className="space-y-3">
                        {filteredMine.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#E7E2D8] bg-white p-10 text-center dark:border-[#1F332B] dark:bg-[#111C18]">
                                <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                                    Belum ada riwayat pengajuan pribadi
                                </p>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                    Mulai ajukan cuti, lembur, atau klaim biaya
                                    dari menu Kehadiran dan Kompensasi.
                                </p>
                            </div>
                        ) : (
                            filteredMine.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex flex-col gap-3 rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded bg-[#F4F1EA] px-2 py-0.5 text-[11px] font-bold text-slate-800 dark:bg-[#192822] dark:text-slate-200">
                                                {item.category_label}
                                            </span>
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getSubmissionBadgeClass(item.status)}`}
                                            >
                                                {item.status_label}
                                            </span>
                                            <span className="text-xs text-slate-600 dark:text-slate-300">
                                                {item.submitted_at}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                            {item.subtitle}
                                        </p>
                                    </div>
                                    <Link
                                        href={item.detail_route}
                                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-200"
                                    >
                                        Lihat Detail
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Reject Reason Confirmation Modal */}
            <Modal
                show={rejectTarget !== null}
                onClose={() => setRejectTarget(null)}
                maxWidth="md"
            >
                <form onSubmit={handleRejectSubmit} className="p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        Tolak Pengajuan
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {rejectTarget?.employee_name} ({rejectTarget?.title})
                    </p>

                    <div className="mt-4">
                        <label
                            htmlFor="reject-reason-input"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                        >
                            Alasan Penolakan (Wajib)
                        </label>
                        <textarea
                            id="reject-reason-input"
                            rows={3}
                            required
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Jelaskan alasan penolakan secara singkat dan konstruktif..."
                            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100"
                        />
                        {rejectError && (
                            <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                                {rejectError}
                            </p>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-2">
                        <SecondaryButton
                            type="button"
                            onClick={() => setRejectTarget(null)}
                        >
                            Batal
                        </SecondaryButton>
                        <button
                            type="submit"
                            disabled={processingId !== null}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 disabled:opacity-40"
                        >
                            Konfirmasi Tolak
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
