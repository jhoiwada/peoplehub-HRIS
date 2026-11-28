<?php

declare(strict_types=1);

namespace App\Domain\Employee\Support;

class BlindIndex
{
    /**
     * Generate an HMAC-SHA256 blind index hash for exact matching on encrypted fields.
     */
    public static function generate(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        // Normalize: remove non-alphanumeric characters and lowercase
        $normalized = strtolower((string) preg_replace('/[^a-zA-Z0-9]/', '', $value));

        if ($normalized === '') {
            return null;
        }

        $key = (string) (config('peoplehub.pii_hash_key') ?: config('app.key'));

        return hash_hmac('sha256', $normalized, $key);
    }
}
