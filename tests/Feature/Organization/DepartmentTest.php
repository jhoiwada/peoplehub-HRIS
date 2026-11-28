<?php

use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Department Tester',
        'timezone' => 'Asia/Jakarta',
    ]);
});

test('department supports hierarchical parent and sub-departments', function () {
    $parent = Department::create([
        'company_id' => $this->company->id,
        'code' => 'HQ-OPS',
        'name' => 'Operations Division',
    ]);

    $child1 = Department::create([
        'company_id' => $this->company->id,
        'parent_id' => $parent->id,
        'code' => 'LOG',
        'name' => 'Logistics Department',
    ]);

    $child2 = Department::create([
        'company_id' => $this->company->id,
        'parent_id' => $parent->id,
        'code' => 'PROC',
        'name' => 'Procurement Department',
    ]);

    expect($parent->children)->toHaveCount(2)
        ->and($child1->parent->id)->toBe($parent->id)
        ->and($child2->parent->id)->toBe($parent->id);
});
