<?php

namespace App\Domain\Audit\Models;

use Spatie\Activitylog\Models\Activity as BaseActivity;
use Illuminate\Database\Eloquent\Builder;

class AuditActivity extends BaseActivity
{
    public function getIpAddress(): ?string
    {
        return $this->getExtraProperty('ip');
    }

    public function getUserAgent(): ?string
    {
        return $this->getExtraProperty('user_agent');
    }

    public function getSeverity(): string
    {
        return $this->getExtraProperty('severity', 'info');
    }

    public function getDiff(): array
    {
        $properties = $this->properties ?? collect();
        $attributes = $properties->get('attributes', []);
        $old = $properties->get('old', []);

        $allKeys = array_unique(array_merge(array_keys($attributes), array_keys($old)));
        $diff = [];

        foreach ($allKeys as $key) {
            // Mask sensitive fields if any slipped in
            if (in_array(strtolower($key), ['password', 'remember_token', 'token'])) {
                continue;
            }

            $diff[$key] = [
                'old' => $old[$key] ?? null,
                'new' => $attributes[$key] ?? null,
            ];
        }

        return $diff;
    }

    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['log_name'] ?? null, function (Builder $q, $logName) {
                $q->where('log_name', $logName);
            })
            ->when($filters['event'] ?? null, function (Builder $q, $event) {
                $q->where('event', $event);
            })
            ->when($filters['severity'] ?? null, function (Builder $q, $severity) {
                $q->whereJsonContains('properties->severity', $severity);
            })
            ->when($filters['search'] ?? null, function (Builder $q, $search) {
                $q->where(function (Builder $sub) use ($search) {
                    $sub->where('description', 'like', "%{$search}%")
                        ->orWhere('properties->ip', 'like', "%{$search}%");
                });
            })
            ->when($filters['start_date'] ?? null, function (Builder $q, $startDate) {
                $q->whereDate('created_at', '>=', $startDate);
            })
            ->when($filters['end_date'] ?? null, function (Builder $q, $endDate) {
                $q->whereDate('created_at', '<=', $endDate);
            });
    }
}
