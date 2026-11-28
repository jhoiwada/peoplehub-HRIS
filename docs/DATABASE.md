# PeopleHub: Database Schema

Draft awal untuk MVP + persiapan Fase 2. Tipe kolom ditulis generik (MySQL/PostgreSQL). Sesuaikan setelah discovery.

## 1. Konvensi

- Nama tabel: **snake_case, jamak** (`leave_requests`). Pivot: alfabetis (`permission_role`).
- Primary key: `id` BIGINT unsigned auto-increment. Untuk resource yang diekspos di URL, tambahkan kolom `uuid` dan pakai itu pada route (hindari ID berurutan yang mudah ditebak).
- Foreign key: `{singular}_id`, selalu dengan constraint dan index.
- Timestamp: `created_at`, `updated_at`; **soft delete** (`deleted_at`) untuk data master & karyawan.
- Uang: `DECIMAL(15,2)`. **Dilarang FLOAT/DOUBLE.**
- Waktu: simpan **UTC** (`TIMESTAMP`). Tanggal murni (tgl lahir, tgl cuti) pakai `DATE`.
- Enum: gunakan `VARCHAR` + PHP Backed Enum (lebih mudah di-migrate daripada ENUM DB).
- Multi-company: tabel transaksi memiliki `company_id` + index komposit; diterapkan lewat global scope.
- Kolom sensitif (ditandai 🔒) disimpan terenkripsi (cast `encrypted`). Pencarian/unik lewat kolom `*_hash` (blind index, HMAC).
- Data audit tidak dihapus; gunakan status/ledger, bukan menimpa angka.

## 2. Diagram Relasi (ringkas)

```mermaid
erDiagram
    companies ||--o{ branches : has
    companies ||--o{ departments : has
    companies ||--o{ employees : employs
    departments ||--o{ employees : contains
    positions ||--o{ employees : holds
    employees ||--o| users : "login"
    employees ||--o{ employees : "manager_id"
    employees ||--o{ employee_families : has
    employees ||--o{ employee_documents : has
    employees ||--o{ employee_histories : has
    employees ||--o{ attendances : records
    employees ||--o{ leave_balances : has
    employees ||--o{ leave_requests : submits
    leave_types ||--o{ leave_requests : categorizes
    leave_balances ||--o{ leave_balance_transactions : ledger
    approval_flows ||--o{ approval_flow_steps : defines
    approval_requests ||--o{ approval_actions : logs
    payroll_periods ||--o{ payslips : generates
    employees ||--o{ payslips : receives
    payslips ||--o{ payslip_items : details
```

## 3. Identitas & Akses

### `users`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| employee_id | bigint FK null | null untuk akun sistem |
| name | varchar | |
| email | varchar unique | |
| password | varchar | bcrypt/argon2 |
| email_verified_at | timestamp null | |
| two_factor_secret 🔒 | text null | |
| two_factor_recovery_codes 🔒 | text null | |
| two_factor_confirmed_at | timestamp null | |
| is_active | boolean default true | |
| last_login_at | timestamp null | |
| remember_token | varchar null | |
| timestamps, deleted_at | | |

### Tabel `spatie/laravel-permission`
`roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`. Tambahkan `company_id` bila role per perusahaan.

Role awal: `super_admin`, `hr_admin`, `payroll_officer`, `manager`, `employee`.
Format permission: `{modul}.{aksi}` (mis. `employee.view`, `leave.approve`, `payroll.run`, `payslip.view_any`).

## 4. Organisasi

### `companies`
`id, uuid, name, legal_name, npwp 🔒, address, phone, logo_path, timezone default 'Asia/Jakarta', is_active, timestamps, deleted_at`

### `branches`
`id, company_id FK, code, name, address, latitude, longitude, geofence_radius_m, timezone, is_active, timestamps, deleted_at`
Unique: `(company_id, code)`

### `departments`
`id, company_id FK, parent_id FK null, code, name, head_employee_id FK null, is_active, timestamps, deleted_at`
Unique: `(company_id, code)`

### `positions`
`id, company_id FK, code, name, grade_id FK null, is_active, timestamps, deleted_at`

### `grades`
`id, company_id FK, code, name, level int, timestamps`

## 5. Karyawan (Core HR)

### `employees`
| Kolom | Tipe | Catatan |
|---|---|---|
| id, uuid | | |
| company_id | FK | |
| branch_id | FK | |
| department_id | FK | |
| position_id | FK | |
| manager_id | FK employees null | atasan langsung |
| employee_number | varchar | NIK karyawan internal; unique per company |
| full_name | varchar | |
| nickname | varchar null | |
| email_work | varchar null | |
| email_personal | varchar null | |
| phone | varchar null | |
| gender | varchar | |
| birth_place | varchar null | |
| birth_date | date | |
| religion, marital_status | varchar null | |
| national_id 🔒 | text | NIK KTP |
| national_id_hash | char(64) unique | blind index |
| tax_id 🔒 | text null | NPWP |
| ptkp_status | varchar null | TK/0, K/1, dst. |
| bpjs_health_no 🔒, bpjs_employment_no 🔒 | text null | |
| address_ktp, address_domicile | text null | |
| bank_name | varchar null | |
| bank_account_no 🔒 | text null | |
| bank_account_name | varchar null | |
| employment_status | varchar | permanent, contract, probation, intern |
| join_date | date | |
| contract_start, contract_end | date null | |
| resign_date | date null | |
| status | varchar | active, inactive, resigned, terminated |
| photo_path | varchar null | |
| timestamps, deleted_at | | |

Index: `(company_id, status)`, `(department_id)`, `(manager_id)`, `employee_number`.

### `employee_families`
`id, employee_id FK, name, relationship, birth_date, is_dependent boolean, is_emergency_contact boolean, phone, timestamps`

### `employee_documents`
`id, employee_id FK, type (ktp/kk/npwp/ijazah/kontrak/lainnya), title, file_path (disk private), mime, size, expires_at date null, uploaded_by FK users, timestamps, deleted_at`
(Atau gunakan `media` dari spatie/medialibrary dan simpan metadata tambahan di sini.)

### `employee_histories`
Riwayat karir/perubahan.
`id, employee_id FK, type (hire/promotion/transfer/status_change/resign), effective_date, from_json, to_json, notes, created_by FK, timestamps`

### `employee_change_requests`
Perubahan data diri yang menunggu approval HR (HR-09).
`id, employee_id FK, payload_json, status, reviewed_by FK null, reviewed_at null, reject_reason null, timestamps`

## 6. Absensi

### `shifts`
`id, company_id, code, name, start_time, end_time, is_overnight boolean, break_minutes, late_tolerance_min, early_leave_tolerance_min, timestamps`

### `work_schedules`
Penugasan shift ke karyawan.
`id, employee_id FK, shift_id FK, date date, is_off boolean, timestamps` — Unique `(employee_id, date)`

### `office_locations`
`id, company_id, branch_id, name, latitude, longitude, radius_m, is_active`

### `attendances`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| employee_id | FK | |
| date | date | tanggal kerja |
| shift_id | FK null | snapshot shift |
| clock_in_at, clock_out_at | timestamp null | UTC |
| clock_in_lat, clock_in_lng, clock_out_lat, clock_out_lng | decimal(10,7) null | |
| clock_in_distance_m, clock_out_distance_m | int null | hasil validasi server |
| clock_in_photo_path, clock_out_photo_path | varchar null | |
| source | varchar | web, mobile, machine, correction |
| status | varchar | present, late, absent, leave, holiday, off |
| late_minutes, early_leave_minutes, work_minutes | int default 0 | |
| ip_address, user_agent | varchar null | |
| timestamps | | |

Unique `(employee_id, date)`. Index `(date)`, `(employee_id, date)`. Pertimbangkan partisi per bulan/tahun jika data sangat besar.

### `attendance_corrections`
`id, attendance_id FK null, employee_id FK, date, requested_clock_in, requested_clock_out, reason, status, timestamps` (masuk ke approval engine)

### `overtime_requests` (Fase 2)
`id, employee_id FK, date, start_at, end_at, minutes, reason, status, approved_minutes null, timestamps`

## 7. Cuti & Izin

### `holidays`
`id, company_id null, date, name, type (national/collective/company), timestamps` — Unique `(company_id, date)`

### `leave_types`
`id, company_id, code, name, is_paid boolean, default_quota_days decimal(5,1), accrual_type (yearly/monthly/none), allow_carry_over boolean, carry_over_max_days, carry_over_expiry_months, requires_attachment boolean, min_notice_days, max_consecutive_days null, gender_restriction null, min_service_months, deduct_from_balance boolean, is_active, timestamps`

### `leave_balances`
`id, employee_id FK, leave_type_id FK, period_year smallint, entitled decimal(5,1), used decimal(5,1), carried_over decimal(5,1), expires_at date null, timestamps` — Unique `(employee_id, leave_type_id, period_year)`

### `leave_balance_transactions` (ledger)
`id, leave_balance_id FK, type (accrual/usage/adjustment/carry_over/expiry/refund), amount decimal(5,1), reference_type, reference_id, notes, created_by FK, created_at`
Saldo = hasil agregasi ledger; `leave_balances.used` boleh sebagai cache yang dapat dihitung ulang.

### `leave_requests`
`id, uuid, employee_id FK, leave_type_id FK, start_date, end_date, is_half_day boolean, half_day_session null, total_days decimal(4,1), reason, attachment_path null, delegate_employee_id FK null, status (draft/pending/approved/rejected/cancelled), submitted_at, decided_at null, timestamps`
Index `(employee_id, start_date, end_date)`, `(status)`.

## 8. Approval Engine (polimorfik)

### `approval_flows`
`id, company_id, name, approvable_type (mis. leave_request), conditions_json null, is_active, timestamps`

### `approval_flow_steps`
`id, approval_flow_id FK, step_order int, approver_type (direct_manager/manager_level/role/user/department_head), approver_value varchar null, is_required boolean, timestamps`

### `approval_requests`
`id, approvable_type, approvable_id, approval_flow_id FK, requester_id FK employees, current_step int, status (pending/approved/rejected/cancelled), completed_at null, timestamps`
Index `(approvable_type, approvable_id)`, `(status)`.

### `approval_actions` (append-only)
`id, approval_request_id FK, step_order, approver_id FK users, action (approve/reject/cancel/delegate), comment null, acted_at, ip_address`
Tidak boleh di-update/delete.

## 9. Payroll (Fase 2; struktur disiapkan)

### `salary_components`
`id, company_id, code, name, type (earning/deduction), calc_type (fixed/formula/percentage/attendance_based), is_taxable, is_bpjs_base, is_recurring, sort_order, is_active, timestamps`

### `employee_salary_components`
`id, employee_id FK, salary_component_id FK, amount decimal(15,2), effective_from date, effective_to date null, timestamps`
Riwayat gaji disimpan lewat `effective_from/to`, jangan overwrite.

### `payroll_periods`
`id, company_id, month tinyint, year smallint, start_date, end_date, status (draft/calculated/approved/locked/paid), calculated_at null, locked_at null, locked_by FK null, timestamps` — Unique `(company_id, year, month)`

### `payslips`
`id, uuid, payroll_period_id FK, employee_id FK, gross_income, total_deduction, pph21, bpjs_health_employee, bpjs_health_company, bpjs_jht_employee, bpjs_jht_company, bpjs_jp_employee, bpjs_jp_company, bpjs_jkk, bpjs_jkm, net_pay (semua decimal(15,2)), ptkp_status_snapshot, tax_method_snapshot, pdf_path null, calculation_snapshot_json, status, timestamps`
Unique `(payroll_period_id, employee_id)`. Setelah periode `locked`, baris ini immutable.

### `payslip_items`
`id, payslip_id FK, salary_component_id FK null, name, type (earning/deduction), amount decimal(15,2), sort_order`

### `tax_rules` / `bpjs_rules` (versi aturan)
`id, type, effective_from, effective_to null, rules_json, notes` agar perubahan regulasi tidak mengubah perhitungan periode lama.

### `reimbursements` (Fase 2)
`id, uuid, employee_id FK, category, expense_date, amount decimal(15,2), description, status, paid_in_payslip_id FK null, timestamps` + `reimbursement_attachments`.

## 10. Umum

| Tabel | Isi |
|---|---|
| `announcements` | `id, company_id, title, body, published_at, expires_at, created_by, audience_json` |
| `notifications` | tabel bawaan Laravel (database notifications) |
| `activity_log` | dari spatie/laravel-activitylog: `log_name, description, subject_type/id, causer_type/id, properties(json), event, created_at` |
| `media` | dari spatie/laravel-medialibrary (disk private) |
| `settings` | key-value konfigurasi per company |
| `import_logs` | riwayat import Excel + error per baris |
| `jobs`, `failed_jobs`, `job_batches`, `cache`, `sessions` | bawaan Laravel |

## 11. Index & Performa (checklist)

- Index setiap FK dan kolom filter umum (`status`, `date`, `company_id`).
- Index komposit untuk query laporan: `attendances(employee_id, date)`, `leave_requests(employee_id, status)`.
- Hindari `LIKE '%x%'` pada tabel besar; pakai full-text/Meilisearch bila perlu.
- Arsipkan/partisi `attendances` dan `activity_log` bila > puluhan juta baris.
- Gunakan `chunkById`/queue untuk proses massal (payroll, import).

## 12. Seed Data Awal

Role & permission, jenis cuti standar (tahunan, sakit, melahirkan, menikah, dll sesuai kebijakan), libur nasional tahun berjalan, komponen gaji dasar, satu company + Super Admin.
