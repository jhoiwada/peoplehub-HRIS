<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/**
 * Perintah reset berkala database demo portofolio PeopleHub.
 * Mengembalikan seluruh 55 tabel ke kondisi data awal yang bersih dan terisi lengkap.
 */
Artisan::command('demo:reset {--force : Paksa eksekusi tanpa konfirmasi manual}', function () {
    $this->info('Memulai pemulihan data demo PeopleHub...');
    
    Artisan::call('migrate:fresh', [
        '--seed' => true,
        '--force' => true,
    ]);
    
    Artisan::call('storage:link');
    
    Artisan::call('optimize:clear');
    Artisan::call('optimize');

    $this->info('Database demo PeopleHub berhasil dipulihkan ke kondisi awal dengan 25 karyawan dan 55 tabel operasional.');
})->purpose('Mereset database PeopleHub ke kondisi data demo awal yang bersih');

// Penjadwal Tugas Rutin (Opsional untuk Server Demo Portofolio Publik)
// Buka komentar di bawah jika ingin mereset database otomatis setiap tengah malam:
// Schedule::command('demo:reset --force')->dailyAt('00:00');
