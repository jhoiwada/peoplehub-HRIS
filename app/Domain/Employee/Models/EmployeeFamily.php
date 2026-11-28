<?php

declare(strict_types=1);

namespace App\Domain\Employee\Models;

use App\Domain\Employee\Enums\FamilyRelationship;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeFamily extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'name',
        'relationship',
        'birth_date',
        'is_dependent',
        'is_emergency_contact',
        'phone',
    ];

    protected function casts(): array
    {
        return [
            'relationship' => FamilyRelationship::class,
            'birth_date' => 'date',
            'is_dependent' => 'boolean',
            'is_emergency_contact' => 'boolean',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
