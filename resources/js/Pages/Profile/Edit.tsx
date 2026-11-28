import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import ActiveSessionsForm, {
    ActiveSessionItem,
} from './Partials/ActiveSessionsForm';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
    sessions = [],
}: PageProps<{
    mustVerifyEmail: boolean;
    status?: string;
    sessions?: ActiveSessionItem[];
}>) {
    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                    Pengaturan Profil &amp; Keamanan Akun
                </h1>
            }
        >
            <Head title="Pengaturan Profil" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:p-8">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:p-8">
                        <ActiveSessionsForm
                            sessions={sessions}
                            status={status}
                            className="max-w-2xl"
                        />
                    </div>

                    <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] sm:p-8">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
