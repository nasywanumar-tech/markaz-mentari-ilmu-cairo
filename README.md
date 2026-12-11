# Sistem Informasi Mutabaah, Bimbel, & Hafalan Santri
### **Markaz Mentari Ilmu Cairo (Republik Arab Mesir)**
*Aplikasi Web Terpadu Pemantauan 22 Poin Evaluasi Ibadah Yaumiyyah, Sanksi Otomatis Penyitaan HP, Presensi Bimbel Maddah & Mustawa Al-Azhar, Audit Log Sistem, dan Rekapitulasi Tahfizh Al-Qur'an 30 Juz*

---

## Ringkasan Aplikasi

Aplikasi ini dikembangkan secara eksklusif untuk **Markaz Mentari Ilmu Cairo** (berlokasi di Hay Sabi & Hay Asyir, Nasr City, Cairo, Republik Arab Mesir) dengan desain antarmuka modern, bersih, profesional, dan 100% responsif di perangkat Mobile maupun Desktop/Laptop.
- **Warna Dominan**: Deep Forest Green (`#163b2f`), Mentari Tangerine Orange (`#ff5e14`), White, dan Slate.
- **Tipografi**: Plus Jakarta Sans & Amiri Arabic (`مَرْكَزُ مَنَارَاتِ العِلْمِ - القَاهِرَة`).
- **Brand Identity**: `#GrowingMinds with Islamic Value`.
- **Zona Waktu**: `Africa/Cairo` (*Cairo Local Time* / CLT, UTC+2).

Aplikasi siap langsung di-deploy ke **Vercel**, **cPanel / Hostinger** (`.htaccess` tersedia), maupun static web hosting lainnya.

---

## Kebijakan Keamanan: Strict Single Super Admin & Environment (`APP_ENV`)

1. **Strict Single Super Admin**:
   - Sistem hanya mengizinkan **SATU** akun dengan peran `admin` / Super Admin, yaitu **Muhammad Nasywan Aulia Ilmi** (`username: nasywan`).
   - Tidak dimungkinkan membuat akun admin kedua maupun mempromosikan peran pengguna lain menjadi `admin` dari UI maupun manipulasi `localStorage` (dilindungi di `js/store.js`, `js/auth.js`, dan `idx_single_super_admin` di `schema.sql`).
2. **Pemisahan Environment (`APP_ENV` di `js/config.js`)**:
   - `APP_ENV: 'production'` *(Default)*:
     - Menghapus panel **1-Click Demo Login**, tombol **Ganti Cepat** di topbar, tombol **Reset Demo**, dan petunjuk password default `"123"`.
     - Seluruh akun wajib login menggunakan Username / NIS / NIP dan password terhash masing-masing.
   - `APP_ENV: 'demo'`:
     - Mengaktifkan mode simulasi/UAT untuk pengujian cepat RBAC.

---

## 3 Peran Pengguna (Role-Based Access Control)

### 1. Single Super Admin (`admin` — Kontrol Penuh)
- **Akun Tunggal**: **Muhammad Nasywan Aulia Ilmi** (`nasywan`)
- **Kewenangan Penuh**:
  - **CRUD Santri**: Menambah, mengedit, mengaktifkan/menonaktifkan, dan menghapus data santri.
  - **CRUD Dewan Pengajar & Jadwal**: Menambah, mengedit, mengaktifkan/menonaktifkan, dan menghapus data pengajar/pembina beserta penugasan Maddah, Mustawa, dan jadwal CLT.
  - **Pengaturan Sistem & Konten Web**: Mengubah batas skor minimal mutabaah, aturan wajib Subuh/HP, redaksi sanksi, nama/alamat Markaz, tagline, serta banner pengumuman Dashboard.
  - **Validasi Mutabaah & Reset Terstruktur**: Validasi pagi 22 poin mutabaah santri serta reset data operasional/audit/full dengan konfirmasi eksplisit.
  - **Audit Log Sistem**: Memantau riwayat `CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `LOGOUT`, `SETTINGS`, dan `RESET` beserta diff **Data Lama -> Baru**.
  - **Cetak Rekapitulasi Resmi**: Mencetak laporan resmi berkop Markaz Mentari Ilmu Cairo.

### 2. Dewan Pengajar Bimbel & Pembina Tahfizh (`pengajar`)
- Mencakup dewan pengajar bimbel (`Ust. Azhari Novrizal Pane, Lc`, `Ust. Agung Sarwiji Syam, Lc., Dpl.`, `Usth. Luthfiyani Fajrin Mima, Lc., M.A.`, `Syaikh Ibrahim`, `Syaikh Isa`, `Ust. Abdullah Kayyis Mujahid`, `Ust. Fahri Aplaha`, `Ust. Mohammad Iqbal Marzuki, Lc., Dpl`) serta pembina/penguji tahfizh (`Ust. Saihek, S.H., Lc.`, `Usth. Nur Khamidah, S.Pt.`).
- **Kewenangan**:
  - Mengisi daftar hadir ganda (*dual attendance*): presensi kehadiran pengajar dan santri per kelas.
  - Mengisi jurnal materi kuliah/diktat bimbel yang diajarkan.
  - Menguji dan mencatat setoran hafalan Al-Qur'an (talaqqi & tahfizh).
  - Melihat data santri dan jadwal perkuliahan dalam zona waktu `Africa/Cairo` (CLT).

### 3. Santri Markaz Mentari Ilmu Cairo (`santri`)
- **Kewenangan**:
  - Melihat laporan mutabaah harian mandiri beserta status sanksi HP secara transparan.
  - Mengisi checklist 22 poin mutabaah harian.
  - Memeriksa riwayat kehadiran kelas bimbel Maddah & Mustawa dan peta progres 30 Juz Al-Qur'an.

---

## Struktur Direktori Proyek

```text
Markaz Mentari Ilmu Cairo App/
├── index.html               # Halaman Login & SPA Shell Utama
├── manifest.webmanifest     # Web App Manifest (PWA)
├── vercel.json              # Konfigurasi rewrites SPA & security headers Vercel
├── .htaccess                # Konfigurasi Apache cPanel/Hostinger (SPA, compression, cache, headers)
├── package.json             # Metadata aplikasi & scripts lokal
├── schema.sql               # Skema database relasional (termasuk audit_logs & idx_single_super_admin)
├── README.md                # Dokumentasi sistem & panduan deploy
├── assets/
│   └── img/
│       └── favicon.svg      # Ikon resmi Markaz Mentari Ilmu Cairo
├── css/
│   └── styles.css           # Styling Mentari Ilmu (#163b2f & #ff5e14) & print stylesheet
└── js/
    ├── config.js            # Konfigurasi APP_ENV, Single Admin Policy, & SecurityUtils (XSS/Date)
    ├── app.js               # Controller login/logout, environment gate, & router RBAC
    ├── store.js             # State management LocalStorage selaras schema.sql + Audit Log engine
    ├── auth.js              # Strict Single Super Admin RBAC & session manager
    ├── utils/
    │   └── export.js        # Generator lembar cetak laporan resmi kop Markaz Mentari Ilmu Cairo
    └── modules/
        ├── dashboard.js     # Modul dashboard KPI, pengumuman, analitik grafik & leaderboard
        ├── mutabaah.js      # Modul 22 poin evaluasi ibadah, sanksi HP, & pengaturan sistem/konten
        ├── bimbel.js        # Modul presensi bimbel Maddah & Mustawa
        ├── tahfizh.js       # Modul setoran & visualizer 30 juz Al-Qur'an
        ├── santri.js        # Modul full CRUD + aktif/nonaktif 24 santri resmi Markaz Mentari Ilmu Cairo
        ├── jadwal.js        # Modul full CRUD dewan pengajar & jadwal bimbingan belajar (CLT)
        └── audit.js         # Modul Audit Log sistem & reset data terstruktur (Super Admin Only)
```

---

## Panduan Deploy ke Production

### Opsi A: Deploy ke Vercel
1. Pastikan `APP_ENV` di `js/config.js` bernilai `'production'`.
2. Push repositori ke GitHub lalu hubungkan ke [vercel.com](https://vercel.com) (Framework Preset: **Other**).
3. Berkas `vercel.json` sudah menggunakan `rewrites` SPA yang mengecualikan file statis serta HTTP security headers lengkap.

### Opsi B: Deploy ke cPanel / Hostinger (Apache Shared Hosting)
1. Upload seluruh isi folder proyek ke direktori `public_html` (atau root subdomain).
2. Pastikan `.htaccess` ikut terunggah (mengaktifkan SPA fallback, memblokir akses langsung ke `schema.sql`, mengaktifkan Gzip/Brotli, cache header, dan security headers).
3. Aktifkan SSL (HTTPS) di cPanel/Hostinger dan uncomment baris `RewriteCond %{HTTPS} !=on` di `.htaccess`.

---
*Didedikasikan untuk pembinaan santri Markaz Mentari Ilmu Cairo, Hay Sabi & Hay Asyir, Nasr City, Cairo - Republik Arab Mesir.*

