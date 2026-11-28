<?php

namespace App\Domain\Audit\Actions;

use App\Domain\Audit\Models\AuditActivity;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class RecordAuditAction
{
    private const SENSITIVE_KEYS = [
        'password',
        'password_confirmation',
        'remember_token',
        'token',
        'api_key',
        'secret',
    ];

    public function execute(
        string $logName,
        string $description,
        ?string $event = null,
        ?Model $subject = null,
        ?User $causer = null,
        array $properties = [],
        string $severity = 'info'
    ): AuditActivity {
        $causer = $causer ?? auth()->user();

        // Sanitize attributes and old values
        if (isset($properties['attributes']) && is_array($properties['attributes'])) {
            $properties['attributes'] = $this->sanitize($properties['attributes']);
        }
        if (isset($properties['old']) && is_array($properties['old'])) {
            $properties['old'] = $this->sanitize($properties['old']);
        }

        // Attach request metadata if not already specified
        if (! isset($properties['ip']) && request()) {
            $properties['ip'] = request()->ip();
        }
        if (! isset($properties['user_agent']) && request()) {
            $properties['user_agent'] = request()->userAgent();
        }
        $properties['severity'] = $severity;

        $activity = activity($logName);

        if ($subject) {
            $activity->performedOn($subject);
        }

        if ($causer) {
            $activity->causedBy($causer);
        }

        if ($event) {
            $activity->event($event);
        }

        return $activity
            ->withProperties($properties)
            ->log($description);
    }

    private function sanitize(array $data): array
    {
        $sanitized = [];
        foreach ($data as $key => $value) {
            if (in_array(strtolower($key), self::SENSITIVE_KEYS)) {
                $sanitized[$key] = '********';
            } elseif (is_array($value)) {
                $sanitized[$key] = $this->sanitize($value);
            } else {
                $sanitized[$key] = $value;
            }
        }

        return $sanitized;
    }
}
