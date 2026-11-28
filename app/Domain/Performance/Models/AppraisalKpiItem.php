<?php

declare(strict_types=1);

namespace App\Domain\Performance\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class AppraisalKpiItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'appraisal_id',
        'title',
        'description',
        'weight',
        'target',
        'achievement',
        'self_rating',
        'manager_rating',
        'comments',
    ];

    protected $casts = [
        'weight' => 'integer',
        'self_rating' => 'integer',
        'manager_rating' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
        });
    }

    public function appraisal(): BelongsTo
    {
        return $this->belongsTo(PerformanceAppraisal::class, 'appraisal_id');
    }
}
