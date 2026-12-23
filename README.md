# RumahFix — Platform Home Care & Maintenance (PADECO 2026)

> Marketplace dua sisi berbasis lokasi untuk layanan perawatan dan perbaikan rumah.
> 🌐 [Live Demo](https://rumafix.vercel.app) · 🎬 [Video Demo]([https://youtu.be/ID_VIDEO](https://youtu.be/OMmn95agG3I?si=BJhyOrLrIGjk-liv))

## Daftar Isi
- [Identitas Tim](#identitas-tim)
- [Deskripsi Proyek](#deskripsi-proyek)
- [Live Demo & Video Demo](#live-demo--video-demo)
- [Pratinjau](#pratinjau)
- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Alur Program](#alur-program)
- [Instalasi dan Run Proyek](#instalasi-dan-run-proyek)

## Identitas Tim
**Nama Tim:** segoiwakpeyek

| No | Nama | Peran | Instansi |
|----|------|-------|----------|
| 1 | Muhammad Prayoga Sejati | Backend Developer | SMA Muhammadiyah 1 Gresik |
| 2 | Keysha Aqilah | Frontend Developer | SMA Negeri 1 Gresik |

## Deskripsi Proyek
RumahFix mempertemukan **pelanggan** (pemilik rumah atau penghuni kos) dengan **penyedia jasa UMKM lokal**. Pelanggan dapat mencari, membandingkan, memesan, dan memantau servis rumah. Mitra dapat mengelola order, jadwal, radius layanan, dan keuangan.

## Live Demo & Video Demo

### 🌐 Live Demo
Coba aplikasinya langsung: **[https://rumafix.vercel.app](https://rumafix.vercel.app)**

Akun demo (sandi semua akun: `rawat123`):

| Peran | Username | Yang bisa dicoba |
|---|---|---|
| Pelanggan | `dinda` | Pesanan aktif, Buku Servis Rumah, tiket CS, poin |
| Mitra Kebersihan | `busari_clean` | Terima order baru, saldo, Bengkel Digital |
| Mitra Elektronik/AC | `pakbudi_servis` | Ajukan Add-On, unggah foto Before–After |
| Mitra UMKM Baru | `bagus_clean` | Fairness Boost, komisi 0% |

### 🎬 Video Demo
Klik gambar di bawah untuk menonton:

[![Video Demo]([https://img.youtube.com/vi/ID_VIDEO/hqdefault.jpg)](https://youtu.be/ID_VIDE](https://youtu.be/OMmn95agG3I?si=BJhyOrLrIGjk-liv)O)

## Pratinjau

### Halaman Utama
Halaman depan untuk memesan layanan atau masuk ke portal mitra.

![Halaman Utama](docs/landing.png)

### 👤 POV Pelanggan (akun demo: Dinda)

#### Beranda
Ringkasan pesanan, garansi, 6 kategori layanan, dan denah rumah 3D.

![Beranda](docs/pelanggan-beranda.png)

#### Eksplor & Smart Matching
Rekomendasi penyedia lengkap dengan skor dan alasannya.

![Eksplor & Smart Matching](docs/pelanggan-eksplor.png)

#### Checkout
Pilih paket, pakai promo atau poin, lalu pilih metode pembayaran.

![Checkout](docs/pelanggan-checkout.png)

#### Lacak Pesanan
Status pengerjaan dalam 6 tahap beserta perlindungan transaksi.

![Lacak Pesanan](docs/pelanggan-lacak.png)

#### Tanya RumaFix AI
Asisten untuk bertanya soal layanan, biaya, dan keluhan rumah.

![Tanya RumaFix AI](docs/pelanggan-tanya-ai.png)

#### Profil
Pengaturan akun, poin loyalitas, dan daftar alamat.

![Profil](docs/pelanggan-profil.png)

### 🔧 POV Penyedia Layanan (akun demo: Bu Sari Clean)

#### Dashboard
Saldo, permintaan baru, rating, dan omzet.

![Dashboard](docs/mitra-dashboard.png)

#### Orderan
Terima atau tolak pesanan dan lihat status Add-On.

![Orderan](docs/mitra-orderan.png)

#### Bengkel Digital
Profil usaha dan pengaturan tarif dengan acuan SkillPrice.

![Bengkel Digital](docs/mitra-bengkel.png)

#### Jadwal & Area
Radius layanan di peta dan jam kerja mingguan.

![Jadwal & Area](docs/mitra-jadwal.png)

#### Keuangan
Saldo siap tarik, dana Escrow, dan rincian transaksi.

![Keuangan](docs/mitra-keuangan.png)

## Fitur Utama
- **6 kategori layanan (3D diorama):** Kebersihan, Listrik, Air & Saluran, Elektronik & AC, Bangunan, Perabotan.
- **Smart Matching Top 1–5:** `Skor = 0.30L + 0.25R + 0.20K + 0.15A + 0.10H`, rating Bayesian, Fairness Boost untuk UMKM baru, tampilan list dan peta.
- **CS AI "Tanya RumaFix":** berbasis Gemini API, punya jawaban cadangan dari data katalog dan panduan keselamatan.
- **Checkout transparan:** validasi harga di server, kode promo, poin loyalitas, Escrow Simulator (QRIS, VA BCA, E-Wallet) atau COD, garansi 7 hari.
- **Pelacakan pesanan:** tracker 6 tahap, persetujuan biaya tambahan, foto Before–After wajib, Buku Servis Rumah.
- **Portal Mitra (`/mitra`):** Dashboard (dengan Lite Mode), Orderan, Bengkel Digital, Jadwal & Radius, Keuangan.

## Tech Stack
- **Framework:** Next.js 15 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4, lucide-react
- **Database:** PostgreSQL (Supabase), Prisma 6
- **Peta:** Leaflet + OpenStreetMap
- **AI:** Google Gemini API
- **Keamanan:** jose (JWT), bcryptjs, zod
- **Testing:** Vitest

## Alur Program

### Sisi Pelanggan
```mermaid
flowchart TD
    A([Masuk / Daftar]) --> B[Pilih kategori layanan]
    B --> C[Bandingkan dan pilih penyedia]
    C --> D[Checkout: Escrow atau COD]
    D --> E[Pantau status pesanan]
    E --> F{Ada pengajuan Add-On?}
    F -- Ya --> G[Setujui atau tolak]
    G --> H[Cek hasil pekerjaan]
    F -- Tidak --> H
    H --> I{Sesuai?}
    I -- Ya --> J([Selesai dan tercatat di Buku Servis])
    I -- Tidak --> K[Ajukan sengketa]
```

### Sisi Penyedia Layanan
```mermaid
flowchart TD
    A([Masuk ke portal /mitra]) --> B[Atur jadwal dan radius area]
    B --> C[Terima order masuk]
    C --> D[Berangkat ke lokasi]
    D --> E[Unggah foto Before dan kerjakan]
    E --> F{Perlu biaya tambahan?}
    F -- Ya --> G[Ajukan Add-On dan tunggu keputusan pelanggan]
    G --> H[Unggah foto After]
    F -- Tidak --> H
    H --> I[Serahkan untuk dicek pelanggan]
    I --> J{Pelanggan puas?}
    J -- Ya --> K([Order selesai, saldo diperbarui, masuk portofolio])
    J -- Tidak --> L[Penanganan sengketa]
```

## Instalasi dan Run Proyek

### 1. Prasyarat
- Git
- Node.js 20 atau lebih baru, beserta npm
- Database PostgreSQL (misalnya Supabase, gunakan Session Pooler)

### 2. Clone dan instal
```bash
git clone https://github.com/segoiwakpeyek/Ruma-Fix.git
cd Ruma-Fix
npm install
```

### 3. Konfigurasi environment
Salin `.env.example` menjadi `.env`, lalu isi:

```env
DATABASE_URL="connection_string_postgresql"
GEMINI_API_KEY="api_key_gemini"
JWT_SECRET="string_acak_minimal_32_karakter"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> Jangan commit file `.env` ke repository.

### 4. Siapkan database
> ⚠️ `db:seed` menghapus data yang ada. Gunakan hanya pada database pengembangan.

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 5. Jalankan aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000`.

### 6. Jalankan test (opsional)
```bash
npm test
```
