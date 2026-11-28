<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Announcement\Enums\AnnouncementCategory;
use App\Domain\Announcement\Models\Announcement;
use App\Domain\Organization\Models\Company;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class InitialAnnouncementSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::first();
        $adminUser = User::where('email', 'admin@peoplehub.local')->first() ?? User::first();

        if (! $company || ! $adminUser) {
            return;
        }

        $now = CarbonImmutable::now();

        // 1. Kebijakan Kerja Hybrid
        Announcement::create([
            'company_id' => $company->id,
            'title' => 'Pedoman Pelaksanaan Kerja Hybrid (WFA & WFO) Kuartal IV',
            'content' => "Yth. Seluruh Karyawan PeopleHub Digital,\n\nMenindaklanjuti evaluasi produktivitas kerja tim, manajemen menetapkan pembaruan pedoman kerja hybrid sebagai berikut:\n\n1. Karyawan wajib melakukan presensi mandiri (Clock In & Clock Out) via PeopleHub ESS Portal saat bekerja dari kantor (WFO) maupun saat WFA.\n2. Jadwal WFO ditetapkan minimal 3 hari dalam seminggu sesuai kesepakatan internal masing-masing departemen.\n3. Harap memastikan koordinasi komunikasi melalui kanal kerja tetap aktif selama jam operasional kerja.\n\nKebijakan ini berlaku efektif mulai 1 Desember 2026.",
            'category' => AnnouncementCategory::POLICY,
            'is_pinned' => true,
            'published_at' => $now->subDays(2),
            'created_by' => $adminUser->id,
        ]);

        // 2. Libur Nasional & Cuti Bersama
        Announcement::create([
            'company_id' => $company->id,
            'title' => 'Jadwal Libur Nasional Hari Raya & Pengaturan Piket Kantor',
            'content' => "Diumumkan kepada seluruh rekan kerja bahwa menyongsong Hari Raya mendatang, operasional kantor akan diliburkan sesuai Surat Keputusan Bersama (SKB) 3 Menteri.\n\nBagi tim yang bertugas piket operasional / on-call support, mohon berkoordinasi dengan atasan langsung untuk pengajuan Surat Perintah Lembur (SPL) melalui menu Lembur di portal PeopleHub sebelum pelaksanaan tugas.",
            'category' => AnnouncementCategory::HOLIDAY,
            'is_pinned' => false,
            'published_at' => $now->subDays(5),
            'created_by' => $adminUser->id,
        ]);

        // 3. Gathering Perusahaan
        Announcement::create([
            'company_id' => $company->id,
            'title' => 'PeopleHub Annual Townhall & Employee Gathering 2026',
            'content' => "Halo Rekan PeopleHub!\n\nKami mengundang seluruh karyawan PeopleHub Digital untuk hadir pada acara Annual Townhall & Employee Gathering yang akan diselenggarakan di akhir bulan ini.\n\nAcara ini mencakup paparan pencapaian tahunan, sesi tanya jawab bersama jajaran direksi, serta apresiasi Employee of the Year. Informasi detail rundown dan akomodasi akan dibagikan via email kerja masing-masing.",
            'category' => AnnouncementCategory::EVENT,
            'is_pinned' => false,
            'published_at' => $now->subDays(1),
            'created_by' => $adminUser->id,
        ]);

        // 4. Informasi Pemeliharaan Server
        Announcement::create([
            'company_id' => $company->id,
            'title' => 'Pemberitahuan Pemeliharaan Server & Infrastruktur Jaringan',
            'content' => 'Tim IT Infrastruktur akan melakukan pemeliharaan rutin pada hari Sabtu mulai pukul 22.00 WIB hingga Minggu pukul 04.00 WIB. Selama rentang waktu tersebut, portal PeopleHub akan mengalami masa jeda operasional singkat (maintenance window). Mohon pastikan seluruh pengajuan telah disimpan sebelum waktu tersebut.',
            'category' => AnnouncementCategory::URGENT,
            'is_pinned' => false,
            'published_at' => $now,
            'created_by' => $adminUser->id,
        ]);
    }
}
