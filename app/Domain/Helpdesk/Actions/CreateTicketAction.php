<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Helpdesk\Enums\TicketCategory;
use App\Domain\Helpdesk\Enums\TicketPriority;
use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Models\User;
use Carbon\CarbonImmutable;

class CreateTicketAction
{
    /**
     * Create and submit a new Helpdesk / Whistleblowing ticket.
     *
     * @param  array<string, mixed>  $data
     */
    public function execute(?Employee $employee, array $data, ?User $user = null): HelpdeskTicket
    {
        $category = $data['category'] instanceof TicketCategory
            ? $data['category']
            : TicketCategory::from($data['category']);

        $priority = isset($data['priority'])
            ? ($data['priority'] instanceof TicketPriority ? $data['priority'] : TicketPriority::from($data['priority']))
            : TicketPriority::MEDIUM;

        $isAnonymous = ! empty($data['is_anonymous']);
        $now = CarbonImmutable::now();
        $year = $now->year;

        // Determine prefix: WBS for anonymous / whistleblowing, TKT for general helpdesk
        $prefix = ($isAnonymous || $category->isWhistleblowing()) ? 'WBS' : 'TKT';

        $count = HelpdeskTicket::whereYear('created_at', $year)
            ->where('ticket_number', 'like', "{$prefix}-{$year}-%")
            ->count() + 1;

        $sequence = str_pad((string) $count, 3, '0', STR_PAD_LEFT);
        $ticketNumber = "{$prefix}-{$year}-{$sequence}";

        $slaHours = $priority->slaHours();
        $slaDueAt = $now->addHours($slaHours);

        $reporterAlias = $isAnonymous
            ? ($data['reporter_name_alias'] ?? 'Pelapor Rahasia')
            : ($employee?->full_name ?? $user?->name ?? 'Karyawan');

        $ticket = HelpdeskTicket::create([
            'ticket_number' => $ticketNumber,
            'employee_id' => $isAnonymous ? null : $employee?->id,
            'is_anonymous' => $isAnonymous,
            'reporter_name_alias' => $reporterAlias,
            'category' => $category,
            'priority' => $priority,
            'status' => TicketStatus::SUBMITTED,
            'subject' => $data['subject'],
            'description' => $data['description'],
            'sla_due_at' => $slaDueAt,
        ]);

        // Create initial opening message
        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $isAnonymous ? null : $user?->id,
            'sender_type' => 'employee',
            'sender_name' => $reporterAlias,
            'message' => $data['description'],
            'is_internal_note' => false,
        ]);

        return $ticket->fresh();
    }
}
