<?php

namespace App\Domain\Calendar\Actions;

use App\Domain\Calendar\Enums\HolidayType;
use App\Domain\Calendar\Models\CompanyHoliday;
use Carbon\CarbonImmutable;

class SeedNationalHolidaysAction
{
    public function execute(?int $companyId = null, int $year = 2026): int
    {
        $holidays = [
            // Tahun 2026
            ['name' => 'Tahun Baru 2026 Masehi', 'date' => "{$year}-01-01", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => "Isra Mi'raj Nabi Muhammad SAW", 'date' => "{$year}-02-17", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Tahun Baru Imlek 2577 Kongzili', 'date' => "{$year}-02-18", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Cuti Bersama Hari Raya Idul Fitri', 'date' => "{$year}-03-20", 'type' => HolidayType::COLLECTIVE_LEAVE],
            ['name' => 'Hari Raya Idul Fitri 1447 H (Hari Pertama)', 'date' => "{$year}-03-21", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Raya Idul Fitri 1447 H (Hari Kedua)', 'date' => "{$year}-03-22", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Cuti Bersama Hari Raya Idul Fitri', 'date' => "{$year}-03-23", 'type' => HolidayType::COLLECTIVE_LEAVE],
            ['name' => 'Hari Suci Nyepi Tahun Baru Saka 1948', 'date' => "{$year}-03-24", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Wafat Yesus Kristus', 'date' => "{$year}-04-03", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Buruh Internasional', 'date' => "{$year}-05-01", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Kenaikan Yesus Kristus', 'date' => "{$year}-05-14", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Raya Waisak 2570 BE', 'date' => "{$year}-05-27", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Raya Idul Adha 1447 H', 'date' => "{$year}-05-28", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Lahir Pancasila', 'date' => "{$year}-06-01", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Tahun Baru Islam 1448 H', 'date' => "{$year}-06-16", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Kemerdekaan Republik Indonesia Ke-81', 'date' => "{$year}-08-17", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Maulid Nabi Muhammad SAW', 'date' => "{$year}-08-25", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Hari Raya Natal', 'date' => "{$year}-12-25", 'type' => HolidayType::NATIONAL_HOLIDAY],
            ['name' => 'Cuti Bersama Hari Raya Natal', 'date' => "{$year}-12-26", 'type' => HolidayType::COLLECTIVE_LEAVE],
        ];

        $insertedCount = 0;
        foreach ($holidays as $item) {
            $existing = CompanyHoliday::whereDate('holiday_date', $item['date'])
                ->where('name', $item['name'])
                ->first();

            if (! $existing) {
                CompanyHoliday::create([
                    'company_id' => $companyId,
                    'name' => $item['name'],
                    'holiday_date' => $item['date'],
                    'type' => $item['type'],
                    'description' => "Hari libur resmi nasional sesuai ketetapan SKB 3 Menteri.",
                    'is_recurring' => false,
                ]);
                $insertedCount++;
            }
        }

        return $insertedCount;
    }
}
