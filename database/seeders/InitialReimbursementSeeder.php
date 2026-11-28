<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Organization\Models\Company;
use App\Domain\Reimbursement\Models\ReimbursementType;
use Illuminate\Database\Seeder;

class InitialReimbursementSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('name', 'PeopleHub Digital')->first();
        if (! $company) {
            return;
        }

        $types = [
            [
                'code' => 'MED',
                'name' => 'Klaim Rawat Jalan & Medis',
                'description' => 'Biaya pengobatan rawat jalan, resep dokter, obat, dan kacamata sesuai plafon.',
                'max_amount_per_claim' => 3000000,
                'requires_receipt' => true,
                'is_active' => true,
            ],
            [
                'code' => 'TRANS',
                'name' => 'Transportasi & Parkir Operasional',
                'description' => 'Biaya bensin, tol, taksi online, dan parkir untuk keperluan dinas lokal.',
                'max_amount_per_claim' => 1000000,
                'requires_receipt' => true,
                'is_active' => true,
            ],
            [
                'code' => 'TRIP',
                'name' => 'Perjalanan Dinas & Penginapan',
                'description' => 'Biaya tiket transportasi antar-kota, hotel, dan uang harian (per diem) perjalanan dinas.',
                'max_amount_per_claim' => 10000000,
                'requires_receipt' => true,
                'is_active' => true,
            ],
            [
                'code' => 'COMM',
                'name' => 'Telekomunikasi & Internet WFH',
                'description' => 'Tunjangan pulsa/paket data komunikasi klien dan internet operasional.',
                'max_amount_per_claim' => 500000,
                'requires_receipt' => true,
                'is_active' => true,
            ],
        ];

        foreach ($types as $typeData) {
            ReimbursementType::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'code' => $typeData['code'],
                ],
                $typeData
            );
        }
    }
}
