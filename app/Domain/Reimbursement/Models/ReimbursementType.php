<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Models;

use App\Domain\Organization\Models\Company;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReimbursementType extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'code',
        'name',
        'description',
        'max_amount_per_claim',
        'requires_receipt',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'max_amount_per_claim' => 'decimal:2',
            'requires_receipt' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function requests(): HasMany
    {
        return $this->hasMany(ReimbursementRequest::class);
    }
}
