<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Actions;

use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Models\User;

class AssignTicketAction
{
    /**
     * Assign ticket to an HR Specialist / Investigator.
     */
    public function execute(HelpdeskTicket $ticket, User $assignee, User $actor): HelpdeskTicket
    {
        $newStatus = $ticket->status === TicketStatus::SUBMITTED
            ? TicketStatus::ASSIGNED
            : $ticket->status;

        $ticket->update([
            'assigned_to' => $assignee->id,
            'status' => $newStatus,
        ]);

        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $actor->id,
            'sender_type' => 'system',
            'sender_name' => 'Sistem Helpdesk',
            'message' => "Tiket ditugaskan kepada investigator {$assignee->name} untuk proses penanganan.",
            'is_internal_note' => false,
        ]);

        return $ticket->fresh();
    }
}
