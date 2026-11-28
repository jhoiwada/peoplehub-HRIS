import ApplicationLogo from '@/Components/ApplicationLogo';
import CommandPalette from '@/Components/CommandPalette';
import Dropdown from '@/Components/Dropdown';
import MobileBottomNav from '@/Components/Navigation/MobileBottomNav';
import {
    ADMIN_NAV_GROUPS,
    ESS_NAV_GROUPS,
    isRoutePatternActive,
} from '@/Components/Navigation/navigationConfig';
import NotificationBell from '@/Components/Navigation/NotificationBell';
import SidebarNav from '@/Components/Navigation/SidebarNav';
import ThemeToggle from '@/Components/Navigation/ThemeToggle';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, notifications } = usePage<PageProps>().props;
    const user = auth.user;
    const isSuperAdmin = Boolean(user.roles?.includes('super_admin'));
    const isAdmin = Boolean(
        user.is_admin || isSuperAdmin || user.roles?.includes('hr_admin'),
    );
    const canApprove = Boolean(
        user.can_approve || isAdmin || user.roles?.includes('manager'),
    );

    const navGroups = isAdmin ? ADMIN_NAV_GROUPS : ESS_NAV_GROUPS;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);
    const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
    const [switchingRole, setSwitchingRole] = useState<string | null>(null);
    const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
        try {
            return localStorage.getItem('peoplehub_sidebar_collapsed') === '1';
        } catch {
            return false;
        }
    });

    const toggleSidebarCollapse = () => {
        setSidebarCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(
                    'peoplehub_sidebar_collapsed',
                    next ? '1' : '0',
                );
            } catch {
                // Ignore storage access error
            }
            return next;
        });
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsCommandPaletteOpen((prev) => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleQuickRoleSwitch = (email: string, roleName: string) => {
        setSwitchingRole(roleName);
        router.post(
            route('login'),
            {
                email,
                password: 'password123',
                remember: false,
            },
            {
                onFinish: () => setSwitchingRole(null),
            },
        );
    };

    return (
        <div className="flex min-h-screen bg-[#FAF9F6] text-slate-900 dark:bg-[#0B1310] dark:text-slate-100">
            {/* Desktop Left Sidebar */}
            <SidebarNav
                groups={navGroups}
                isAdmin={isAdmin}
                isSuperAdmin={isSuperAdmin}
                collapsed={sidebarCollapsed}
                onToggleCollapse={toggleSidebarCollapse}
                notifications={notifications}
            />

            {/* Main Column */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Top Workspace Bar */}
                <nav
                    aria-label="Bilah Atas Ruang Kerja"
                    className="sticky top-0 z-30 border-b border-[#E7E2D8] bg-white/95 backdrop-blur-sm dark:border-[#1F332B] dark:bg-[#111C18]/95"
                >
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        {/* Left: Mobile Brand + Tablet/Mobile Drawer Toggle + Command Trigger */}
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="flex items-center gap-2 lg:hidden">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowingNavigationDropdown(
                                            (prev) => !prev,
                                        )
                                    }
                                    aria-label="Buka Menu Navigasi"
                                    aria-expanded={showingNavigationDropdown}
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E2D8] bg-white text-slate-700 hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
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
                                            d={
                                                showingNavigationDropdown
                                                    ? 'M6 18L18 6M6 6l12 12'
                                                    : 'M4 6h16M4 12h16M4 18h16'
                                            }
                                        />
                                    </svg>
                                </button>
                                <Link
                                    href="/"
                                    className="flex items-center gap-2 rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B]"
                                >
                                    <ApplicationLogo className="h-8 w-8 shadow-sm" />
                                    <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                        PeopleHub
                                    </span>
                                </Link>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsCommandPaletteOpen(true)}
                                className="hidden min-h-[42px] w-full max-w-md items-center justify-between gap-2 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-300 dark:hover:text-white sm:flex"
                            >
                                <span className="flex items-center gap-2 truncate">
                                    <svg
                                        className="h-4 w-4 shrink-0 text-[#064E3B] dark:text-emerald-400"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                        />
                                    </svg>
                                    <span className="truncate">
                                        Cari modul, approval, karyawan, atau
                                        fitur...
                                    </span>
                                </span>
                                <kbd className="rounded border border-[#E7E2D8] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-300">
                                    Ctrl+K
                                </kbd>
                            </button>
                        </div>

                        {/* Right Controls: Mobile Search + Bell + Dark Toggle + Profile */}
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsCommandPaletteOpen(true)}
                                aria-label="Cari Modul"
                                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E2D8] bg-white text-slate-700 hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200 sm:hidden"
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
                                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                    />
                                </svg>
                            </button>

                            <NotificationBell
                                notifications={notifications}
                                canApprove={canApprove}
                            />

                            <ThemeToggle />

                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        aria-label="Menu Akun dan Pengalih Peran"
                                        className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E7E2D8] bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200 dark:hover:bg-[#192822]"
                                    >
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#064E3B] text-xs font-bold text-white dark:bg-emerald-600">
                                            {user.name.charAt(0)}
                                        </div>
                                        <span className="hidden max-w-[130px] truncate sm:inline">
                                            {user.name}
                                        </span>
                                        <svg
                                            className="h-4 w-4 text-slate-600 dark:text-slate-300"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content align="right" width="64">
                                    <div className="border-b border-[#E7E2D8] px-4 py-2.5 text-xs dark:border-[#1F332B]">
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            {user.name}
                                        </p>
                                        <p className="truncate text-slate-600 dark:text-slate-300">
                                            {user.email}
                                        </p>
                                    </div>

                                    {/* 1-Click Role Switcher */}
                                    <div className="border-b border-[#E7E2D8] bg-[#FAF9F6] p-2 text-xs dark:border-[#1F332B] dark:bg-[#0B1310]/60">
                                        <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                            Ganti Peran Demo
                                        </p>
                                        <div className="mt-1 space-y-1">
                                            {[
                                                {
                                                    email: 'admin@peoplehub.local',
                                                    role: 'admin',
                                                    label: 'Super Admin',
                                                },
                                                {
                                                    email: 'dewi.lestari@peoplehub.local',
                                                    role: 'hr',
                                                    label: 'HR Administrator',
                                                },
                                                {
                                                    email: 'ahmad.pratama@peoplehub.local',
                                                    role: 'employee',
                                                    label: 'Karyawan ESS',
                                                },
                                            ].map((demo) => {
                                                const active =
                                                    user.email === demo.email;
                                                return (
                                                    <button
                                                        key={demo.role}
                                                        type="button"
                                                        disabled={
                                                            switchingRole !==
                                                                null || active
                                                        }
                                                        onClick={() =>
                                                            handleQuickRoleSwitch(
                                                                demo.email,
                                                                demo.role,
                                                            )
                                                        }
                                                        className={`flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                                            active
                                                                ? 'bg-[#ECFDF5] font-bold text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                : 'text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-[#192822]'
                                                        }`}
                                                    >
                                                        <span>
                                                            {demo.label}
                                                        </span>
                                                        {active && (
                                                            <span className="text-[10px] font-bold text-[#064E3B] dark:text-emerald-300">
                                                                Aktif
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <Dropdown.Link href={route('profile.edit')}>
                                        Pengaturan Profil &amp; Sesi
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route(
                                            'profile.change-requests.index',
                                        )}
                                    >
                                        Riwayat Ubah Data
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                    >
                                        Keluar (Log Out)
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>

                    {/* Tablet & Mobile Full Drawer Menu */}
                    {showingNavigationDropdown && (
                        <div className="max-h-[75vh] overflow-y-auto border-t border-[#E7E2D8] bg-white px-4 py-4 dark:border-[#1F332B] dark:bg-[#111C18] lg:hidden">
                            <div className="space-y-4">
                                {navGroups.map((group) => {
                                    const visibleItems = group.items.filter(
                                        (item) => {
                                            if (
                                                item.requiresSuperAdmin &&
                                                !isSuperAdmin
                                            ) {
                                                return false;
                                            }
                                            return route().has(item.routeName);
                                        },
                                    );
                                    if (visibleItems.length === 0) {
                                        return null;
                                    }
                                    return (
                                        <div key={group.id}>
                                            <p className="mb-1 px-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                                {group.title}
                                            </p>
                                            <div className="space-y-0.5">
                                                {visibleItems.map((item) => (
                                                    <ResponsiveNavLink
                                                        key={item.id}
                                                        href={route(
                                                            item.routeName,
                                                        )}
                                                        active={isRoutePatternActive(
                                                            item.activePattern,
                                                        )}
                                                        onClick={() =>
                                                            setShowingNavigationDropdown(
                                                                false,
                                                            )
                                                        }
                                                    >
                                                        {item.label}
                                                    </ResponsiveNavLink>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </nav>

                {/* Page Header */}
                {header && (
                    <header className="border-b border-[#E7E2D8] bg-white dark:border-[#1F332B] dark:bg-[#111C18]">
                        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                {/* Main Content Area (bottom padding prevents MobileBottomNav overlap) */}
                <main className="flex-1 pb-24 sm:pb-10">{children}</main>
            </div>

            {/* Mobile Thumb-Friendly Bottom Navigation */}
            <MobileBottomNav
                canApprove={canApprove}
                notifications={notifications}
                isMenuOpen={showingNavigationDropdown}
                onOpenMenu={() => setShowingNavigationDropdown((prev) => !prev)}
            />

            {/* Quick Command Palette Modal (Ctrl+K) */}
            <CommandPalette
                isOpen={isCommandPaletteOpen}
                onClose={() => setIsCommandPaletteOpen(false)}
            />
        </div>
    );
}
