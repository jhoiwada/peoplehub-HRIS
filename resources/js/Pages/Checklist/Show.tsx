import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ChecklistDetail, ChecklistTask } from '@/types/checklist';
import { Head, Link, router } from '@inertiajs/react';

interface Props {
    checklist: ChecklistDetail;
    tasksByCategory: Record<string, ChecklistTask[]>;
    canManage: boolean;
}

export default function ChecklistShow({
    checklist,
    tasksByCategory,
    canManage,
}: Props) {
    const handleToggleTask = (task: ChecklistTask) => {
        const nextStatus =
            task.status === 'completed' ? 'pending' : 'completed';
        router.post(
            route('checklists.tasks.update', task.uuid),
            {
                status: nextStatus,
            },
            {
                preserveScroll: true,
            },
        );
    };

    const handleWaiveTask = (task: ChecklistTask) => {
        const nextStatus = task.status === 'waived' ? 'pending' : 'waived';
        router.post(
            route('checklists.tasks.update', task.uuid),
            {
                status: nextStatus,
            },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('checklists.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Daftar Checklist"
                        >
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                />
                            </svg>
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold leading-tight text-slate-900">
                                    {checklist.employee.full_name}
                                </h2>
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                        checklist.status === 'completed'
                                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                                            : 'border border-amber-200 bg-amber-50 text-amber-800'
                                    }`}
                                >
                                    {checklist.status_label}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {checklist.type_label} |{' '}
                                {checklist.employee.department} -{' '}
                                {checklist.employee.position}
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`Checklist - ${checklist.employee.full_name}`} />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">
                    {/* Ringkasan & Progress Card */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900">
                                    Ketercapaian Butir Tugas
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Target selesai:{' '}
                                    {checklist.target_completion_date ||
                                        'Fleksibel'}{' '}
                                    | Diinisiasi oleh:{' '}
                                    {checklist.initiator_name}
                                </p>
                            </div>
                            <div className="text-right">
                                <span className="text-3xl font-extrabold text-slate-900">
                                    {checklist.completion_percentage}%
                                </span>
                            </div>
                        </div>

                        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className={`h-full transition-all duration-300 ${
                                    checklist.completion_percentage === 100
                                        ? 'bg-emerald-500'
                                        : 'bg-indigo-600'
                                }`}
                                style={{
                                    width: `${checklist.completion_percentage}%`,
                                }}
                            />
                        </div>

                        {checklist.notes && (
                            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                                <span className="font-semibold text-slate-800">
                                    Catatan Khusus:
                                </span>{' '}
                                {checklist.notes}
                            </div>
                        )}
                    </div>

                    {/* Task Categories Grouping */}
                    <div className="space-y-6">
                        {Object.entries(tasksByCategory).map(
                            ([category, tasks]) => {
                                const completedCount = tasks.filter(
                                    (t) =>
                                        t.status === 'completed' ||
                                        t.status === 'waived',
                                ).length;
                                return (
                                    <div
                                        key={category}
                                        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                                    >
                                        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/75 px-6 py-3.5">
                                            <h4 className="text-sm font-bold text-slate-900">
                                                {category}
                                            </h4>
                                            <span className="text-xs font-semibold text-slate-600">
                                                {completedCount}/{tasks.length}{' '}
                                                Selesai
                                            </span>
                                        </div>

                                        <div className="divide-y divide-slate-100">
                                            {tasks.map((task) => {
                                                const isDone =
                                                    task.status === 'completed';
                                                const isWaived =
                                                    task.status === 'waived';
                                                return (
                                                    <div
                                                        key={task.uuid}
                                                        className={`p-5 transition-colors ${
                                                            isDone
                                                                ? 'bg-emerald-50/20'
                                                                : isWaived
                                                                  ? 'bg-slate-50/60'
                                                                  : 'hover:bg-slate-50/50'
                                                        }`}
                                                    >
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div className="flex items-start gap-3">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleToggleTask(
                                                                            task,
                                                                        )
                                                                    }
                                                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors ${
                                                                        isDone
                                                                            ? 'border-emerald-600 bg-emerald-600 text-white'
                                                                            : 'border-slate-300 bg-white hover:border-indigo-600'
                                                                    }`}
                                                                    title={
                                                                        isDone
                                                                            ? 'Tandai belum selesai'
                                                                            : 'Tandai selesai'
                                                                    }
                                                                >
                                                                    {isDone && (
                                                                        <svg
                                                                            className="h-4 w-4"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            viewBox="0 0 24 24"
                                                                        >
                                                                            <path
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                                strokeWidth="2.5"
                                                                                d="M5 13l4 4L19 7"
                                                                            />
                                                                        </svg>
                                                                    )}
                                                                </button>

                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <span
                                                                            className={`text-sm font-semibold ${
                                                                                isDone
                                                                                    ? 'text-slate-500 line-through'
                                                                                    : 'text-slate-900'
                                                                            }`}
                                                                        >
                                                                            {
                                                                                task.title
                                                                            }
                                                                        </span>
                                                                        {task.is_required ? (
                                                                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                                                                                Wajib
                                                                            </span>
                                                                        ) : (
                                                                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                                                                Opsional
                                                                            </span>
                                                                        )}
                                                                        {isWaived && (
                                                                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                                                                Dikecualikan
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {task.description && (
                                                                        <p className="mt-1 text-xs text-slate-500">
                                                                            {
                                                                                task.description
                                                                            }
                                                                        </p>
                                                                    )}

                                                                    {isDone &&
                                                                        task.completed_by_name && (
                                                                            <p className="mt-1.5 text-[11px] text-emerald-700">
                                                                                Diselesaikan
                                                                                oleh{' '}
                                                                                {
                                                                                    task.completed_by_name
                                                                                }{' '}
                                                                                pada{' '}
                                                                                {
                                                                                    task.completed_at
                                                                                }
                                                                            </p>
                                                                        )}
                                                                </div>
                                                            </div>

                                                            {canManage && (
                                                                <div className="flex items-center gap-2">
                                                                    {!task.is_required && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleWaiveTask(
                                                                                    task,
                                                                                )
                                                                            }
                                                                            className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                                                                        >
                                                                            {isWaived
                                                                                ? 'Batal Kecualikan'
                                                                                : 'Kecualikan'}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            },
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
