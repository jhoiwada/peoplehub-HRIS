# PRD: PeopleHub (All-in-One HRIS & Employee Self-Service Portal)

| | |
|---|---|
| Status | Draft v0.1 |
| Stack | Laravel + Inertia.js + React + TypeScript + MySQL/PostgreSQL |
| Target pasar | Perusahaan di Indonesia (regulasi: UU Ketenagakerjaan, PPh 21, BPJS, UU PDP) |

## Penamaan & Branding

| | |
|---|---|
| Nama produk | **PeopleHub** |
| Sisi HR/admin | PeopleHub Admin (HRIS) |
| Sisi karyawan | PeopleHub Portal (ESS) |
| Repo / package | `peoplehub` |
| `APP_NAME` | `PeopleHub` |
| Catatan | Cek ketersediaan domain, handle media sosial, dan merek dagang (PDKI) sebelum dipakai publik |

---

## 1. Latar Belakang & Masalah

Proses HR di banyak perusahaan masih tersebar di Excel, chat, dan kertas: absen, cuti, slip gaji, dan klaim. Akibatnya HR menghabiskan waktu untuk pekerjaan administratif, data tidak konsisten, approval lambat, dan karyawan harus bertanya ke HR untuk hal sederhana.

## 2. Tujuan

1. Satu sumber data kepegawaian yang akurat (single source of truth).
2. Karyawan mengurus kebutuhan dasar sendiri (cuti, absen, slip gaji) tanpa lewat HR.
3. Approval berjenjang yang transparan dan tercatat.
4. Payroll akurat, bisa diaudit, sesuai aturan Indonesia.
5. Data pribadi karyawan terlindungi (UU PDP).

### Non-Goals (di luar scope awal)
- Aplikasi mobile native (hanya mobile-web/PWA di MVP; API disiapkan).
- Rekrutmen/ATS, Learning Management, dan Performance (fase 3).
- Integrasi langsung ke e-Filing pajak/DJP dan BPJS (hanya export file).
- Multi-tenant SaaS (MVP: satu instalasi, multi-company/cabang).

## 3. Persona & Peran

| Peran | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Karyawan** | Pengguna ESS | Absen, ajukan cuti/lembur/klaim, lihat slip gaji, update data diri |
| **Manager** | Atasan langsung | Approve pengajuan tim, lihat kalender & kehadiran tim |
| **HR Admin** | Operasional HR | Kelola data karyawan, jadwal, cuti, laporan |
| **Payroll Officer** | Staf penggajian | Jalankan payroll, kelola komponen gaji, export |
| **Super Admin** | IT/pemilik sistem | Konfigurasi, role, audit log, integrasi |

## 4. Fase & Prioritas

| Fase | Cakupan |
|---|---|
| **MVP (Fase 1)** | Auth & RBAC, Core HR, Struktur Organisasi, Absensi, Cuti & Izin, Approval Engine, ESS dasar, Slip gaji (input/generate sederhana), Pengumuman |
| **Fase 2** | Payroll penuh (PPh 21 TER, BPJS, lembur, THR), Reimbursement, Lembur, Shift lanjutan, Laporan |
| **Fase 3** | Performance (KPI/OKR), Rekrutmen, Learning, Analitik lanjutan, Mobile app |

## 5. Kebutuhan Fungsional

Prioritas: **P0** wajib MVP, **P1** fase 2, **P2** fase 3.

### 5.1 Autentikasi & Akses
| ID | Kebutuhan | Prio |
|---|---|---|
| AUTH-01 | Login email + password, reset password via email | P0 |
| AUTH-02 | 2FA (TOTP) opsional untuk semua, wajib untuk HR/Payroll/Super Admin | P0 |
| AUTH-03 | RBAC berbasis role & permission, dapat dikonfigurasi | P0 |
| AUTH-04 | Pembatasan percobaan login & lock sementara | P0 |
| AUTH-05 | SSO (Google/Microsoft) | P2 |

### 5.2 Core HR
| ID | Kebutuhan | Prio |
|---|---|---|
| HR-01 | CRUD karyawan (data pribadi, kontak, alamat, rekening, NPWP, BPJS) | P0 |
| HR-02 | Data keluarga/tanggungan (untuk PTKP) dan kontak darurat | P0 |
| HR-03 | Upload & kelola dokumen karyawan (KTP, kontrak, ijazah) | P0 |
| HR-04 | Struktur organisasi: perusahaan, cabang, departemen, jabatan, grade | P0 |
| HR-05 | Riwayat karir (mutasi, promosi, perubahan status) | P0 |
| HR-06 | Atasan langsung per karyawan (reporting line) | P0 |
| HR-07 | Import karyawan massal via Excel dengan validasi | P0 |
| HR-08 | Onboarding & offboarding checklist | P1 |
| HR-09 | Perubahan data diri oleh karyawan memerlukan approval HR (field tertentu) | P0 |

### 5.3 Absensi
| ID | Kebutuhan | Prio |
|---|---|---|
| ATT-01 | Clock in/out dari web/mobile-web | P0 |
| ATT-02 | Validasi lokasi (geofencing radius, divalidasi di server) | P0 |
| ATT-03 | Master shift & jadwal kerja per karyawan | P0 |
| ATT-04 | Rekap harian/bulanan: hadir, telat, pulang cepat, alpha | P0 |
| ATT-05 | Koreksi absensi (pengajuan + approval) | P0 |
| ATT-06 | Selfie saat absen | P1 |
| ATT-07 | Integrasi mesin fingerprint/face (import log) | P2 |

### 5.4 Cuti & Izin
| ID | Kebutuhan | Prio |
|---|---|---|
| LV-01 | Master jenis cuti dengan aturan (kuota, akrual, carry-over, perlu lampiran) | P0 |
| LV-02 | Saldo cuti per karyawan per periode | P0 |
| LV-03 | Pengajuan cuti/izin/sakit + lampiran | P0 |
| LV-04 | Hitung hari kerja efektif (kecualikan libur nasional & cuti bersama) | P0 |
| LV-05 | Kalender cuti tim | P0 |
| LV-06 | Pembatalan pengajuan (sebelum/sesudah approve) | P0 |
| LV-07 | Reset/akrual kuota otomatis via scheduler | P0 |

### 5.5 Approval Engine (generik)
| ID | Kebutuhan | Prio |
|---|---|---|
| APR-01 | Alur approval berjenjang yang dapat dikonfigurasi per tipe pengajuan | P0 |
| APR-02 | Approver: atasan langsung, atasan N tingkat, role tertentu, atau user tertentu | P0 |
| APR-03 | Aksi: approve, reject (wajib alasan), cancel oleh pemohon | P0 |
| APR-04 | Delegasi approver saat cuti/tidak tersedia | P1 |
| APR-05 | Riwayat & timeline approval tidak dapat diubah | P0 |
| APR-06 | Notifikasi ke approver berikutnya dan pemohon | P0 |

### 5.6 Payroll (Fase 2, slip sederhana di MVP)
| ID | Kebutuhan | Prio |
|---|---|---|
| PAY-01 | Komponen gaji (tetap/variabel, kena pajak/tidak, kena BPJS/tidak) | P0 (struktur), P1 (penuh) |
| PAY-02 | Slip gaji digital PDF, tersimpan privat, akses oleh pemilik | P0 |
| PAY-03 | Periode payroll dengan status: draft, calculated, approved, locked, paid | P1 |
| PAY-04 | Hitung PPh 21 (TER & akhir tahun), BPJS Kesehatan & Ketenagakerjaan | P1 |
| PAY-05 | Lembur, THR, bonus, potongan, kasbon | P1 |
| PAY-06 | Snapshot hasil hitung immutable setelah locked | P1 |
| PAY-07 | Export transfer bank, bukti potong 1721-A1, laporan BPJS | P1 |

### 5.7 Lembur & Reimbursement (Fase 2)
| ID | Kebutuhan | Prio |
|---|---|---|
| OT-01 | Pengajuan lembur + approval + masuk ke payroll | P1 |
| RMB-01 | Klaim (medis, transport, dinas) + bukti + approval + masuk payroll | P1 |

### 5.8 ESS Portal
| ID | Kebutuhan | Prio |
|---|---|---|
| ESS-01 | Dashboard: saldo cuti, status absen hari ini, pengajuan, pengumuman | P0 |
| ESS-02 | Lihat & update profil (sesuai HR-09) | P0 |
| ESS-03 | Riwayat absensi & koreksi | P0 |
| ESS-04 | Ajukan & pantau cuti/izin | P0 |
| ESS-05 | Unduh slip gaji (proteksi) | P0 |
| ESS-06 | Direktori karyawan & struktur organisasi (data terbatas) | P0 |
| ESS-07 | Halaman approval untuk Manager | P0 |
| ESS-08 | Surat keterangan kerja (template, generate PDF) | P1 |

### 5.9 Umum
| ID | Kebutuhan | Prio |
|---|---|---|
| GEN-01 | Notifikasi in-app + email (queue) | P0 |
| GEN-02 | Pengumuman perusahaan | P0 |
| GEN-03 | Audit log semua perubahan data sensitif | P0 |
| GEN-04 | Laporan dasar + export Excel/PDF | P0 |
| GEN-05 | Notifikasi WhatsApp/push | P2 |
| GEN-06 | Dashboard analitik (headcount, turnover, absensi) | P1 |

## 6. Aturan Bisnis Penting

- Aturan cuti, lembur, dan shift **harus configurable** (tabel konfigurasi), tidak di-hardcode.
- Karyawan hanya boleh melihat data dirinya; Manager hanya data bawahannya; akses lintas data ditentukan permission.
- Pengajuan yang sudah final (approved/rejected) tidak boleh diedit; perubahan lewat pembatalan atau pengajuan baru.
- Saldo cuti berubah hanya lewat transaksi ledger (`leave_balance_transactions`), bukan edit angka langsung.
- Periode payroll yang sudah `locked` tidak dapat diubah; koreksi lewat penyesuaian di periode berikutnya.
- Semua nilai uang disimpan sebagai `DECIMAL`, dihitung dengan library desimal (bcmath), tidak boleh float.
- Zona waktu: simpan UTC, tampilkan sesuai zona waktu cabang (WIB/WITA/WIT).

## 7. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| Keamanan | Lihat `SECURITY.md`; kepatuhan UU PDP |
| Performa | Halaman utama < 2 dtk (p95) pada 5.000 karyawan; clock-in < 1 dtk |
| Ketersediaan | 99,5% pada jam kerja; backup harian, uji restore berkala |
| Skalabilitas | Mendukung 5.000 karyawan & jutaan baris log absensi (index, partisi bila perlu) |
| Auditabilitas | Perubahan data sensitif & payroll dapat ditelusuri (siapa, kapan, sebelum/sesudah) |
| Usability | Responsif (mobile-first untuk ESS), Bahasa Indonesia (siap i18n) |
| Kompatibilitas | Browser modern (2 versi terakhir Chrome, Edge, Safari, Firefox) |
| Aksesibilitas | Mengikuti praktik dasar WCAG AA (kontras, keyboard, label) |

## 8. Metrik Keberhasilan

- ≥ 90% karyawan aktif memakai ESS dalam 3 bulan pertama.
- Waktu proses cuti (ajuan → keputusan) turun ≥ 50%.
- Waktu penyiapan payroll bulanan turun ≥ 60%.
- Selisih hasil payroll sistem vs perhitungan manual = 0 pada uji paralel.
- Nol insiden kebocoran data pribadi.

## 9. Asumsi & Ketergantungan

- HR menyediakan kebijakan cuti, lembur, shift, dan struktur gaji tertulis.
- Data karyawan awal tersedia (Excel) dan dapat dibersihkan.
- Tersedia layanan email (SMTP/transaksional) dan penyimpanan file (S3/MinIO).
- Aturan pajak/BPJS dikonfirmasi konsultan pajak/HR sebelum payroll go-live.

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Perubahan regulasi pajak/BPJS | Payroll salah | Aturan di tabel konfigurasi + versi, test skenario, validasi konsultan |
| Kualitas data migrasi buruk | Data salah di sistem | Validasi import, staging, rekonsiliasi dengan HR |
| Kebijakan perusahaan sangat bervariasi | Scope creep | Konfigurasi umum dulu; kustomisasi jadi change request |
| Kebocoran data sensitif | Hukum & reputasi | Enkripsi, RBAC ketat, audit log, uji keamanan |
| Kecurangan absensi (titip absen, fake GPS) | Data kehadiran tidak valid | Validasi server, selfie, deteksi anomali (fase lanjut) |

## 11. Pertanyaan Terbuka

1. Berapa jumlah karyawan, perusahaan, dan cabang pada rilis pertama?
2. Apakah perlu multi-company dengan data terpisah penuh, atau cukup satu grup perusahaan?
3. Hosting: cloud publik, lokal/on-premise, atau data center dalam negeri?
4. Apakah sudah ada mesin absensi atau sistem payroll yang harus diintegrasikan?
5. Siapa penanggung jawab validasi aturan payroll (HR, konsultan pajak)?
6. Kebijakan retensi data karyawan yang sudah resign?
