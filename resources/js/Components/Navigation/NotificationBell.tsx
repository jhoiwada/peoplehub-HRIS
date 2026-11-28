import Dropdown from '@/Components/Dropdown';
import { SharedNotifications } from '@/types';
import { Link } from '@inertiajs/react';

interface NotificationBellProps {
    notifications?: SharedNotifications;
    canApprove?: boolean;
}

export default function NotificationBell({
    notifications,
    canApprove = false,
}: NotificationBellProps) {
    const unreadCount = notifications?.unread_announcements_count ?? 0;
    const pendingApprovals = notifications?.pending_approvals_count ?? 0;
    const totalCount = unreadCount + pendingApprovals;
    const unreadItems = notifications?.unread_announcements ?? [];
    const hasApprovalsRoute = route().has('approvals.index');

    return (
        <Dropdown>
            <Dropdown.Trigger>
                <button
                    type="button"
                    aria-label={
                        totalCount > 0
                            ? `Notifikasi (${totalCount} perlu perhatian)`
                            : 'Notifikasi'
                    }
                    className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E2D8] bg-white text-slate-700 transition hover:border-slate-300 hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200 dark:hover:bg-[#192822] dark:focus-visible:ring-emerald-400"
                >
                    <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                        />
                    </svg>
                    {totalCount > 0 && (
                        <span className="absolute -right-1 -top-1 inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#B45309] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm">
                            {totalCount > 99 ? '99+' : totalCount}
                        </span>
                    )}
                </button>
            </Dropdown.Trigger>

            <Dropdown.Content align="right" width="72">
                <div className="border-b border-[#E7E2D8] px-4 py-3 dark:border-[#1F332B]">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Pusat Notifikasi &amp; Aksi
                    </p>
                </div>

                {canApprove && hasApprovalsRoute && (
                    <div className="border-b border-[#E7E2D8] p-2 dark:border-[#1F332B]">
                        <Link
                            href={route('approvals.index')}
                            className="flex min-h-[44px] items-center justify-between rounded-lg bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E] transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309] dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
                        >
                            <span>Antrean Persetujuan Menunggu</span>
                            <span className="rounded-full bg-[#B45309] px-2 py-0.5 text-[11px] font-bold text-white">
                                {pendingApprovals}
                            </span>
                        </Link>
                    </div>
                )}

                <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto dark:divide-[#1F332B]">
                    {unreadItems.length === 0 ? (
                        <div className="px-4 py-4 text-center text-xs text-slate-600 dark:text-slate-300">
                            Semua pengumuman terbaru sudah dibaca.
                        </div>
                    ) : (
                        unreadItems.map((item) => (
                            <Link
                                key={item.uuid}
                                href={route('announcements.show', item.uuid)}
                                className="block px-4 py-3 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] dark:hover:bg-[#192822]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-300">
                                        {item.category_label}
                                    </span>
                                    {item.published_at && (
                                        <span className="text-[10px] text-slate-600 dark:text-slate-300">
                                            {item.published_at}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                    {item.title}
                                </p>
                            </Link>
                        ))
                    )}
                </div>

                <div className="border-t border-[#E7E2D8] p-2 dark:border-[#1F332B]">
                    <Link
                        href={route('announcements.index')}
                        className="flex min-h-[40px] items-center justify-center rounded-lg text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                    >
                        Lihat Semua Pengumuman
                    </Link>
                </div>
            </Dropdown.Content>
        </Dropdown>
    );
}
