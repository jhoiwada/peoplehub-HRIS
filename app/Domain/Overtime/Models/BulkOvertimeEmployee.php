<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Models;

use App\Domain\Employee\Models\Employee;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BulkOvertimeEmployee extends Model
{
    use HasFactory;

    protected $fillable = [
        'bulk_overtime_order_id',
        'employee_id',
        'overtime_id',
        'notes',
        'status',
    ];

    public function bulkOrder(): BelongsTo
    {
        return $this->belongsTo(BulkOvertimeOrder::class, 'bulk_overtime_order_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function overtime(): BelongsTo
    {
        return $this->belongsTo(Overtime::class);
    }
}
