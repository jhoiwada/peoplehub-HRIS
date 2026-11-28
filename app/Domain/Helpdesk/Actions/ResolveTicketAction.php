<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Actions;

use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Models\User;
use Carbon\CarbonImmutable;

class ResolveTicketAction
{
    /**
     * Resolve a ticket with official resolution notes.
     */
    public function execute(HelpdeskTicket $ticket, User $resolver, string $resolutionNotes): HelpdeskTicket
    {
        $now = CarbonImmutable::now();

        $ticket->update([
            'status' => TicketStatus::RESOLVED,
            'resolved_by' => $resolver->id,
            'resolved_at' => $now,
            'resolution_notes' => $resolutionNotes,
        ]);

        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $resolver->id,
            'sender_type' => 'hr_investigator',
            'sender_name' => $resolver->name,
            'message' => "Tiket telah diselesaikan dengan resolusi: {$resolutionNotes}",
            'is_internal_note' => false,
        ]);

        return $ticket->fresh();
    }
}
