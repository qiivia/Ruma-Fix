# RawatRumah — Platform Home Care & Maintenance (PADECO)

Aplikasi full-stack **two-sided marketplace** (Pelanggan & Penyedia Jasa UMKM Lokal) untuk perawatan dan perbaikan rumah berbasis lokasi.

## Fitur Utama

- **6 Kategori Layanan Terintegrasi 3D Diorama:** Kebersihan, Listrik, Air & Saluran, Elektronik & AC, Bangunan, Perabotan.
- **Top 1–5 Smart Matching + Fairness Boost:** Algoritma deterministik transparan ($\text{Skor} = 0.30L + 0.25R + 0.20K + 0.15A + 0.10H$) dengan rata-rata rating Bayesian, indikator `SkillPrice`, rincian *"Mengapa direkomendasikan?"*, slot *Fairness Boost* (#4–#5) untuk UMKM baru terverifikasi, serta tampilan **List & Peta (Leaflet/OpenStreetMap)**.
- **CS AI Khusus Dalam Aplikasi (`Tanya Rawat`):** Didukung **Gemini API** dengan *grounded fallback* berbasis data katalog, `SkillPrice`, perbandingan #1–#5, guardrail keselamatan listrik/gas/air, kartu *deep-link*, dan eskalasi tiket ke CS RawatRumah.
- **Checkout Transparan, Escrow & COD:** Validasi harga 100% di server, kode promo (`RAWAT10`, `HEMATKOS`, `UMKMBARU`) & poin loyalitas, pilihan pembayaran non-tunai **Escrow Simulator** (QRIS, VA BCA, E-Wallet) plus **Bayar Tunai di Tempat (COD)**, privasi pin alamat hingga terkonfirmasi, serta garansi 7 hari.
- **Service Journey Tracker 6 Tahap:** Animasi SVG 6 tahap, **Persetujuan Add-On Biaya di Tengah Pekerjaan** (anti getok harga), **Foto Bukti Before–After Wajib** (otomatis menjadi portofolio `Bengkel Digital`), serta **Buku Servis Rumah (`Home Health Log`)**.
- **Portal Penyedia Jasa (`/mitra`) 5 Tab:** Dashboard + *Mode Sederhana (Lite Mode)*, Orderan step-by-step, Bengkel Digital (`SkillPrice` live gauge & portofolio), Jadwal & Radius Area (Leaflet), dan Keuangan (Escrow vs Siap Tarik, komisi 0% untuk 5 order pertama UMKM baru, ekspor CSV/PDF, & KYC).

## Menjalankan Lokal

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`.

> **Catatan Database Supabase:** Koneksi memakai PostgreSQL Supabase melalui Session Pooler IPv4 (`DATABASE_URL` di `.env`). Jangan mengunggah `.env` ke repositori publik.

## Akun Demo (Sandi: `rawat123`)

| Peran | Username / Email | Sorotan Demo |
| :--- | :--- | :--- |
| **Pelanggan** | `dinda` / `dinda@rawatrumah.id` | 1 order aktif (`#RR-20261220-0123`), Buku Servis Rumah, Tiket CS `#1023`, 1.250 poin |
| **Mitra Kebersihan** | `busari_clean` / `busari@rawatrumah.id` | 1 order baru masuk siap diterima, saldo Escrow & Siap Tarik, Bengkel Digital |
| **Mitra Elektronik/AC** | `pakbudi_servis` / `pakbudi@rawatrumah.id` | Menangani order aktif Dinda `#RR-20261220-0123` (bisa ajukan Add-On & Before–After) |
| **Mitra UMKM Baru** | `bagus_clean` / `masbagus@rawatrumah.id` | *Fairness Boost* aktif + bebas komisi 0% (sisa 3 order) |

## Struktur Modular

- `src/modules/matching-engine/` — Skor Smart Matching, Bayesian rating, Fairness Boost, & SkillPrice.
- `src/modules/booking-escrow/` — Validasi harga server, state machine, privasi pin lokasi, Add-On & Before–After gates.
- `src/modules/ai-concierge/` — CS AI `Tanya Rawat` (Gemini + grounded fallback + safety guardrails).
- `src/modules/provider-workshop/` — Panduan SkillPrice & ekspor laporan keuangan CSV.
- `src/modules/home-health/` — Kalkulasi kesehatan & sinkronisasi otomatis Buku Servis Rumah.
- `legacy-prototype/` — Arsip prototipe statis HTML awal.
