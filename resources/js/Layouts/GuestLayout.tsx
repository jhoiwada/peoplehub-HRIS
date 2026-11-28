import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-8 dark:bg-[#0B1310]">
            <div className="mb-6 flex flex-col items-center">
                <Link
                    href="/"
                    className="flex items-center gap-3 rounded-xl p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2"
                >
                    <ApplicationLogo className="h-12 w-12 shadow-sm" />
                    <div>
                        <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            PeopleHub
                        </div>
                        <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                            Enterprise HRIS &amp; ESS Portal
                        </div>
                    </div>
                </Link>
            </div>

            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:p-8">
                {children}
            </div>

            <div className="mt-8 text-center text-xs text-slate-600 dark:text-slate-300">
                PeopleHub &copy; 2026. Tata Kelola SDM Sesuai Regulasi
                Ketenagakerjaan Indonesia.
            </div>
        </div>
    );
}
