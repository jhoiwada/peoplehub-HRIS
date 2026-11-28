import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active: boolean }) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:focus-visible:ring-emerald-400 ' +
                (active
                    ? 'border-[#064E3B] font-semibold text-slate-900 focus:border-[#022C22] dark:border-emerald-400 dark:text-slate-100'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 focus:border-slate-400 focus:text-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-slate-100') +
                className
            }
        >
            {children}
        </Link>
    );
}
