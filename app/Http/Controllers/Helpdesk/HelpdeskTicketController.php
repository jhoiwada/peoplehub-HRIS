<?php

declare(strict_types=1);

namespace App\Http\Controllers\Helpdesk;

use App\Domain\Helpdesk\Actions\AssignTicketAction;
use App\Domain\Helpdesk\Actions\CloseTicketAction;
use App\Domain\Helpdesk\Actions\CreateTicketAction;
use App\Domain\Helpdesk\Actions\PostTicketMessageAction;
use App\Domain\Helpdesk\Actions\ResolveTicketAction;
use App\Domain\Helpdesk\Enums\TicketCategory;
use App\Domain\Helpdesk\Enums\TicketPriority;
use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HelpdeskTicketController extends Controller
{
    /**
     * Display ticket listing with separate views for personal and HR management.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isHrLegal = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage')
            || $user->can('attendance.manage');

        $personalTicketsQuery = HelpdeskTicket::with(['assignee'])
            ->orderByDesc('created_at');

        if ($employee) {
            $personalTicketsQuery->where(function ($q) use ($employee, $user) {
                $q->where('employee_id', $employee->id)
                    ->orWhereHas('messages', function ($mq) use ($user) {
                        $mq->where('user_id', $user->id);
                    });
            });
        } else {
            $personalTicketsQuery->whereHas('messages', function ($mq) use ($user) {
                $mq->where('user_id', $user->id);
            });
        }

        $allPersonal = $personalTicketsQuery->get();
        $personalTickets = $allPersonal->map(fn (HelpdeskTicket $t) => $this->transformTicket($t, false));

        $allTickets = [];
        $stats = [
            'active_count' => 0,
            'investigation_count' => 0,
            'resolved_count' => 0,
            'whistleblowing_count' => 0,
        ];

        if ($isHrLegal) {
            $manageQuery = HelpdeskTicket::with(['employee.department', 'assignee'])
                ->orderByDesc('created_at');

            if ($request->filled('category')) {
                $manageQuery->where('category', $request->query('category'));
            }

            if ($request->filled('status')) {
                $manageQuery->where('status', $request->query('status'));
            }

            if ($request->filled('priority')) {
                $manageQuery->where('priority', $request->query('priority'));
            }

            $allManaged = $manageQuery->get();
            $allTickets = $allManaged->map(fn (HelpdeskTicket $t) => $this->transformTicket($t, true));

            $stats['active_count'] = HelpdeskTicket::whereIn('status', [
                TicketStatus::SUBMITTED,
                TicketStatus::ASSIGNED,
                TicketStatus::IN_INVESTIGATION,
                TicketStatus::WAITING_EMPLOYEE,
            ])->count();
            $stats['investigation_count'] = HelpdeskTicket::where('status', TicketStatus::IN_INVESTIGATION)->count();
            $stats['resolved_count'] = HelpdeskTicket::whereIn('status', [TicketStatus::RESOLVED, TicketStatus::CLOSED])->count();
            $stats['whistleblowing_count'] = HelpdeskTicket::where('is_anonymous', true)
                ->orWhereIn('category', [TicketCategory::HARASSMENT_BULLYING, TicketCategory::FRAUD_ETHICS])
                ->count();
        } else {
            $stats['active_count'] = $allPersonal->whereIn('status', [
                TicketStatus::SUBMITTED,
                TicketStatus::ASSIGNED,
                TicketStatus::IN_INVESTIGATION,
                TicketStatus::WAITING_EMPLOYEE,
            ])->count();
            $stats['investigation_count'] = $allPersonal->where('status', TicketStatus::IN_INVESTIGATION)->count();
            $stats['resolved_count'] = $allPersonal->whereIn('status', [TicketStatus::RESOLVED, TicketStatus::CLOSED])->count();
            $stats['whistleblowing_count'] = $allPersonal->filter(fn ($t) => $t->isWhistleblowerCase())->count();
        }

        return Inertia::render('Helpdesk/Index', [
            'personalTickets' => $personalTickets,
            'allTickets' => $allTickets,
            'stats' => $stats,
            'isHrLegal' => $isHrLegal,
            'filters' => [
                'category' => $request->query('category', ''),
                'status' => $request->query('status', ''),
                'priority' => $request->query('priority', ''),
            ],
            'categories' => collect(TicketCategory::cases())->map(fn (TicketCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
                'is_wbs' => $c->isWhistleblowing(),
            ]),
        ]);
    }

    /**
     * Show ticket creation form.
     */
    public function create(): Response
    {
        return Inertia::render('Helpdesk/Create', [
            'categories' => collect(TicketCategory::cases())->map(fn (TicketCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
                'is_wbs' => $c->isWhistleblowing(),
            ]),
            'priorities' => collect(TicketPriority::cases())->map(fn (TicketPriority $p) => [
                'value' => $p->value,
                'label' => $p->label(),
                'sla_hours' => $p->slaHours(),
            ]),
        ]);
    }

    /**
     * Store newly created ticket.
     */
    public function store(Request $request, CreateTicketAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', Rule::in(array_column(TicketCategory::cases(), 'value'))],
            'priority' => ['required', 'string', Rule::in(array_column(TicketPriority::cases(), 'value'))],
            'description' => ['required', 'string', 'min:10', 'max:5000'],
            'is_anonymous' => ['nullable', 'boolean'],
            'reporter_name_alias' => ['nullable', 'string', 'max:100'],
        ], [
            'subject.required' => 'Judul / subjek pengaduan wajib diisi.',
            'category.required' => 'Kategori pengaduan wajib dipilih.',
            'priority.required' => 'Tingkat urgensi pengaduan wajib dipilih.',
            'description.required' => 'Uraian rincian pengaduan wajib diisi.',
            'description.min' => 'Uraian rincian minimal 10 karakter.',
        ]);

        $ticket = $action->execute($request->user()->employee, $validated, $request->user());

        return redirect()->route('helpdesk.show', $ticket->uuid)
            ->with('success', "Tiket pengaduan nomor {$ticket->ticket_number} berhasil diajukan.");
    }

    /**
     * Show ticket conversation and progress detail.
     */
    public function show(HelpdeskTicket $ticket, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isHrLegal = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage')
            || $user->can('attendance.manage');

        $isOwner = ($employee && $ticket->employee_id === $employee->id)
            || $ticket->messages()->where('user_id', $user->id)->exists();
        $isAssignee = $ticket->assigned_to === $user->id;

        if (! $isHrLegal && ! $isOwner && ! $isAssignee) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat tiket pengaduan ini.');
        }

        $ticket->load(['employee.department', 'employee.position', 'assignee', 'resolvedBy', 'closedBy']);

        // Load messages with internal note visibility filter
        $messagesQuery = $ticket->messages()->with('user');
        if (! $isHrLegal) {
            $messagesQuery->where('is_internal_note', false);
        }
        $messages = $messagesQuery->get()->map(fn (TicketMessage $m) => [
            'id' => $m->id,
            'uuid' => $m->uuid,
            'sender_type' => $m->sender_type,
            'sender_name' => $m->sender_name,
            'user_name' => $m->user?->name,
            'message' => $m->message,
            'is_internal_note' => $m->is_internal_note,
            'created_at' => $m->created_at->translatedFormat('d M Y H:i'),
            'is_own' => $m->user_id === $user->id,
        ]);

        $investigators = [];
        if ($isHrLegal) {
            $investigators = User::whereHas('roles', function ($q) {
                $q->whereIn('name', ['super_admin', 'hr_admin']);
            })->select('id', 'name', 'email')->get();
        }

        return Inertia::render('Helpdesk/Show', [
            'ticket' => $this->transformTicket($ticket, $isHrLegal),
            'messages' => $messages,
            'isHrLegal' => $isHrLegal,
            'isOwner' => $isOwner,
            'isAssignee' => $isAssignee,
            'investigators' => $investigators,
        ]);
    }

    /**
     * Assign ticket to an investigator.
     */
    public function assign(HelpdeskTicket $ticket, Request $request, AssignTicketAction $action): RedirectResponse
    {
        $user = $request->user();
        $isHrLegal = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage');

        if (! $isHrLegal) {
            abort(403, 'Hanya HR Admin yang dapat menugaskan penanganan tiket.');
        }

        $validated = $request->validate([
            'assigned_to' => ['required', 'exists:users,id'],
        ], [
            'assigned_to.required' => 'Investigator / penanggung jawab wajib dipilih.',
        ]);

        $assignee = User::findOrFail($validated['assigned_to']);
        $action->execute($ticket, $assignee, $user);

        return back()->with('success', "Tiket berhasil ditugaskan kepada {$assignee->name}.");
    }

    /**
     * Post a reply or internal note to ticket.
     */
    public function message(HelpdeskTicket $ticket, Request $request, PostTicketMessageAction $action): RedirectResponse
    {
        $user = $request->user();
        $isHrLegal = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage')
            || $user->can('attendance.manage');

        $isOwner = ($user->employee && $ticket->employee_id === $user->employee->id)
            || $ticket->messages()->where('user_id', $user->id)->exists();
        $isAssignee = $ticket->assigned_to === $user->id;

        if (! $isHrLegal && ! $isOwner && ! $isAssignee) {
            abort(403, 'Anda tidak memiliki hak akses untuk membalas tiket ini.');
        }

        $validated = $request->validate([
            'message' => ['required', 'string', 'min:2', 'max:3000'],
            'is_internal_note' => ['nullable', 'boolean'],
        ], [
            'message.required' => 'Pesan tanggapan wajib diisi.',
        ]);

        $isInternalNote = $isHrLegal && ! empty($validated['is_internal_note']);
        $senderType = $isHrLegal ? 'hr_investigator' : 'employee';

        $action->execute($ticket, $user, [
            'message' => $validated['message'],
            'is_internal_note' => $isInternalNote,
            'sender_type' => $senderType,
        ]);

        return back()->with('success', $isInternalNote ? 'Catatan internal berhasil disimpan.' : 'Tanggapan berhasil dikirim.');
    }

    /**
     * Resolve ticket with solutions.
     */
    public function resolve(HelpdeskTicket $ticket, Request $request, ResolveTicketAction $action): RedirectResponse
    {
        $user = $request->user();
        $isHrLegal = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage')
            || $ticket->assigned_to === $user->id;

        if (! $isHrLegal) {
            abort(403, 'Hanya HR Admin atau investigator yang dapat menyelesaikan tiket.');
        }

        $validated = $request->validate([
            'resolution_notes' => ['required', 'string', 'min:5', 'max:2000'],
        ], [
            'resolution_notes.required' => 'Catatan solusi penyelesaian pengaduan wajib diisi.',
            'resolution_notes.min' => 'Catatan solusi minimal 5 karakter.',
        ]);

        $action->execute($ticket, $user, $validated['resolution_notes']);

        return back()->with('success', 'Tiket pengaduan telah diselesaikan.');
    }

    /**
     * Close resolved ticket.
     */
    public function close(HelpdeskTicket $ticket, Request $request, CloseTicketAction $action): RedirectResponse
    {
        $user = $request->user();
        $isHrLegal = $user->hasRole(['super_admin', 'hr_admin'])
            || $user->can('hr.manage')
            || $ticket->assigned_to === $user->id;
        $isOwner = ($user->employee && $ticket->employee_id === $user->employee->id);

        if (! $isHrLegal && ! $isOwner) {
            abort(403, 'Anda tidak memiliki hak untuk menutup tiket ini.');
        }

        $action->execute($ticket, $user);

        return back()->with('success', 'Tiket pengaduan telah ditutup resmi.');
    }

    /**
     * Transform HelpdeskTicket model into structured array.
     *
     * @return array<string, mixed>
     */
    private function transformTicket(HelpdeskTicket $t, bool $showSensitive = false): array
    {
        $reporterDisplay = $t->is_anonymous
            ? ($showSensitive ? ($t->reporter_name_alias.' (Anonim)') : 'Pelapor Anonim / Rahasia')
            : ($t->employee?->full_name ?? $t->reporter_name_alias ?? 'Karyawan');

        return [
            'id' => $t->id,
            'uuid' => $t->uuid,
            'ticket_number' => $t->ticket_number,
            'is_anonymous' => $t->is_anonymous,
            'reporter_display' => $reporterDisplay,
            'department' => $t->is_anonymous ? '-' : ($t->employee?->department?->name ?? '-'),
            'category' => $t->category->value,
            'category_label' => $t->category->label(),
            'category_color' => $t->category->badgeColor(),
            'is_whistleblowing' => $t->isWhistleblowerCase(),
            'priority' => $t->priority->value,
            'priority_label' => $t->priority->label(),
            'priority_color' => $t->priority->color(),
            'status' => $t->status->value,
            'status_label' => $t->status->label(),
            'status_color' => $t->status->color(),
            'subject' => $t->subject,
            'description' => $t->description,
            'sla_due_at' => $t->sla_due_at?->translatedFormat('d M Y H:i'),
            'is_overdue' => $t->isOverdue(),
            'assigned_to_name' => $t->assignee?->name,
            'assigned_to_id' => $t->assigned_to,
            'resolved_by_name' => $t->resolvedBy?->name,
            'resolved_at' => $t->resolved_at?->translatedFormat('d M Y H:i'),
            'resolution_notes' => $t->resolution_notes,
            'closed_by_name' => $t->closedBy?->name,
            'closed_at' => $t->closed_at?->translatedFormat('d M Y H:i'),
            'created_at' => $t->created_at->translatedFormat('d M Y H:i'),
        ];
    }
}
