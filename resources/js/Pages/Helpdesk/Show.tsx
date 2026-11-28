import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { HelpdeskShowProps } from '@/types/helpdesk';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export default function HelpdeskShow({
    ticket,
    messages,
    isHrLegal,
    isOwner,
    isAssignee,
    investigators,
}: HelpdeskShowProps) {
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);

    const messageForm = useForm({
        message: '',
        is_internal_note: false,
    });

    const assignForm = useForm({
        assigned_to: ticket.assigned_to_id || '',
    });

    const resolveForm = useForm({
        resolution_notes: '',
    });

    const closeForm = useForm({});

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        messageForm.post(route('helpdesk.message', ticket.uuid), {
            onSuccess: () => messageForm.reset('message', 'is_internal_note'),
        });
    };

    const handleAssign = (e: React.FormEvent) => {
        e.preventDefault();
        assignForm.post(route('helpdesk.assign', ticket.uuid), {
            onSuccess: () => setShowAssignModal(false),
        });
    };

    const handleResolve = (e: React.FormEvent) => {
        e.preventDefault();
        resolveForm.post(route('helpdesk.resolve', ticket.uuid), {
            onSuccess: () => setShowResolveModal(false),
        });
    };

    const handleClose = () => {
        if (
            confirm(
                'Apakah Anda yakin ingin menutup tiket pengaduan ini secara resmi?',
            )
        ) {
            closeForm.post(route('helpdesk.close', ticket.uuid));
        }
    };

    const renderStatusBadge = (statusLabel: string, statusColor: string) => {
        let colorClasses =
            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        if (statusColor === 'blue') {
            colorClasses =
                'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
        } else if (statusColor === 'indigo') {
            colorClasses =
                'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300';
        } else if (statusColor === 'amber') {
            colorClasses =
                'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
        } else if (statusColor === 'purple') {
            colorClasses =
                'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300';
        } else if (statusColor === 'green') {
            colorClasses =
                'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
        } else if (statusColor === 'red') {
            colorClasses =
                'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
        }

        return (
            <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${colorClasses}`}
            >
                {statusLabel}
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="rounded bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400">
                                {ticket.ticket_number}
                            </span>
                            {ticket.is_whistleblowing && (
                                <span className="inline-flex items-center rounded bg-purple-100 px-2 py-0.5 text-xs font-bold uppercase text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                                    WBS / Rahasia
                                </span>
                            )}
                            {renderStatusBadge(
                                ticket.status_label,
                                ticket.status_color,
                            )}
                        </div>
                        <h2 className="mt-2 text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {ticket.subject}
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('helpdesk.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            &larr; Kembali
                        </Link>

                        {isHrLegal && ticket.status !== 'closed' && (
                            <button
                                onClick={() => setShowAssignModal(true)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                            >
                                {ticket.assigned_to_name
                                    ? 'Tugaskan Ulang'
                                    : 'Tugaskan Investigator'}
                            </button>
                        )}

                        {(isHrLegal || isAssignee) &&
                            ticket.status !== 'resolved' &&
                            ticket.status !== 'closed' && (
                                <button
                                    onClick={() => setShowResolveModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                >
                                    Selesaikan Pengaduan
                                </button>
                            )}

                        {(isHrLegal || isOwner || isAssignee) &&
                            ticket.status === 'resolved' && (
                                <button
                                    onClick={handleClose}
                                    disabled={closeForm.processing}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    Tutup Resmi Tiket
                                </button>
                            )}
                    </div>
                </div>
            }
        >
            <Head title={`Tiket ${ticket.ticket_number} - ${ticket.subject}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Kolom Kiri: Thread Percakapan & Tanggapan */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Kotak Thread Pesan */}
                            <div className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                <h3 className="flex items-center justify-between border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                    <span>Riwayat Penanganan & Percakapan</span>
                                    <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                                        {messages.length} Pesan
                                    </span>
                                </h3>

                                <div className="space-y-4">
                                    {messages.map((m) => {
                                        if (m.sender_type === 'system') {
                                            return (
                                                <div
                                                    key={m.id}
                                                    className="py-2 text-center"
                                                >
                                                    <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                        {m.message} &bull;{' '}
                                                        {m.created_at}
                                                    </span>
                                                </div>
                                            );
                                        }

                                        if (m.is_internal_note) {
                                            return (
                                                <div
                                                    key={m.id}
                                                    className="rounded-r-xl border-l-4 border-amber-500 bg-amber-50 p-4 dark:bg-amber-900/20"
                                                >
                                                    <div className="mb-1 flex items-center justify-between text-xs">
                                                        <span className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
                                                            <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold uppercase dark:bg-amber-800">
                                                                Catatan Internal
                                                                Tim HR
                                                            </span>
                                                            {m.sender_name}
                                                        </span>
                                                        <span className="text-amber-700 dark:text-amber-400">
                                                            {m.created_at}
                                                        </span>
                                                    </div>
                                                    <p className="whitespace-pre-line text-sm leading-relaxed text-amber-900 dark:text-amber-100">
                                                        {m.message}
                                                    </p>
                                                </div>
                                            );
                                        }

                                        const isInvestigator =
                                            m.sender_type === 'hr_investigator';

                                        return (
                                            <div
                                                key={m.id}
                                                className={`rounded-xl p-4 text-sm ${
                                                    isInvestigator
                                                        ? 'ml-4 border border-indigo-100 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-900/30 sm:ml-8'
                                                        : 'mr-4 border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/60 sm:mr-8'
                                                }`}
                                            >
                                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-gray-900 dark:text-gray-100">
                                                            {m.sender_name}
                                                        </span>
                                                        {isInvestigator && (
                                                            <span className="py-0.2 rounded bg-indigo-100 px-1.5 text-[10px] font-semibold text-indigo-800 dark:bg-indigo-800 dark:text-indigo-200">
                                                                HR /
                                                                Investigator
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-gray-500 dark:text-gray-400">
                                                        {m.created_at}
                                                    </span>
                                                </div>
                                                <div className="whitespace-pre-line leading-relaxed text-gray-800 dark:text-gray-200">
                                                    {m.message}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Form Balas / Tambah Catatan */}
                                {ticket.status !== 'closed' ? (
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700"
                                    >
                                        <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200">
                                            Kirim Pesan / Tanggapan Baru
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={messageForm.data.message}
                                            onChange={(e) =>
                                                messageForm.setData(
                                                    'message',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Tuliskan tanggapan, pertanyaan klarifikasi, atau informasi bukti tambahan..."
                                            className="w-full rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                                            required
                                        />
                                        {messageForm.errors.message && (
                                            <p className="text-xs text-red-500">
                                                {messageForm.errors.message}
                                            </p>
                                        )}

                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            {isHrLegal ? (
                                                <label className="flex cursor-pointer items-center text-xs text-gray-700 dark:text-gray-300">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            messageForm.data
                                                                .is_internal_note
                                                        }
                                                        onChange={(e) =>
                                                            messageForm.setData(
                                                                'is_internal_note',
                                                                e.target
                                                                    .checked,
                                                            )
                                                        }
                                                        className="mr-2 h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                                    />
                                                    Jadikan Catatan Internal
                                                    Khusus HR (Karyawan tidak
                                                    dapat membaca)
                                                </label>
                                            ) : (
                                                <div />
                                            )}

                                            <button
                                                type="submit"
                                                disabled={
                                                    messageForm.processing
                                                }
                                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-indigo-700 disabled:opacity-50"
                                            >
                                                {messageForm.processing
                                                    ? 'Mengirim...'
                                                    : 'Kirim Tanggapan'}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="dark:bg-gray-750 rounded-lg bg-gray-50 p-4 text-center text-xs text-gray-500 dark:text-gray-400">
                                        Tiket telah ditutup resmi. Percakapan
                                        untuk tiket ini telah diarsipkan.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Kolom Kanan: Rincian Tiket & Status SLA */}
                        <div className="space-y-6">
                            {/* Resolution Card if resolved */}
                            {ticket.resolution_notes && (
                                <div className="space-y-3 rounded-xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-800 dark:bg-gray-800">
                                    <h3 className="border-b border-emerald-100 pb-2 text-base font-bold text-emerald-900 dark:border-emerald-800 dark:text-emerald-300">
                                        Solusi & Resolusi Penanganan
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Diselesaikan oleh{' '}
                                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                                            {ticket.resolved_by_name}
                                        </span>{' '}
                                        pada {ticket.resolved_at}
                                    </p>
                                    <div className="whitespace-pre-line rounded-lg bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100">
                                        {ticket.resolution_notes}
                                    </div>
                                </div>
                            )}

                            {/* Ticket Info Card */}
                            <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                <h3 className="border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                    Informasi Tiket
                                </h3>

                                <div className="space-y-3 text-sm">
                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Kategori Pengaduan
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {ticket.category_label}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Pelapor
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {ticket.reporter_display}
                                        </span>
                                        {!ticket.is_anonymous &&
                                            ticket.department !== '-' && (
                                                <span className="block text-xs text-gray-500 dark:text-gray-400">
                                                    Divisi: {ticket.department}
                                                </span>
                                            )}
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Penanggung Jawab / Investigator
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {ticket.assigned_to_name ||
                                                'Belum Ditugaskan'}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Prioritas & Target SLA
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {ticket.priority_label}
                                        </span>
                                        {ticket.sla_due_at && (
                                            <span
                                                className={`mt-0.5 block text-xs ${ticket.is_overdue ? 'font-bold text-rose-600 dark:text-rose-400' : 'text-gray-500 dark:text-gray-400'}`}
                                            >
                                                {ticket.is_overdue
                                                    ? 'Peringatan SLA Terlewati: '
                                                    : 'Tenggat Waktu: '}
                                                {ticket.sla_due_at}
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Waktu Pengajuan
                                        </span>
                                        <span className="text-gray-700 dark:text-gray-300">
                                            {ticket.created_at}
                                        </span>
                                    </div>

                                    {ticket.closed_at && (
                                        <div>
                                            <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                                Waktu Penutupan Resmi
                                            </span>
                                            <span className="text-gray-700 dark:text-gray-300">
                                                {ticket.closed_at} oleh{' '}
                                                {ticket.closed_by_name}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Assign Investigator */}
            {showAssignModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                            Tugaskan Investigator Tiket
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Pilih staf HR / investigator internal yang
                            bertanggung jawab menindaklanjuti pengaduan ini.
                        </p>

                        <form onSubmit={handleAssign} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Investigator HR{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={assignForm.data.assigned_to}
                                    onChange={(e) =>
                                        assignForm.setData(
                                            'assigned_to',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-md border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                                    required
                                >
                                    <option value="">
                                        Pilih Investigator...
                                    </option>
                                    {investigators.map((inv) => (
                                        <option key={inv.id} value={inv.id}>
                                            {inv.name} ({inv.email})
                                        </option>
                                    ))}
                                </select>
                                {assignForm.errors.assigned_to && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {assignForm.errors.assigned_to}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAssignModal(false)}
                                    className="min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={assignForm.processing}
                                    className="min-h-[44px] rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                                >
                                    {assignForm.processing
                                        ? 'Menyimpan...'
                                        : 'Tugaskan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Resolve Ticket */}
            {showResolveModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                            Selesaikan Pengaduan Tiket
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Berikan uraian tindakan penyelesaian, mediasi, atau
                            perbaikan fasilitas yang telah dilakukan.
                        </p>

                        <form onSubmit={handleResolve} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Catatan Solusi & Resolusi{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={4}
                                    value={resolveForm.data.resolution_notes}
                                    onChange={(e) =>
                                        resolveForm.setData(
                                            'resolution_notes',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jelaskan solusi penyelesaian, hasil investigasi, dan tindakan korektif yang telah disepakati..."
                                    className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                                    required
                                />
                                {resolveForm.errors.resolution_notes && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {resolveForm.errors.resolution_notes}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowResolveModal(false)}
                                    className="min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={resolveForm.processing}
                                    className="min-h-[44px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {resolveForm.processing
                                        ? 'Menyimpan...'
                                        : 'Selesaikan Tiket'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
