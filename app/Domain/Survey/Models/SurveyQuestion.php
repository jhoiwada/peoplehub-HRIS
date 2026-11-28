<?php

declare(strict_types=1);

namespace App\Domain\Survey\Models;

use App\Domain\Survey\Enums\QuestionType;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SurveyQuestion extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'survey_questions';

    protected $fillable = [
        'survey_id',
        'question_text',
        'question_type',
        'category_tag',
        'order_index',
        'is_required',
    ];

    protected $casts = [
        'question_type' => QuestionType::class,
        'order_index' => 'integer',
        'is_required' => 'boolean',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function survey(): BelongsTo
    {
        return $this->belongsTo(Survey::class, 'survey_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(SurveyAnswer::class, 'survey_question_id');
    }
}
