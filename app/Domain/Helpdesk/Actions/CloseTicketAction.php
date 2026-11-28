<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Actions;

use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Models\User;
use Carbon\CarbonImmutable;

class CloseTicketAction
{
    /**
     * Formally close a ticket after resolution.
     */
    public function execute(HelpdeskTicket $ticket, User $closer): HelpdeskTicket
    {
        $ticket->update([
            'status' => TicketStatus::CLOSED,
            'closed_by' => $closer->id,
            'closed_at' => CarbonImmutable::now(),
        ]);

        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $closer->id,
            'sender_type' => 'system',
            'sender_name' => 'Sistem Helpdesk',
            'message' => "Tiket telah ditutup resmi oleh {$closer->name}.",
            'is_internal_note' => false,
        ]);

        return $ticket->fresh();
    }
}
