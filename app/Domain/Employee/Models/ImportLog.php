<?php

declare(strict_types=1);

namespace App\Domain\Employee\Models;

use App\Domain\Employee\Enums\ImportStatus;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class ImportLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'company_id',
        'imported_by',
        'filename',
        'file_path',
        'total_rows',
        'successful_rows',
        'failed_rows',
        'status',
        'errors_json',
    ];

    protected $casts = [
        'status' => ImportStatus::class,
        'errors_json' => 'array',
        'total_rows' => 'integer',
        'successful_rows' => 'integer',
        'failed_rows' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (ImportLog $log) {
            if (empty($log->uuid)) {
                $log->uuid = (string) Str::uuid();
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'imported_by');
    }
}
