<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Models;

use App\Domain\Employee\Models\Employee;
use App\Domain\Helpdesk\Enums\TicketCategory;
use App\Domain\Helpdesk\Enums\TicketPriority;
use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class HelpdeskTicket extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $table = 'helpdesk_tickets';

    protected $fillable = [
        'ticket_number',
        'employee_id',
        'is_anonymous',
        'reporter_name_alias',
        'category',
        'priority',
        'status',
        'subject',
        'description',
        'sla_due_at',
        'assigned_to',
        'resolved_at',
        'resolved_by',
        'resolution_notes',
        'closed_at',
        'closed_by',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
        'category' => TicketCategory::class,
        'priority' => TicketPriority::class,
        'status' => TicketStatus::class,
        'sla_due_at' => 'datetime',
        'resolved_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    /**
     * Get the columns that should receive a unique identifier.
     *
     * @return array<int, string>
     */
    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    /**
     * Get unique identifier for route model binding.
     */
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function resolvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(TicketMessage::class, 'ticket_id')->orderBy('created_at', 'asc');
    }

    /**
     * Check if this ticket is an anonymous whistleblowing report.
     */
    public function isWhistleblowerCase(): bool
    {
        return $this->is_anonymous || $this->category->isWhistleblowing();
    }

    /**
     * Check if ticket has exceeded SLA deadline without resolution.
     */
    public function isOverdue(): bool
    {
        if (in_array($this->status, [TicketStatus::RESOLVED, TicketStatus::CLOSED, TicketStatus::REJECTED], true)) {
            return false;
        }

        return $this->sla_due_at !== null && $this->sla_due_at->isPast();
    }
}
