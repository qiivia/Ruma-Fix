export interface TourStep {
  target: string; // matches [data-tour="<target>"]
  title: string;
  body: string;
  placement?: "bottom" | "top" | "left" | "right";
}

export interface PageTourConfig {
  key: string;
  steps: TourStep[];
}

export function resolveTourForPath(pathname: string): PageTourConfig | null {
  if (pathname === "/") {
    return {
      key: "landing",
      steps: [
        {
          target: "landing-diorama",
          title: "Denah rumah 3D interaktif",
          body: "Klik langsung area rumah seperti AC, pipa, panel listrik, atau sofa untuk mencari teknisi terkait.",
          placement: "top",
        },
        {
          target: "landing-cta",
          title: "Mulai atau coba cepat",
          body: "Daftar gratis untuk memesan layanan, atau coba langsung akun Pelanggan dan Mitra dari sini.",
          placement: "bottom",
        },
      ],
    };
  }

  if (pathname === "/beranda") {
    return {
      key: "beranda",
      steps: [
        {
          target: "beranda-categories",
          title: "6 kategori layanan utama",
          body: "Pilih kategori pekerjaan secara cepat untuk langsung melihat 5 mitra terbaik di sekitar Anda.",
          placement: "bottom",
        },
        {
          target: "beranda-diorama",
          title: "Ketuk bagian rumah 3D",
          body: "Atau klik langsung objek pada rumah 3D seperti AC, pipa, dan sofa untuk mencari teknisi terkait.",
          placement: "top",
        },
        {
          target: "customer-ai-fab",
          title: "Asisten Tanya RumaFix AI",
          body: "Bingung memilih layanan atau mengecek tarif wajar? Tanyakan langsung ke asisten AI di sini.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/eksplor") {
    return {
      key: "eksplor",
      steps: [
        {
          target: "eksplor-categories",
          title: "1. Pilih kategori pekerjaan",
          body: "Ketuk salah satu dari 6 kategori layanan (Kebersihan, Listrik, Air, Elektronik & AC, Bangunan, Perabotan) sesuai kebutuhan rumah Anda.",
          placement: "bottom",
        },
        {
          target: "eksplor-intake-btn",
          title: "2. Atur detail hunian & jadwal",
          body: "Opsional: buka tombol ini untuk mengisi tipe hunian (Rumah/Kos/Apartemen), jumlah unit, dan jadwal kunjungan yang diinginkan.",
          placement: "bottom",
        },
        {
          target: "eksplor-subservices",
          title: "3. Pilih sub-layanan & cek SkillPrice",
          body: "Pilih pekerjaan spesifik untuk melihat rentang harga acuan wajar SkillPrice dan perkiraan durasi pengerjaan.",
          placement: "bottom",
        },
        {
          target: "eksplor-controls",
          title: "4. Filter harga, status & tampilan peta",
          body: "Urutkan hasil berdasarkan jarak atau harga, saring mitra yang sedang Online, atau pindah ke tampilan Peta Lokasi.",
          placement: "bottom",
        },
        {
          target: "eksplor-ai-compare",
          title: "5. Bandingkan cepat dengan Tanya AI",
          body: "Masih ragu memilih? Klik tombol ini agar Tanya RumaFix membandingkan mitra #1–#5 sesuai anggaran dan kebutuhan Anda.",
          placement: "bottom",
        },
        {
          target: "eksplor-results",
          title: "6. Rekomendasi Top 1–5 Smart Matching",
          body: "Mitra diurutkan otomatis berdasarkan jarak, ulasan, kualitas, jadwal, dan kewajaran harga. Klik kartu mitra untuk melihat profil & memesan.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname.startsWith("/penyedia/")) {
    return {
      key: "penyedia",
      steps: [
        {
          target: "penyedia-profile",
          title: "Cek profil, verifikasi & garansi mitra",
          body: "Tinjau status verifikasi identitas, rating, portofolio foto Sebelum–Sesudah, serta ulasan pelanggan sebelum memesan.",
          placement: "bottom",
        },
        {
          target: "penyedia-checkout",
          title: "Atur alamat, jadwal & metode bayar",
          body: "Pilih layanan, alamat kunjungan (tetap dirahasiakan sampai pembayaran terkonfirmasi), slot waktu, dan metode pembayaran Escrow atau COD.",
          placement: "top",
        },
        {
          target: "penyedia-promo",
          title: "Gunakan voucher promo atau poin",
          body: "Masukkan kode promo seperti RAWAT10 atau tukar poin loyalitas Anda untuk potongan langsung sebelum lanjut ke pembayaran.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname.startsWith("/pembayaran/")) {
    return {
      key: "pembayaran",
      steps: [
        {
          target: "pembayaran-instruction",
          title: "Tinjau rincian & instruksi pembayaran",
          body: "Periksa total tagihan dan kode QRIS / Virtual Account / E-Wallet. Pembayaran non-tunai dilindungi Escrow RumaFix.",
          placement: "bottom",
        },
        {
          target: "pembayaran-confirm",
          title: "Konfirmasi pembayaran untuk mengunci jadwal",
          body: "Klik tombol ini setelah membayar agar pesanan langsung diteruskan ke teknisi dan dana ditahan aman di Escrow sampai pekerjaan selesai.",
          placement: "top",
        },
        {
          target: "pembayaran-methods",
          title: "Atau ganti metode bayar (termasuk COD)",
          body: "Anda dapat beralih kapan saja antara QRIS, Virtual Account, E-Wallet, atau Bayar Tunai di Tempat (COD) di sini.",
          placement: "top",
        },
        {
          target: "pembayaran-paid",
          title: "Pembayaran lunas & Escrow aktif!",
          body: "Dana Anda aman ditahan oleh RumaFix sampai Anda mengonfirmasi hasil kerja. Klik Lacak Pesanan Sekarang untuk memantau teknisi.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname.startsWith("/lacak/")) {
    return {
      key: "lacak",
      steps: [
        {
          target: "lacak-tracker",
          title: "Pantau 6 tahap pengerjaan secara langsung",
          body: "Ikuti progres pesanan dari Menunggu Konfirmasi, Dijadwalkan, Teknisi Menuju Lokasi, Pengerjaan, Cek Hasil, hingga Selesai. Ketuk nomor tahap untuk melihat detail tiap langkah.",
          placement: "bottom",
        },
        {
          target: "lacak-addon-gate",
          title: "Persetujuan biaya tambahan (anti getok harga)",
          body: "Jika teknisi mengajukan komponen tambahan di tengah pekerjaan, cek fotonya lalu klik Setuju atau Tolak. Biaya tidak akan ditambahkan tanpa izin Anda.",
          placement: "bottom",
        },
        {
          target: "lacak-confirm-gate",
          title: "Cek hasil & konfirmasi pekerjaan selesai",
          body: "Setelah teknisi selesai dan mengunggah foto Sebelum–Sesudah, periksa hasilnya lalu tekan Konfirmasi Selesai untuk melepas dana Escrow & mengaktifkan garansi 7 hari.",
          placement: "bottom",
        },
        {
          target: "lacak-evidence",
          title: "Dokumentasi foto Sebelum & Sesudah",
          body: "Bandingkan kondisi sebelum dan sesudah pengerjaan yang diunggah teknisi sebagai bukti kualitas kerja.",
          placement: "top",
        },
        {
          target: "lacak-protection",
          title: "Status Escrow, garansi 7 hari & pembatalan",
          body: "Pantau status keamanan dana Escrow Anda, ajukan klaim garansi jika ada kendala, atau batalkan pesanan sebelum pengerjaan dimulai.",
          placement: "top",
        },
        {
          target: "lacak-actions-bar",
          title: "Segarkan status & bagikan info kunjungan",
          body: "Tekan Segarkan untuk memperbarui status terbaru, atau Bagikan Kunjungan untuk mengirim detail teknisi ke keluarga demi keamanan.",
          placement: "bottom",
        },
      ],
    };
  }

  if (pathname.startsWith("/ulasan/")) {
    return {
      key: "ulasan",
      steps: [
        {
          target: "ulasan-form",
          title: "Beri rating & ulasan hasil pekerjaan",
          body: "Pilih bintang, tandai aspek kualitas seperti Tepat Waktu atau Rapi, dan unggah foto hasil kerja untuk membantu pelanggan lain serta mendapat bonus poin.",
          placement: "bottom",
        },
      ],
    };
  }

  if (pathname === "/pesanan") {
    return {
      key: "pesanan",
      steps: [
        {
          target: "pesanan-list",
          title: "Semua pesanan & pelacakan Anda",
          body: "Klik kartu pesanan untuk melacak posisi teknisi, menyetujui biaya tambahan, mengonfirmasi pekerjaan selesai, atau mengajukan garansi 7 hari.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/asisten-ai") {
    return {
      key: "asisten-ai",
      steps: [
        {
          target: "ai-chat-panel",
          title: "Konsultasi perawatan rumah 24 jam",
          body: "Ketik keluhan rumah Anda atau pilih pertanyaan cepat di bawah untuk rekomendasi layanan dan rentang tarif wajar SkillPrice.",
          placement: "bottom",
        },
      ],
    };
  }

  if (pathname === "/profil") {
    return {
      key: "profil",
      steps: [
        {
          target: "profil-addresses",
          title: "Simpan daftar alamat hunian",
          body: "Tambahkan alamat rumah, kos, atau apartemen agar proses pemesanan berikutnya lebih cepat.",
          placement: "top",
        },
        {
          target: "profil-home-health",
          title: "Buku Servis Rumah",
          body: "Catat perangkat penting seperti AC atau pompa air untuk mendapat pengingat servis rutin otomatis.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/mitra") {
    return {
      key: "mitra",
      steps: [
        {
          target: "mitra-status-controls",
          title: "Status aktif, Tampilan Besar & Ganti Akun",
          body: "Nyalakan Online untuk menerima pesanan baru, atau ketuk tombol Ganti Akun untuk beralih ke akun mitra lain maupun kembali ke Mode Pelanggan.",
          placement: "bottom",
        },
        {
          target: "mitra-incoming",
          title: "Kelola pesanan masuk",
          body: "Terima atau tinjau permintaan pelanggan di sini sebelum mengunci jadwal kunjungan.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/mitra/orderan") {
    return {
      key: "mitra-orderan",
      steps: [
        {
          target: "mitra-orders-list",
          title: "Alur pengerjaan bertahap",
          body: "Perbarui status kunjungan, unggah dokumentasi Sebelum & Sesudah, dan ajukan material tambahan di sini.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/mitra/bengkel") {
    return {
      key: "mitra-bengkel",
      steps: [
        {
          target: "mitra-skillprice",
          title: "Tetapkan tarif SkillPrice",
          body: "Atur harga layanan dengan panduan acuan pasar lokal agar margin terjaga dan tampil optimal di pencarian.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/mitra/jadwal") {
    return {
      key: "mitra-jadwal",
      steps: [
        {
          target: "mitra-radius",
          title: "Atur radius & jam kerja",
          body: "Sesuaikan jarak jangkauan layanan dan jadwal operasional harian Bengkel Digital Anda.",
          placement: "top",
        },
      ],
    };
  }

  if (pathname === "/mitra/keuangan") {
    return {
      key: "mitra-keuangan",
      steps: [
        {
          target: "mitra-balances",
          title: "Saldo & pencairan transparan",
          body: "Pantau dana Escrow, tarik saldo siap cair ke rekening, dan lihat status verifikasi identitas Anda.",
          placement: "bottom",
        },
      ],
    };
  }

  return null;
}
