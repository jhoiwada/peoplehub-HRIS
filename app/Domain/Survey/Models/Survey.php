<?php

declare(strict_types=1);

namespace App\Domain\Survey\Models;

use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Enums\SurveyType;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Survey extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $table = 'surveys';

    protected $fillable = [
        'title',
        'type',
        'description',
        'is_anonymous',
        'target_audience',
        'target_id',
        'start_date',
        'end_date',
        'status',
        'created_by',
    ];

    protected $casts = [
        'type' => SurveyType::class,
        'status' => SurveyStatus::class,
        'is_anonymous' => 'boolean',
        'start_date' => 'date',
        'end_date' => 'date',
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

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(SurveyQuestion::class, 'survey_id')->orderBy('order_index', 'asc');
    }

    public function responses(): HasMany
    {
        return $this->hasMany(SurveyResponse::class, 'survey_id');
    }

    /**
     * Check if survey is currently active and open for submission.
     */
    public function isActive(): bool
    {
        if ($this->status !== SurveyStatus::PUBLISHED) {
            return false;
        }

        $today = CarbonImmutable::today();

        return $today->gte($this->start_date) && $today->lte($this->end_date);
    }
}
