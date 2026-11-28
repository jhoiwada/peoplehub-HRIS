<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Actions;

use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Models\User;

class PostTicketMessageAction
{
    /**
     * Post a response message or internal investigation note on a ticket.
     *
     * @param  array<string, mixed>  $data
     */
    public function execute(HelpdeskTicket $ticket, User $user, array $data): TicketMessage
    {
        $isInternalNote = ! empty($data['is_internal_note']);
        $senderType = $data['sender_type'] ?? 'employee';

        $senderName = $user->name;
        if ($ticket->is_anonymous && $ticket->employee_id === null && $senderType === 'employee') {
            $senderName = $ticket->reporter_name_alias ?? 'Pelapor Rahasia';
        }

        $message = TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'sender_type' => $senderType,
            'sender_name' => $senderName,
            'message' => $data['message'],
            'is_internal_note' => $isInternalNote,
        ]);

        // If employee replies and status was waiting_employee, automatically move to in_investigation
        if ($senderType === 'employee' && $ticket->status === TicketStatus::WAITING_EMPLOYEE) {
            $ticket->update(['status' => TicketStatus::IN_INVESTIGATION]);
        }

        return $message;
    }
}
