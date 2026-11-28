<?php

declare(strict_types=1);

namespace App\Domain\Employee\Models;

use App\Domain\Employee\Enums\HistoryType;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'type',
        'effective_date',
        'from_json',
        'to_json',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'type' => HistoryType::class,
            'effective_date' => 'date',
            'from_json' => 'array',
            'to_json' => 'array',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
