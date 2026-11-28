<?php

declare(strict_types=1);

namespace App\Domain\Announcement\Models;

use App\Domain\Announcement\Enums\AnnouncementCategory;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Announcement extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'company_id',
        'branch_id',
        'department_id',
        'title',
        'content',
        'category',
        'is_pinned',
        'published_at',
        'expires_at',
        'created_by',
    ];

    protected $casts = [
        'category' => AnnouncementCategory::class,
        'is_pinned' => 'boolean',
        'published_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Announcement $announcement) {
            if (empty($announcement->uuid)) {
                $announcement->uuid = (string) Str::uuid();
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

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reads(): HasMany
    {
        return $this->hasMany(AnnouncementRead::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        $now = CarbonImmutable::now();

        return $query->where(function (Builder $q) use ($now) {
            $q->whereNull('published_at')
                ->orWhere('published_at', '<=', $now);
        })->where(function (Builder $q) use ($now) {
            $q->whereNull('expires_at')
                ->orWhere('expires_at', '>=', $now);
        });
    }

    public function scopeForUser(Builder $query, User $user): Builder
    {
        $employee = $user->employee;

        return $query->where(function (Builder $q) use ($employee) {
            // General / all branches & departments
            $q->where(function (Builder $sub) {
                $sub->whereNull('branch_id')->whereNull('department_id');
            });

            if ($employee) {
                // If branch matches
                if ($employee->branch_id) {
                    $q->orWhere(function (Builder $sub) use ($employee) {
                        $sub->where('branch_id', $employee->branch_id)
                            ->whereNull('department_id');
                    });
                }

                // If department matches
                if ($employee->department_id) {
                    $q->orWhere(function (Builder $sub) use ($employee) {
                        $sub->whereNull('branch_id')
                            ->where('department_id', $employee->department_id);
                    });
                }

                // If both branch & department match
                if ($employee->branch_id && $employee->department_id) {
                    $q->orWhere(function (Builder $sub) use ($employee) {
                        $sub->where('branch_id', $employee->branch_id)
                            ->where('department_id', $employee->department_id);
                    });
                }
            }
        });
    }

    public function isReadBy(User $user): bool
    {
        return $this->reads()->where('user_id', $user->id)->exists();
    }
}
