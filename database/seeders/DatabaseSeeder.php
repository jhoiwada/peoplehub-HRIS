<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleAndPermissionSeeder::class,
            InitialOrganizationSeeder::class,
            InitialEmployeeSeeder::class,
            InitialShiftSeeder::class,
            InitialLeaveSeeder::class,
            InitialSalarySeeder::class,
            InitialReimbursementSeeder::class,
            InitialAnnouncementSeeder::class,
            ComprehensiveDummyDataSeeder::class,
        ]);
    }
}
