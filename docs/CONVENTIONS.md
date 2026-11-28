# PeopleHub: Coding Conventions

Berlaku untuk seluruh kode di repo ini (manusia maupun AI assistant).

## 1. Prinsip Umum

- Kode dibaca lebih sering daripada ditulis: **jelas > pintar**.
- Perubahan kecil, fokus, mudah di-review. Satu PR = satu tujuan.
- Business logic **tidak** di controller dan **tidak** di komponen React.
- Jangan menambah dependency baru tanpa alasan kuat; diskusikan dulu.
- Bahasa: kode, nama, dan komentar dalam **Inggris**; teks UI dalam **Bahasa Indonesia** lewat file terjemahan (bukan hardcode).

## 2. Struktur Proyek

```
app/
├── Domain/{Employee,Attendance,Leave,Approval,Payroll,...}/
│   ├── Models/  Actions/  Services/  Enums/  Data/  Policies/  Events/  Listeners/
├── Http/
│   ├── Controllers/{Admin,Ess,Api}/
│   ├── Requests/            # FormRequest (validasi)
│   └── Middleware/
database/{migrations,factories,seeders}
resources/js/
├── pages/{admin,ess,auth}/
├── layouts/  components/  hooks/  lib/  types/
tests/{Feature,Unit}/
docs/
```

## 3. Backend (PHP / Laravel)

**Gaya:** PSR-12 via **Laravel Pint**; `declare(strict_types=1);` pada file baru; static analysis **Larastan** (level ≥ 6, naik bertahap).

**Penamaan**
| Elemen | Konvensi | Contoh |
|---|---|---|
| Class | PascalCase | `LeaveRequest` |
| Method/variabel | camelCase | `calculateTotalDays()` |
| Tabel | snake_case jamak | `leave_requests` |
| Kolom/FK | snake_case | `employee_id` |
| Route name | dot notation | `admin.employees.index` |
| Enum | PascalCase + backed | `LeaveStatus::Pending` |
| Action | Verb + Noun | `ApproveLeaveRequestAction` |
| Permission | `modul.aksi` | `leave.approve` |

**Arsitektur**
- **Controller tipis:** validasi (FormRequest) → panggil Action → return Inertia/redirect.
- **Action class** (satu tujuan, satu method `execute()`) untuk operasi bisnis. Dipakai bersama oleh web & API.
- **Service** untuk logika bersama/berulang (mis. `PayrollCalculator`, `LeaveDayCalculator`).
- **Policy** untuk otorisasi; panggil `$this->authorize()` / `Gate` di setiap action.
- **FormRequest** untuk semua validasi; tidak ada validasi inline di controller.
- **Data class (spatie/laravel-data)** atau Resource untuk props ke frontend; dilarang mengirim model mentah.
- **Enum** untuk status/tipe; jangan magic string.
- Operasi multi-tabel dibungkus `DB::transaction()`.
- Event + Listener/Notification untuk efek samping (email, notifikasi), dijalankan via **queue**.
- Proses berat (payroll, import, PDF massal) → **Job** di queue, idempotent.
- Hindari N+1: eager load (`with`), aktifkan `Model::preventLazyLoading()` di non-production.
- Hindari query di loop; gunakan `chunkById`/`cursor` untuk data besar.
- Uang: `DECIMAL` + **bcmath/brick/money**; **tidak pernah float**.
- Waktu: `CarbonImmutable`, simpan UTC; konversi zona waktu di lapisan presentasi.
- Tidak ada `env()` di luar file `config/`.
- Tidak ada `$request->all()` untuk mass assignment; gunakan `validated()`.

**Migration**
- Satu migration = satu perubahan; jangan edit migration yang sudah di-merge ke main, buat baru.
- Selalu definisikan FK + index; `down()` harus berfungsi.
- Data seed referensi di seeder, bukan di migration.

## 4. Frontend (React + TypeScript + Inertia)

- **TypeScript strict**; dilarang `any` (gunakan `unknown` + narrowing). Types props dari `spatie/laravel-data` (generate otomatis, jangan tulis ulang manual).
- **Function component + hooks**; tidak ada class component.
- **Penamaan:** komponen `PascalCase.tsx`; file halaman/util `kebab-case.tsx/ts`; hook `useXxx`; konstanta `UPPER_SNAKE`.
- **Inertia:** navigasi `<Link>`/`router`, form dengan `useForm`; tampilkan error validasi per field. Jangan membuat fetch/axios manual untuk hal yang bisa lewat Inertia.
- Route lewat **Ziggy** (`route('name')`), bukan string URL hardcode.
- **Komponen:** reusable di `components/`; spesifik halaman diletakkan dekat halamannya. Komponen UI dari **shadcn/ui**; jangan membuat ulang yang sudah ada.
- Styling: **Tailwind**; hindari CSS custom kecuali perlu; gunakan token tema, bukan warna hardcode.
- Tabel besar: **server-side** pagination/sort/filter (TanStack Table + query params).
- Permission di UI lewat hook `usePermission()` hanya untuk tampilan.
- Aksesibilitas: label pada input, fokus keyboard, `aria-*` pada komponen kustom, kontras cukup.
- State: utamakan props Inertia + state lokal. **Jangan** tambah Redux/Zustand/TanStack Query tanpa kebutuhan jelas.
- Semua teks UI lewat i18n (`t('leave.submit')`), tanggal/angka diformat locale `id-ID`.
- ESLint + Prettier + `tsc --noEmit` wajib lulus.

## 5. API (untuk mobile/integrasi)

- Prefix `/api/v1/`, autentikasi Sanctum, rate limit.
- Response konsisten (JSON:API-ish / API Resource), error format seragam `{ message, errors }`.
- Gunakan **Action yang sama** dengan web; jangan duplikasi logika.
- Versioning: perubahan breaking → versi baru.

## 6. Testing

- **Pest** untuk backend. Struktur: `Feature/` (HTTP, otorisasi, alur), `Unit/` (kalkulator, aturan).
- **Wajib diuji:** perhitungan cuti (hari kerja, saldo, carry-over), absensi (telat, geofence), approval flow, **PPh 21/BPJS/lembur** (skenario nyata, tabel input→output), otorisasi per peran, scoping antar company.
- Factory untuk semua model; test tidak bergantung urutan atau data eksternal.
- Gunakan `RefreshDatabase`; mock hanya layanan eksternal (email, storage, WA).
- Bug fix → tulis test yang mereproduksi bug dulu.
- Frontend: test komponen kritis (Vitest + Testing Library); E2E (Playwright) untuk alur utama: login, clock-in, ajukan & approve cuti.
- Target coverage: modul payroll & approval **≥ 90%**, lainnya wajar (≥ 70%).

## 7. Git & Alur Kerja

- **Branch:** `main` (protected), `develop` (opsional), fitur `feat/<modul>-<ringkas>`, perbaikan `fix/...`, `chore/...`.
- **Commit:** Conventional Commits, mis. `feat(leave): add half-day request`, `fix(payroll): round pph21 per month`.
- **PR:** deskripsi (apa & mengapa), screenshot untuk UI, checklist test, link ke PRD ID (mis. `LV-03`).
- Minimal 1 reviewer (2 untuk auth/payroll/data sensitif). CI hijau sebelum merge. Squash merge.
- Jangan commit: `.env`, kredensial, dump database, data karyawan asli.

## 8. Definition of Done

- [ ] Memenuhi acceptance criteria di PRD
- [ ] Otorisasi (Policy) + test otorisasi
- [ ] Validasi (FormRequest) + pesan error Bahasa Indonesia
- [ ] Test lulus (Pest + tipe + lint)
- [ ] Tidak ada N+1; index DB sesuai
- [ ] Audit log untuk perubahan data sensitif
- [ ] Tidak mengirim data berlebihan ke frontend
- [ ] UI responsif (mobile untuk ESS) & aksesibel dasar
- [ ] Dokumentasi/PRD/schema diperbarui bila ada perubahan

## 9. Variabel Lingkungan (contoh)

```
APP_NAME=PeopleHub, APP_ENV, APP_DEBUG, APP_KEY, APP_URL
DB_*  REDIS_*  QUEUE_CONNECTION=redis
FILESYSTEM_DISK=private (S3/MinIO)
MAIL_*
PII_HASH_KEY        # kunci blind index (terpisah dari APP_KEY)
SENTRY_DSN (opsional)
```
