import { SharedNotifications } from '@/types';
import { Link } from '@inertiajs/react';

interface MobileBottomNavProps {
    canApprove: boolean;
    notifications?: SharedNotifications;
    onOpenMenu: () => void;
    isMenuOpen: boolean;
}

export default function MobileBottomNav({
    canApprove,
    notifications,
    onOpenMenu,
    isMenuOpen,
}: MobileBottomNavProps) {
    const pendingApprovals = notifications?.pending_approvals_count ?? 0;
    const hasApprovalsRoute = route().has('approvals.index');

    const centerTarget =
        hasApprovalsRoute && canApprove
            ? {
                  label: 'Persetujuan',
                  href: route('approvals.index'),
                  active: route().current('approvals.*'),
                  badge: pendingApprovals,
              }
            : {
                  label: 'Cuti',
                  href: route('leave.index'),
                  active: route().current('leave.*'),
                  badge: 0,
              };

    return (
        <nav
            aria-label="Navigasi Cepat Mobile"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E7E2D8] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm dark:border-[#1F332B] dark:bg-[#111C18]/95 sm:hidden"
        >
            <div className="grid grid-cols-4">
                <Link
                    href={route('dashboard')}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] ${
                        route().current('dashboard')
                            ? 'font-bold text-[#064E3B] dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-300'
                    }`}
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
                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                        />
                    </svg>
                    <span>Beranda</span>
                </Link>

                <Link
                    href={route('attendance.index')}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] ${
                        route().current('attendance.index')
                            ? 'font-bold text-[#064E3B] dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-300'
                    }`}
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
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <span>Presensi</span>
                </Link>

                <Link
                    href={centerTarget.href}
                    className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] ${
                        centerTarget.active
                            ? 'font-bold text-[#064E3B] dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-300'
                    }`}
                >
                    <div className="relative">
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
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        {centerTarget.badge > 0 && (
                            <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[#B45309] px-1 text-[9px] font-bold text-white">
                                {centerTarget.badge > 9
                                    ? '9+'
                                    : centerTarget.badge}
                            </span>
                        )}
                    </div>
                    <span>{centerTarget.label}</span>
                </Link>

                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-expanded={isMenuOpen}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] ${
                        isMenuOpen
                            ? 'font-bold text-[#064E3B] dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-300'
                    }`}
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
                            d="M4 6h16M4 12h16M4 18h16"
                        />
                    </svg>
                    <span>Menu</span>
                </button>
            </div>
        </nav>
    );
}
