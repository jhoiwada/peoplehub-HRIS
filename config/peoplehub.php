<?php

return [
    /*
    |--------------------------------------------------------------------------
    | PII Blind Index Key
    |--------------------------------------------------------------------------
    | Secret key used for HMAC-SHA256 blind indexing on sensitive PII columns
    | (such as NIK KTP and NPWP) for exact searches without decrypting.
    */
    'pii_hash_key' => env('PII_HASH_KEY') ?: env('APP_KEY'),

    /*
    |--------------------------------------------------------------------------
    | Public Self-Registration Toggle
    |--------------------------------------------------------------------------
    | Disabled by default for corporate HRIS & demo showcase so only HR/Seeders
    | provision employee-linked accounts.
    */
    'allow_registration' => (bool) env('PEOPLEHUB_ALLOW_REGISTRATION', false),
];
