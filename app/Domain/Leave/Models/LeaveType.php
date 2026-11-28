<?php

declare(strict_types=1);

namespace App\Domain\Leave\Models;

use App\Domain\Organization\Models\Company;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LeaveType extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'code',
        'name',
        'days_allowed',
        'is_paid',
        'requires_attachment',
        'deducts_annual_balance',
        'is_active',
    ];

    protected $casts = [
        'days_allowed' => 'integer',
        'is_paid' => 'boolean',
        'requires_attachment' => 'boolean',
        'deducts_annual_balance' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function balances(): HasMany
    {
        return $this->hasMany(LeaveBalance::class);
    }

    public function requests(): HasMany
    {
        return $this->hasMany(LeaveRequest::class);
    }
}
