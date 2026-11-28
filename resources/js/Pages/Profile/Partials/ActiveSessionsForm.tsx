import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

export interface ActiveSessionItem {
    id: string;
    ip_address: string;
    device_label: string;
    is_current: boolean;
    last_active: string;
}

export default function ActiveSessionsForm({
    sessions,
    status,
    className = '',
}: {
    sessions: ActiveSessionItem[];
    status?: string;
    className?: string;
}) {
    const [confirmingLogout, setConfirmingLogout] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const closeModal = () => {
        setConfirmingLogout(false);
        clearErrors();
        reset();
    };

    const logoutOtherSessions: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.sessions.destroy-other'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-slate-900 dark:text-slate-100">
                    Sesi Login Aktif &amp; Keamanan Perangkat
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Pantau peramban dan alamat IP yang sedang masuk ke akun
                    Anda, lalu keluarkan sesi lain bila mencurigakan.
                </p>
            </header>

            <div className="mt-5 space-y-3">
                {sessions.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#E7E2D8] bg-[#FAF9F6] p-4 text-xs text-slate-600 dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-300">
                        Sesi aktif saat ini berjalan tanpa daftar sesi tersimpan
                        di database.
                    </div>
                ) : (
                    sessions.map((s) => (
                        <div
                            key={s.id}
                            className="flex flex-col gap-2 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-4 dark:border-[#1F332B] dark:bg-[#0B1310] sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                        {s.device_label}
                                    </span>
                                    {s.is_current && (
                                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-300">
                                            Perangkat Ini
                                        </span>
                                    )}
                                </div>
                                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                    IP: {s.ip_address} | Aktivitas terakhir:{' '}
                                    {s.last_active}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
                <SecondaryButton
                    type="button"
                    onClick={() => setConfirmingLogout(true)}
                >
                    Keluar dari Semua Perangkat Lain
                </SecondaryButton>

                {status === 'other-sessions-cleared' && (
                    <p className="text-sm font-semibold text-[#064E3B] dark:text-emerald-300">
                        Sesi perangkat lain berhasil dikeluarkan.
                    </p>
                )}
            </div>

            <Modal show={confirmingLogout} onClose={closeModal}>
                <form onSubmit={logoutOtherSessions} className="p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        Konfirmasi Keluar Perangkat Lain
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Masukkan kata sandi Anda saat ini untuk mengeluarkan
                        akun dari semua peramban dan perangkat lain.
                    </p>

                    <div className="mt-5">
                        <InputLabel
                            htmlFor="session-logout-password"
                            value="Kata Sandi"
                            className="sr-only"
                        />
                        <TextInput
                            id="session-logout-password"
                            ref={passwordInput}
                            type="password"
                            value={data.password}
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            className="mt-1 block w-full sm:w-3/4"
                            isFocused
                            placeholder="Masukkan kata sandi saat ini"
                        />
                        <InputError
                            message={errors.password}
                            className="mt-2"
                        />
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            Keluarkan Sesi Lain
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </section>
    );
}
