# CLAUDE.md

Proyek: **PeopleHub**, HRIS & Employee Self-Service (ESS) Portal untuk perusahaan di Indonesia.
Stack: Laravel + Inertia.js + React + TypeScript + Tailwind + shadcn/ui, MySQL/PostgreSQL, Redis (queue/cache), Pest.

## Baca dulu sesuai tugas
- Kebutuhan & scope: `docs/PRD.md`
- Tabel & relasi: `docs/DATABASE.md`
- Aturan keamanan & data pribadi: `docs/SECURITY.md`
- Konvensi kode lengkap: `docs/CONVENTIONS.md`

## Perintah
```bash
composer install && npm install
php artisan migrate --seed
composer dev                      # server + queue + vite (sesuaikan dengan script proyek)
php artisan test                  # Pest
./vendor/bin/pint                 # format PHP
./vendor/bin/phpstan analyse      # static analysis
npm run lint && npm run types     # ESLint + tsc
```

## Aturan Wajib
1. **Controller tipis.** Validasi di FormRequest, logika bisnis di `app/Domain/*/Actions`, otorisasi di Policy. Jangan taruh logika bisnis di controller atau komponen React.
2. **Otorisasi selalu di backend** (Policy/Gate), setiap action. Menyembunyikan tombol di React bukan keamanan.
3. **Scope data** ke user/company. Hindari `Model::find($id)` mentah untuk resource milik user (IDOR). Gunakan UUID di URL.
4. **Jangan kirim model mentah ke Inertia.** Pakai Data class/Resource berisi field seperlunya. Jangan pernah kirim gaji, NIK, rekening ke halaman yang tidak membutuhkannya.
5. **Uang = DECIMAL + bcmath.** Dilarang float. Waktu disimpan UTC.
6. **Kolom sensitif terenkripsi** (cast `encrypted`) + blind index untuk pencarian. Jangan log data sensitif.
7. **Aturan bisnis configurable** (cuti, lembur, shift, tarif pajak/BPJS di tabel/konfigurasi bertanggal), bukan hardcode.
8. **Saldo cuti lewat ledger**, bukan edit angka. Payroll `locked` immutable. `approval_actions` append-only.
9. **Operasi multi-tabel pakai `DB::transaction()`**; proses berat lewat queue (idempotent).
10. **Hindari N+1.** Eager load, `chunkById` untuk data besar. Tabel besar server-side pagination.
11. **TypeScript strict, tanpa `any`.** Pakai `useForm`, `<Link>`, dan `route()` (Ziggy). Jangan tambah state library baru tanpa alasan.
12. **Teks UI Bahasa Indonesia lewat i18n**; kode & komentar Inggris.
13. **Tulis test** untuk setiap perubahan logika, wajib untuk perhitungan cuti, absensi, approval, PPh 21/BPJS/lembur, dan otorisasi.

## Pola Standar
```
Route → Controller (tipis) → FormRequest → Action::execute() → Inertia::render('pages/...', Data)
```
Contoh nama: `ApproveLeaveRequestAction`, `LeaveRequestPolicy`, `LeaveRequestData`, `pages/ess/leave/create.tsx`.

## Jangan Lakukan
- Mengedit migration yang sudah di-merge (buat baru).
- `$request->all()`, `env()` di luar `config/`, `dd()` tersisa, `APP_DEBUG=true` di production.
- Commit `.env`, kredensial, atau data karyawan asli.
- Menonaktifkan Policy/CSRF/validasi "sementara".
- Menambah dependency tanpa konfirmasi.
- Mengubah perhitungan payroll/pajak tanpa test dan konfirmasi.

## Cara Bekerja
- Untuk fitur baru: cek ID kebutuhan di `PRD.md`, tinjau tabel di `DATABASE.md`, ikuti pola modul yang sudah ada.
- Jika kebutuhan ambigu (terutama aturan payroll/pajak/kebijakan cuti), **tanya dulu**, jangan berasumsi.
- Setelah selesai: jalankan test, pint, phpstan, lint, dan ringkas apa yang berubah beserta risikonya.
- Perbarui dokumen di `docs/` bila schema atau kebutuhan berubah.

## Agent skills

### Issue tracker

Issues and specs live as markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` + `docs/adr/` at the root). See `docs/agents/domain.md`.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read `antislop.md` (core) and then the skill for the task:
- UI / visual: `skills/antislop-ui/SKILL.md`
- Copy & text: `skills/antislop-copywriting/SKILL.md`
- People: `skills/antislop-human/SKILL.md`
- Mobile / responsive: `skills/antislop-layoutmobile/SKILL.md`
- Code comments: `skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: download `antislop.md` again, or run `npx antislop-ai --update` if it was installed as skill folders.
<!-- antislop:end -->
