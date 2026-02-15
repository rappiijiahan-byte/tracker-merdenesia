# Tracker Merdenesia - Sistem Pantau Proyek Desa

Aplikasi transparansi dan monitoring proyek pembangunan Desa Merden.

## Fitur Utama

### Publik (Warga)
- **Dashboard Statistik**: Ringkasan total proyek, anggaran, dan status.
- **Peta Transparansi**: Daftar proyek dengan detail anggaran, sumber dana, dan progres.
- **Detail Proyek**: Log harian, galeri foto, dan lokasi.
- **Dasar Hukum**: Halaman transparansi regulasi.

### Admin (Pemerintah Desa)
- **Login Secure**: Akses khusus admin.
- **Manajemen Proyek**: Tambah, Edit, Hapus data proyek.
- **Update Progres**: Checklist sub-pekerjaan (Persiapan, Material, Utama, Finishing) dengan kalkulasi otomatis.
- **Jurnal Harian**: Input log aktivitas lapangan.
- **Geotagging**: Input koordinat lokasi proyek.

## Teknologi
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4, Lucide Icons
- **Database**: Mock Data (Ready for Firebase Integration)
- **Charts**: Recharts

## Cara Menjalankan

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   Salin `.env.local.example` ke `.env.local` dan isi konfigurasi Firebase Anda.
   ```bash
   cp .env.local.example .env.local
   ```

3. **Jalankan Development Server**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

## Kredensial Admin Demo
- **Username**: `admin`
- **Password**: `merdenesia1`

## PWA (Progressive Web App)
Konfigurasi PWA telah disiapkan di `next.config.ts` namun dinonaktifkan sementara untuk stabilitas build dengan Turbopack.
Untuk mengaktifkan:
1. Uncomment blok konfigurasi PWA di `next.config.ts`.
2. Pastikan build menggunakan Webpack atau tunggu dukungan penuh Turbopack untuk plugin PWA.

## Struktur Project
- `src/app/(public)`: Halaman publik.
- `src/app/(admin)`: Halaman admin (protected).
- `src/components`: Komponen UI reusable.
- `src/lib/firebase.ts`: Konfigurasi database.
