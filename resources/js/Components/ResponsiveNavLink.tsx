import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active?: boolean }) {
    return (
        <Link
            {...props}
            className={`flex min-h-[44px] w-full items-center border-l-4 py-2.5 pe-4 ps-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] dark:focus-visible:ring-emerald-400 ${
                active
                    ? 'border-[#064E3B] bg-[#ECFDF5] font-semibold text-[#064E3B] focus:border-[#022C22] dark:border-emerald-400 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:bg-[#FAF9F6] hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-[#192822] dark:hover:text-slate-100'
            } ${className}`}
        >
            {children}
        </Link>
    );
}
