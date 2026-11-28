<?php

declare(strict_types=1);

namespace App\Domain\Checklist\Models;

use App\Domain\Checklist\Enums\ChecklistType;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChecklistTemplate extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'type',
        'category',
        'title',
        'description',
        'is_required',
        'default_role',
        'order',
        'is_active',
    ];

    protected $casts = [
        'type' => ChecklistType::class,
        'is_required' => 'boolean',
        'is_active' => 'boolean',
        'order' => 'integer',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
