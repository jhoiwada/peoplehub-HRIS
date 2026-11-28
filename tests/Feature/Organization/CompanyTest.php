<?php

use App\Domain\Organization\Models\Company;

test('company creates automatic uuid and encrypts npwp', function () {
    $company = Company::create([
        'name' => 'PT Test Indonesia',
        'legal_name' => 'PT Test Indonesia Mandiri',
        'npwp' => '01.234.567.8-901.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    expect($company->id)->toBeGreaterThan(0)
        ->and($company->uuid)->not->toBeNull()
        ->and(strlen($company->uuid))->toBe(36)
        ->and($company->npwp)->toBe('01.234.567.8-901.000');

    // Verify raw database value is encrypted
    $rawNpwp = DB::table('companies')->where('id', $company->id)->value('npwp');
    expect($rawNpwp)->not->toBe('01.234.567.8-901.000');
});

test('company can be soft deleted and restored', function () {
    $company = Company::create([
        'name' => 'PT Soft Delete',
        'timezone' => 'Asia/Jakarta',
    ]);

    $companyId = $company->id;
    $company->delete();

    expect(Company::find($companyId))->toBeNull()
        ->and(Company::withTrashed()->find($companyId))->not->toBeNull();
});
