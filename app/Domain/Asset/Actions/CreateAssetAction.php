<?php

declare(strict_types=1);

namespace App\Domain\Asset\Actions;

use App\Domain\Asset\Enums\AssetCategory;
use App\Domain\Asset\Enums\AssetCondition;
use App\Domain\Asset\Enums\AssetStatus;
use App\Domain\Asset\Models\CompanyAsset;
use Carbon\CarbonImmutable;

class CreateAssetAction
{
    public function execute(int $companyId, array $data): CompanyAsset
    {
        $category = AssetCategory::from($data['category'] ?? 'laptop');
        $condition = AssetCondition::from($data['condition'] ?? 'good');

        $assetCode = isset($data['asset_code']) && trim($data['asset_code']) !== ''
            ? trim($data['asset_code'])
            : $this->generateAssetCode($companyId, $category);

        $purchaseDate = isset($data['purchase_date']) && trim($data['purchase_date']) !== ''
            ? CarbonImmutable::parse($data['purchase_date'])->toDateString()
            : null;

        return CompanyAsset::create([
            'company_id' => $companyId,
            'asset_code' => $assetCode,
            'name' => trim($data['name']),
            'category' => $category,
            'brand' => isset($data['brand']) ? trim($data['brand']) : null,
            'model' => isset($data['model']) ? trim($data['model']) : null,
            'serial_number' => isset($data['serial_number']) ? trim($data['serial_number']) : null,
            'purchase_date' => $purchaseDate,
            'purchase_cost' => (float) ($data['purchase_cost'] ?? 0),
            'status' => AssetStatus::AVAILABLE,
            'condition' => $condition,
            'notes' => isset($data['notes']) ? trim($data['notes']) : null,
        ]);
    }

    private function generateAssetCode(int $companyId, AssetCategory $category): string
    {
        $prefix = match ($category) {
            AssetCategory::LAPTOP => 'AST-LAP',
            AssetCategory::MONITOR => 'AST-MON',
            AssetCategory::PHONE => 'AST-PHN',
            AssetCategory::VEHICLE => 'AST-VHC',
            AssetCategory::ACCESSORY => 'AST-ACC',
            AssetCategory::OTHER => 'AST-GEN',
        };

        $count = CompanyAsset::where('company_id', $companyId)
            ->where('category', $category)
            ->count() + 1;

        return sprintf('%s-%03d', $prefix, $count);
    }
}
