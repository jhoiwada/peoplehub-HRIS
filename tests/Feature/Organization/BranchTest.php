<?php

use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\QueryException;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Branch Tester',
        'timezone' => 'Asia/Jakarta',
    ]);
});

test('branch creates automatic uuid and belongs to company', function () {
    $branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'HQ-01',
        'name' => 'Headquarters',
        'latitude' => -6.2088000,
        'longitude' => 106.8456000,
        'geofence_radius_m' => 150,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    expect($branch->uuid)->not->toBeNull()
        ->and($branch->company->id)->toBe($this->company->id)
        ->and($branch->hasCoordinates())->toBeTrue()
        ->and((int) $branch->geofence_radius_m)->toBe(150);
});

test('branch enforces unique code per company', function () {
    Branch::create([
        'company_id' => $this->company->id,
        'code' => 'DUP-01',
        'name' => 'Branch One',
    ]);

    expect(fn () => Branch::create([
        'company_id' => $this->company->id,
        'code' => 'DUP-01',
        'name' => 'Branch Duplicate',
    ]))->toThrow(QueryException::class);
});
