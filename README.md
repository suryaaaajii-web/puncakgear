# ReporTrack — Portal Pengaduan & Pelacakan Perbaikan Fasilitas Publik

ReporTrack adalah platform civic-tech untuk pelaporan kerusakan fasilitas publik dan pemantauan progres perbaikannya secara transparan.

## Fitur Utama

- **Feed Laporan Publik & Statistik Real-Time**: Filter berdasarkan kategori, status, kata kunci, dan dukungan warga terbanyak.
- **Buat Laporan dengan Kompresi Foto Client-Side**: Foto bukti dikompresi di browser (maks. lebar 800px, JPEG 0.7) menjadi Base64 Data URL sehingga aman dijalankan di Vercel tanpa filesystem write.
- **Pelacakan Tiket Transparan (`/lacak`)**: Lacak progres laporan menggunakan kode tiket (`RT-2026-001`) tanpa perlu login.
- **Riwayat Status & Diskusi Publik (`/laporan/[id]`)**: Timeline tanggapan resmi petugas (`StatusLog`), foto hasil perbaikan, dan kolom komentar warga.
- **Dashboard Admin / Petugas (`/admin`)**: Analitik distribusi kategori, tindak lanjut status, unggah foto bukti perbaikan, dan moderasi laporan.

## Menjalankan Secara Lokal

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

## Akun Demo

- **Admin / Petugas**: `admin@reportrack.id` / `admin123`
- **Warga 1**: `budi@reportrack.id` / `warga123`
- **Warga 2**: `siti@reportrack.id` / `warga123`
