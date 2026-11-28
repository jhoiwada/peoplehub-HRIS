import ApplicationLogo from '@/Components/ApplicationLogo';
import {
    isRoutePatternActive,
    NavGroup,
    NavItem,
} from '@/Components/Navigation/navigationConfig';
import { SharedNotifications } from '@/types';
import { Link } from '@inertiajs/react';

interface SidebarNavProps {
    groups: NavGroup[];
    isAdmin: boolean;
    isSuperAdmin: boolean;
    collapsed: boolean;
    onToggleCollapse: () => void;
    notifications?: SharedNotifications;
}

export function NavItemIcon({ id }: { id: string }) {
    if (id.includes('dashboard')) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
            </svg>
        );
    }
    if (id.includes('approvals')) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
        );
    }
    if (id.includes('org')) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
            </svg>
        );
    }
    if (
        id.includes('employee') ||
        id.includes('contracts') ||
        id.includes('checklists') ||
        id.includes('letters') ||
        id.includes('change')
    ) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
            </svg>
        );
    }
    if (
        id.includes('attendance') ||
        id.includes('roster') ||
        id.includes('leave') ||
        id.includes('overtime') ||
        id.includes('toil') ||
        id.includes('calendar') ||
        id.includes('correction')
    ) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
        );
    }
    if (
        id.includes('payroll') ||
        id.includes('reimbursement') ||
        id.includes('trip') ||
        id.includes('asset')
    ) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
        );
    }
    if (id.includes('audit') || id.includes('roles')) {
        return (
            <svg
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
            </svg>
        );
    }
    return (
        <svg
            className="h-5 w-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
            />
        </svg>
    );
}

export default function SidebarNav({
    groups,
    isAdmin,
    isSuperAdmin,
    collapsed,
    onToggleCollapse,
    notifications,
}: SidebarNavProps) {
    const getBadgeCount = (item: NavItem): number => {
        if (item.badgeType === 'approvals') {
            return notifications?.pending_approvals_count ?? 0;
        }
        if (item.badgeType === 'announcements') {
            return notifications?.unread_announcements_count ?? 0;
        }
        return 0;
    };

    return (
        <aside
            aria-label="Navigasi Sidebar Utama"
            className={`hidden border-r border-[#E7E2D8] bg-white transition-all duration-200 dark:border-[#1F332B] dark:bg-[#111C18] lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col ${
                collapsed ? 'w-20' : 'w-64'
            }`}
        >
            {/* Brand Header */}
            <div className="flex h-16 items-center justify-between border-b border-[#E7E2D8] px-4 dark:border-[#1F332B]">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 overflow-hidden rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-emerald-400"
                >
                    <ApplicationLogo className="h-9 w-9 shrink-0 shadow-sm" />
                    {!collapsed && (
                        <div className="min-w-0">
                            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                PeopleHub
                            </span>
                            <span className="ml-1.5 inline-block rounded bg-[#F4F1EA] px-1.5 py-0.5 text-[10px] font-bold text-[#064E3B] dark:bg-[#192822] dark:text-emerald-300">
                                {isAdmin ? 'ADMIN' : 'ESS'}
                            </span>
                        </div>
                    )}
                </Link>

                <button
                    type="button"
                    onClick={onToggleCollapse}
                    aria-label={
                        collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'
                    }
                    title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-[#FAF9F6] hover:text-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:text-slate-300 dark:hover:bg-[#192822] dark:hover:text-emerald-300"
                >
                    <svg
                        className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                        />
                    </svg>
                </button>
            </div>

            {/* Scrollable Navigation Groups */}
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {groups.map((group) => {
                    const visibleItems = group.items.filter((item) => {
                        if (item.requiresSuperAdmin && !isSuperAdmin) {
                            return false;
                        }
                        return route().has(item.routeName);
                    });

                    if (visibleItems.length === 0) {
                        return null;
                    }

                    return (
                        <div key={group.id}>
                            {!collapsed && (
                                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    {group.title}
                                </p>
                            )}
                            <ul className="space-y-1">
                                {visibleItems.map((item) => {
                                    const active = isRoutePatternActive(
                                        item.activePattern,
                                    );
                                    const badgeCount = getBadgeCount(item);

                                    return (
                                        <li key={item.id}>
                                            <Link
                                                href={route(item.routeName)}
                                                title={
                                                    collapsed
                                                        ? item.label
                                                        : undefined
                                                }
                                                className={`group flex min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-emerald-400 ${
                                                    active
                                                        ? 'bg-[#064E3B] font-semibold text-white shadow-sm dark:bg-emerald-600'
                                                        : 'text-slate-700 hover:bg-[#FAF9F6] hover:text-[#064E3B] dark:text-slate-200 dark:hover:bg-[#192822] dark:hover:text-emerald-300'
                                                }`}
                                            >
                                                <span className="flex min-w-0 items-center gap-3">
                                                    <NavItemIcon id={item.id} />
                                                    {!collapsed && (
                                                        <span className="truncate">
                                                            {item.label}
                                                        </span>
                                                    )}
                                                </span>

                                                {badgeCount > 0 &&
                                                    !collapsed && (
                                                        <span
                                                            className={`ml-2 inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                                                                active
                                                                    ? 'bg-white text-[#064E3B]'
                                                                    : item.badgeType ===
                                                                        'approvals'
                                                                      ? 'bg-[#B45309] text-white'
                                                                      : 'bg-[#064E3B] text-white dark:bg-emerald-500 dark:text-slate-950'
                                                            }`}
                                                        >
                                                            {badgeCount > 99
                                                                ? '99+'
                                                                : badgeCount}
                                                        </span>
                                                    )}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
}
