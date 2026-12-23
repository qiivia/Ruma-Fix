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
          placement: "left",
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
          target: "beranda-diorama",
          title: "Ketuk bagian rumah",
          body: "Pilih langsung titik kerusakan pada rumah 3D untuk menampilkan teknisi terdekat.",
          placement: "bottom",
        },
        {
          target: "beranda-categories",
          title: "6 kategori layanan",
          body: "Atau pilih kategori pekerjaan secara cepat sesuai kebutuhan perawatan rumah Anda.",
          placement: "top",
        },
        {
          target: "customer-ai-fab",
          title: "Asisten Tanya Rawat",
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
          title: "Pilih kategori & layanan",
          body: "Pilih jenis pekerjaan untuk melihat estimasi tarif wajar SkillPrice dan durasi pengerjaan.",
          placement: "bottom",
        },
        {
          target: "eksplor-ai-compare",
          title: "Bandingkan dengan AI",
          body: "Minta Tanya Rawat membandingkan mitra tercepat atau paling hemat sesuai anggaran Anda.",
          placement: "bottom",
        },
        {
          target: "eksplor-results",
          title: "Rekomendasi 1–5 terbaik",
          body: "Mitra diurutkan otomatis berdasarkan jarak, ulasan, ketepatan waktu, dan kewajaran harga.",
          placement: "top",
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
          title: "Semua pesanan Anda",
          body: "Pantau status teknisi secara langsung, setujui biaya tambahan, dan kelola garansi 7 hari dari sini.",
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
          title: "Konsultasi perawatan rumah",
          body: "Ketik keluhan rumah Anda atau pilih pertanyaan cepat di bawah untuk rekomendasi layanan dan tarif wajar.",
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
          title: "Simpan daftar alamat",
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
          title: "Status aktif & Tampilan Besar",
          body: "Nyalakan Online untuk menerima pesanan baru, atau aktifkan Tampilan Besar agar tombol lebih nyaman dibaca.",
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
