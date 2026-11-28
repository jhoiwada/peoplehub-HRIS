<?php

declare(strict_types=1);

namespace App\Domain\Survey\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SurveyAnswer extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'survey_answers';

    protected $fillable = [
        'survey_response_id',
        'survey_question_id',
        'rating_value',
        'text_value',
        'boolean_value',
    ];

    protected $casts = [
        'rating_value' => 'integer',
        'boolean_value' => 'boolean',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function response(): BelongsTo
    {
        return $this->belongsTo(SurveyResponse::class, 'survey_response_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(SurveyQuestion::class, 'survey_question_id');
    }
}
