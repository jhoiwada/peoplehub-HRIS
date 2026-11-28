# PeopleHub: Security & Privacy Guidelines

Aplikasi ini menyimpan data pribadi dan keuangan karyawan. Anggap **semua data karyawan sebagai sensitif** secara default. Dokumen ini adalah panduan teknis, bukan nasihat hukum; konfirmasi kepatuhan UU PDP (UU No. 27 Tahun 2022) dengan penasihat hukum/DPO.

## 1. Klasifikasi Data

| Level | Contoh | Perlakuan |
|---|---|---|
| **Sangat sensitif** | Gaji, slip gaji, NIK KTP, NPWP, rekening bank, nomor BPJS, data kesehatan (surat dokter), data keluarga | Enkripsi kolom/file, akses minimum, audit setiap akses & perubahan, jangan masuk log |
| **Sensitif** | Alamat, tgl lahir, telepon pribadi, riwayat karir, penilaian kinerja | RBAC ketat, audit perubahan |
| **Internal** | Nama, jabatan, departemen, email kerja | Terlihat sesama karyawan sesuai kebijakan |
| **Publik** | Pengumuman umum | Tidak ada pembatasan khusus |

## 2. Autentikasi

- Password di-hash (bcrypt/argon2 bawaan Laravel). Minimal 10 karakter; cek terhadap password bocor (`Password::min(10)->uncompromised()`).
- **2FA (TOTP) wajib** untuk `super_admin`, `hr_admin`, `payroll_officer`; opsional bagi lainnya.
- **Rate limiting** login (mis. 5 percobaan/menit per email+IP), lock sementara setelah gagal berulang.
- Session: `secure`, `http_only`, `same_site=lax`, regenerate ID saat login, timeout idle (mis. 30 menit untuk admin), logout menghapus session.
- Reset password: token sekali pakai, kedaluwarsa singkat, tidak mengungkap apakah email terdaftar.
- Akun karyawan resign dinonaktifkan **di hari yang sama** (`is_active=false`, revoke session & token).
- Tidak ada akun/password default di production. Seeder hanya untuk local/staging.

## 3. Otorisasi (RBAC)

- Cek di **backend** lewat Policy/Gate pada setiap controller action dan setiap endpoint API. Menyembunyikan tombol di React **bukan** kontrol keamanan.
- Prinsip **least privilege**: role default tanpa akses; permission ditambah sesuai kebutuhan.
- Hindari **IDOR**: scope query ke user/company (`$user->employee->leaveRequests()`), jangan hanya `find($id)`. Gunakan UUID di URL dan tetap cek policy.
- Aturan visibilitas data:
  - Karyawan: hanya data diri sendiri.
  - Manager: data bawahannya (rekursif sesuai kebijakan), **tanpa** data gaji kecuali permission khusus.
  - HR Admin: data karyawan, **tanpa** akses payroll kecuali diberi.
  - Payroll Officer: payroll; akses gaji tercatat.
  - Super Admin: konfigurasi; akses data sensitif tetap tercatat.
- Multi-company: global scope `company_id` + test otomatis bahwa user company A tidak bisa membaca company B.
- Aksi sensitif (export massal, lihat gaji orang lain, ubah rekening, lock payroll) memerlukan permission khusus dan masuk audit log; pertimbangkan konfirmasi ulang password.

## 4. Perlindungan Data

**Enkripsi saat transit:** HTTPS wajib (HSTS), TLS modern, redirect HTTP→HTTPS. Koneksi DB/Redis/S3 terenkripsi bila lintas jaringan.

**Enkripsi saat disimpan:**
- Kolom sensitif memakai cast `encrypted` Laravel (`national_id`, `tax_id`, `bank_account_no`, `bpjs_*`, 2FA secret).
- Pencarian/unik pada kolom terenkripsi lewat **blind index** (`HMAC-SHA256` + secret terpisah), bukan menyimpan plaintext.
- `APP_KEY` dan secret hash dikelola di secret manager; rotasi terencana (siapkan prosedur re-encrypt).
- Disk/volume DB & backup terenkripsi (at-rest encryption dari provider).

**File:**
- Simpan dokumen di disk **private** (bukan `public/`). Akses lewat controller yang cek policy, atau **signed temporary URL**.
- Validasi upload: whitelist MIME + ekstensi, batas ukuran, nama file di-generate (UUID), pindai malware bila memungkinkan; jangan eksekusi file upload.
- Slip gaji PDF: privat, hanya pemilik + payroll officer; opsional proteksi password PDF.

**Minimisasi data:** kirim ke React hanya field yang dibutuhkan halaman (pakai Data/Resource class, **bukan** `$model->toArray()`). Props Inertia terlihat di browser.

**Masking:** tampilkan NIK/rekening ter-mask (`3201••••••••0001`) kecuali pengguna berwenang membuka penuh (dan aksi itu di-log).

## 5. Keamanan Aplikasi (OWASP)

| Risiko | Mitigasi |
|---|---|
| SQL Injection | Eloquent/Query Builder dengan binding; larangan raw query dengan input langsung |
| XSS | React escape default; **jangan** `dangerouslySetInnerHTML` dengan input user; sanitasi bila HTML wajib; CSP |
| CSRF | Token CSRF Laravel (Inertia mengurus otomatis); cookie SameSite |
| Mass assignment | `$fillable` eksplisit / `validated()` saja; jangan `$request->all()` |
| IDOR / Broken access | Policy + scoping (bagian 3) |
| File upload | Bagian 4 |
| SSRF/Open redirect | Validasi URL; whitelist redirect |
| Brute force | Rate limit login, 2FA, lockout |
| Dependency vuln | `composer audit` & `npm audit` di CI; Dependabot/Renovate; update berkala |
| Info disclosure | `APP_DEBUG=false` di production; error generik ke user; tidak ada stack trace |
| Clickjacking & header | Header di bawah |

**Security headers:** `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (atau `frame-ancestors`), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (izinkan geolocation/camera hanya untuk halaman absen).

**Rate limiting:** login, reset password, clock-in, dan endpoint API; throttle per user + IP.

## 6. Keamanan Fitur Spesifik

- **Absensi:** validasi lokasi **di server** (Haversine terhadap `office_locations`); catat IP, user agent, akurasi GPS; tandai anomali (lokasi mustahil, banyak akun satu perangkat). Waktu clock-in memakai **waktu server**, bukan waktu dari client.
- **Payroll:** periode `locked` immutable; setiap perhitungan menyimpan snapshot & versi aturan; perubahan komponen gaji tercatat; pemisahan tugas (yang menghitung ≠ yang menyetujui bila memungkinkan).
- **Approval:** approver divalidasi di server pada setiap aksi (bukan dari input client); `approval_actions` append-only; pemohon tidak boleh meng-approve pengajuannya sendiri.
- **Import Excel:** validasi per baris, batas ukuran, jalankan via queue, hindari formula injection (awali `=`,`+`,`-`,`@` saat export CSV/Excel).

## 7. Audit Log & Monitoring

- Catat (spatie/activitylog): login/logout, gagal login, perubahan data karyawan, perubahan gaji/rekening, ubah role/permission, akses dokumen sensitif, export, aksi approval, lock payroll.
- Simpan: siapa, kapan, apa, nilai sebelum/sesudah (kecuali kolom terenkripsi: catat bahwa berubah, bukan nilainya), IP.
- Audit log **tidak boleh diedit/dihapus** oleh aplikasi; retensi sesuai kebijakan.
- **Jangan log** password, token, NIK, gaji, atau isi dokumen. Pakai log context yang sudah disanitasi.
- Pantau: lonjakan gagal login, akses di luar jam kerja, export massal. Kirim alert ke admin; integrasikan error tracking (mis. Sentry) dengan scrubbing data pribadi.

## 8. Kepatuhan UU PDP (checklist praktis)

- [ ] Tujuan & dasar pemrosesan data karyawan terdokumentasi (kontrak kerja/persetujuan/kewajiban hukum).
- [ ] Pemberitahuan privasi (privacy notice) tersedia bagi karyawan.
- [ ] Hak subjek data didukung: akses, koreksi, (batas) penghapusan, portabilitas, lewat proses yang jelas.
- [ ] Kebijakan **retensi**: berapa lama data mantan karyawan disimpan, lalu dihapus/anonimkan (selaraskan dengan kewajiban pajak/ketenagakerjaan).
- [ ] Perjanjian dengan vendor/prosesor (cloud, email, WhatsApp gateway).
- [ ] Penunjukan penanggung jawab/DPO bila diwajibkan.
- [ ] **Prosedur insiden kebocoran data** dan pemberitahuan ke subjek data/otoritas dalam batas waktu yang ditetapkan regulasi.
- [ ] Residensi data & transfer lintas negara dievaluasi (lokasi hosting, layanan pihak ketiga).
- [ ] Penilaian dampak (DPIA) untuk pemrosesan berisiko tinggi.

## 9. Infrastruktur & Operasional

- Pisahkan environment: local, staging, production. **Data production asli tidak boleh dipakai di local/staging** (gunakan data anonim/dummy).
- Secret hanya di environment/secret manager; `.env` tidak masuk git; rotasi saat ada kebocoran atau orang keluar tim.
- Firewall: DB & Redis tidak terbuka ke publik; SSH hanya key-based; akses admin server via VPN/bastion.
- **Backup** harian terenkripsi, disimpan terpisah (off-site), **uji restore** berkala; tentukan RPO/RTO.
- Patch OS, PHP, dependency secara rutin.
- WAF/proteksi DDoS di depan aplikasi (Cloudflare atau setara) bila memungkinkan.
- Akses admin/DB production dibatasi, tercatat, dan dicabut saat tidak diperlukan.

## 10. Secure Development

- Code review wajib; PR yang menyentuh auth, payroll, atau data sensitif butuh reviewer kedua.
- CI: Pest/PHPUnit, PHPStan/Larastan, Pint, `composer audit`, `npm audit`, ESLint, tsc.
- **Test keamanan otomatis:** user biasa tidak bisa akses route admin; user A tidak bisa akses data user B; manager tidak bisa lihat gaji; company A ≠ company B.
- Penetration test / review keamanan sebelum go-live dan setelah perubahan besar.
- Larangan: hardcode credential, `dd()`/`dump()` tersisa, `APP_DEBUG=true` di production, menonaktifkan CSRF/policy "sementara".

## 11. Checklist Sebelum Go-Live

- [ ] `APP_DEBUG=false`, `APP_ENV=production`, HTTPS + HSTS aktif
- [ ] 2FA aktif untuk peran privileged
- [ ] Semua route/aksi dilindungi Policy; test otorisasi lulus
- [ ] Kolom sensitif terenkripsi; file privat
- [ ] Rate limit & security headers terpasang
- [ ] Audit log aktif dan terverifikasi
- [ ] Backup berjalan + restore teruji
- [ ] Dependency audit bersih (tanpa vuln kritis)
- [ ] Akun default dihapus; secret dirotasi
- [ ] Prosedur insiden & kontak darurat terdokumentasi
- [ ] Review UU PDP oleh pihak berwenang
