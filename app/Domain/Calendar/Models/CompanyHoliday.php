<?php

namespace App\Domain\Calendar\Models;

use App\Domain\Calendar\Enums\HolidayType;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CompanyHoliday extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'holiday_date',
        'type',
        'description',
        'is_recurring',
    ];

    protected $casts = [
        'holiday_date' => 'date',
        'type' => HolidayType::class,
        'is_recurring' => 'boolean',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
