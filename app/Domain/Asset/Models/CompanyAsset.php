<?php

declare(strict_types=1);

namespace App\Domain\Asset\Models;

use App\Domain\Asset\Enums\AssetCategory;
use App\Domain\Asset\Enums\AssetCondition;
use App\Domain\Asset\Enums\AssetStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class CompanyAsset extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'asset_code',
        'name',
        'category',
        'brand',
        'model',
        'serial_number',
        'purchase_date',
        'purchase_cost',
        'status',
        'current_employee_id',
        'assigned_date',
        'condition',
        'notes',
    ];

    protected $casts = [
        'category' => AssetCategory::class,
        'status' => AssetStatus::class,
        'condition' => AssetCondition::class,
        'purchase_date' => 'date',
        'assigned_date' => 'date',
        'purchase_cost' => 'float',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
        });
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function currentHolder(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'current_employee_id');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(AssetAssignment::class, 'asset_id')->orderByDesc('assigned_date');
    }
}
