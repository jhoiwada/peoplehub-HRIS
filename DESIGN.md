# PeopleHub Design System & Direction

> Dokumen acuan arah desain (*Style & Brand Direction*) PeopleHub sesuai Antislop Rule R-37.
> Mengusung tema korporat humanis **Warm Ivory & Deep Forest** dengan ketajaman kontras WCAG AA/AAA dan ergonomi mobile-first.

---

## 1. Identitas & Karakter Produk

PeopleHub adalah platform Human Resource Information System (HRIS) dan Employee Self-Service (ESS) untuk perusahaan Indonesia.
Karakter visual: **Hangat, Kredibel, Presisi Operasional, dan Patuh Regulasi Privasi (UU PDP No. 27/2022).**
Bukan landing page SaaS mencolok, bukan template AI generik dengan gradien ungu/neon, dan bukan dashboard mainan dengan metrik rekaan.

---

## 2. Palet Warna (Brand Palette)

Seluruh pasangan warna teks dan latar diverifikasi menggunakan rumus luminansi relatif WCAG 2.x (minimal 4.5:1 teks normal, minimal 3:1 teks besar & elemen non-teks):

| Token | Nilai Hex | Penggunaan | Rasio Kontras Terverifikasi |
|-------|-----------|------------|----------------------------|
| **Canvas Light (Warm Ivory)** | `#FAF9F6` (`ivory-50`) | Latar belakang halaman mode terang | Base |
| **Canvas Subtle** | `#F4F1EA` (`ivory-100`) | Permukaan sekunder, header tabel, panel halus | Base |
| **Canvas Dark** | `#0B1310` | Latar belakang halaman mode gelap | Base |
| **Surface Light** | `#FFFFFF` (`white`) | Kartu, tabel, modal, sidebar | Base |
| **Surface Dark** | `#111C18` | Kartu, sidebar, dan panel form mode gelap | Base |
| **Border Light** | `#E7E2D8` (`ivory-200`) / `#E2E8F0` | Garis pemisah, border tabel, garis sidebar | Subtle |
| **Border Dark** | `#1F332B` | Garis pemisah dan border mode gelap | Subtle |
| **Text Primary Light** | `#0F172A` (`slate-900`) | Judul, teks isi utama | `16.96:1` on `#FAF9F6` (AAA) |
| **Text Primary Dark** | `#E2E8F0` (`slate-200`) | Judul dan teks utama mode gelap | `14.16:1` on `#111C18` (AAA) |
| **Text Muted Light** | `#475569` (`slate-600`) | Keterangan sekunder, label input, meta | `7.20:1` on `#FAF9F6` (AA & AAA) |
| **Brand Primary (Deep Forest)** | `#064E3B` (`forest-900`) | Tombol CTA utama, status aktif sidebar, merek | `9.72:1` on white / `9.23:1` on `#FAF9F6` |
| **Brand Primary Hover** | `#022C22` (`forest-950`) | Hover & active state tombol utama | `15.15:1` on white |
| **Accent Secondary (Copper/Amber)** | `#B45309` (`copper-700`) | Badge antrean persetujuan & indikator prioritas | `5.02:1` on white / `#92400E` on `#FFFBEB` `6.84:1` |
| **Status Active** | `#064E3B` / `#ECFDF5` | Chip status aktif atau hadir tepat waktu | `9.23:1` |
| **Status Inactive** | `#991B1B` / `#FEE2E2` | Chip status terminated / ditolak | High Contrast |
| **Status Pending / Probation** | `#92400E` / `#FFFBEB` | Chip status menunggu / probation | `6.84:1` |

---

## 3. Tipografi

- **Font Family**: Figtree, system sans-serif fallback (`ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto`).
- **Skala Ukuran**:
  - H1 / Page Title: `1.5rem` (24px) font-bold tracking-tight
  - H2 / Section Title: `1.25rem` (20px) font-semibold
  - H3 / Card Title: `1rem` (16px) font-medium
  - Body Text: `0.875rem` (14px) font-normal leading-relaxed
  - Small / Meta / Table: `0.75rem` (12px) font-medium
- **Prinsip**: Tidak memakai font monospace sebagai hiasan, tidak memakai em dash (`—`), dan tidak memakai emoji di teks UI.

---

## 4. Antislop Dials

- **ENERGY: 2** (Tenang, fokus efisiensi kerja HR & ESS, tanpa gradient pelangi, glow berlebihan, atau grid dekoratif).
- **RHYTHM: 2** (Hierarki jelas berbasis peran: Admin HR melihat pusat aksi & metrik tim, Karyawan ESS melihat tombol presensi & layanan harian).
- **MOTION: 1** (Transisi hover/focus `150ms` dan transisi collapse sidebar yang fungsional, tanpa animasi loop tanpa akhir).

---

## 5. Tata Letak & Workspace Shell

1. **Desktop Workspace (`>= lg`)**: Left Sidebar collapsible (tersimpan di `localStorage`) + Top Workspace Bar (`Ctrl+K`, Notification Bell, Dark/Light Toggle, Switch Role Demo, Profil).
2. **Mobile-First (`< sm`)**: Fixed Bottom Navigation Bar 4-tab ergonomis jempol (`Beranda`, `Presensi`, `Persetujuan` / `Cuti`, `Menu`) dengan `safe-area-inset-bottom` serta card list fallback untuk modul harian agar bebas scroll horizontal.
3. **Alur Utama**:
   - **Kotak Persetujuan Terpadu (`/approvals`)**: 1 antarmuka tinjauan lintas 10 tipe pengajuan.
   - **Bagan Organisasi & Master (`/organization/chart`, `/organization/master`)**: Eksplorasi hierarki perusahaan dan pengaturan geofence cabang.
   - **Presensi GPS + Swafoto Opsional (`/attendance`)**: Verifikasi jarak Haversine plus unggah/kamera swafoto opsional.
   - **Keamanan & Profil (`/profile`, `/security/roles`)**: Sesi aktif, keluar perangkat lain, dan matriks peran Super Admin.
