import { PrismaClient, UserRole, Gender, DwellingType, KycStatus, SkillPriceStatus, BookingStatus, PaymentMethod, EscrowStatus, TicketKind, TicketStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function makeSvgIllustration(title: string, subtitle: string, bg: string, fg: string, badge: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#FBF8F3"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" rx="24" fill="url(#g)"/>
    <circle cx="510" cy="85" r="90" fill="${fg}" opacity="0.08"/>
    <circle cx="95" cy="330" r="70" fill="${fg}" opacity="0.08"/>
    <rect x="36" y="34" width="142" height="34" rx="17" fill="${fg}"/>
    <text x="107" y="56" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">${badge}</text>
    <rect x="36" y="100" width="528" height="190" rx="18" fill="#FFFFFF" opacity="0.88"/>
    <text x="64" y="175" font-family="Inter,Arial,sans-serif" font-size="26" font-weight="800" fill="#3D3426">${title}</text>
    <text x="64" y="216" font-family="Inter,Arial,sans-serif" font-size="17" fill="#6B5F52">${subtitle}</text>
    <rect x="64" y="246" width="180" height="10" rx="5" fill="${fg}" opacity="0.35"/>
    <rect x="64" y="264" width="110" height="8" rx="4" fill="${bg}"/>
    <text x="36" y="358" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="600" fill="${fg}">Dokumentasi Terverifikasi · RawatRumah</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function main() {
  console.log("Seeding RawatRumah database...");

  // Clean existing data in reverse dependency order for idempotent re-seed
  await prisma.notification.deleteMany();
  await prisma.aiChatMessage.deleteMany();
  await prisma.aiChatSession.deleteMany();
  await prisma.supportMessage.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.warrantyClaim.deleteMany();
  await prisma.review.deleteMany();
  await prisma.bookingEvidence.deleteMany();
  await prisma.bookingAddon.deleteMany();
  await prisma.bookingStatusLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.providerPayout.deleteMany();
  await prisma.providerAvailability.deleteMany();
  await prisma.providerService.deleteMany();
  await prisma.providerVerification.deleteMany();
  await prisma.homeAsset.deleteMany();
  await prisma.address.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.skillPriceBenchmark.deleteMany();
  await prisma.serviceItem.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.promo.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("rawat123", 10);

  // 1. Categories (6 existing categories matching 3D Diorama + UI)
  const categoriesData = [
    {
      code: "CLN",
      slug: "kebersihan",
      name: "Kebersihan",
      description: "General cleaning harian, deep cleaning kamar mandi & dapur, cuci sofa/kasur, hingga bersih pasca renovasi.",
      dioramaZoneId: "kebersihan",
      themeBg: "#DCEBDD",
      themeFg: "#2F6B45",
      sortOrder: 1,
      sopJson: JSON.stringify([
        "Teknisi membawa cairan pembersih ramah anak & kain microfiber terpisah untuk dapur dan kamar mandi.",
        "Pemeriksaan area bersama pelanggan sebelum pengerjaan dan foto bukti Before–After wajib diunggah.",
        "Garansi pembersihan ulang 7 hari jika ada area dalam daftar kerja yang terlewat."
      ]),
      safetyNotice: null,
      services: [
        { slug: "general-cleaning", name: "Bersih rumah harian & general cleaning", description: "Sapu, pel, lap debu furnitur, rapikan ruangan dan buang sampah untuk rumah/kos.", estimatedDurationMin: 120, isPopular: true, unitLabel: "sesi (2 jam)", floor: 75000, min: 95000, med: 120000, max: 155000 },
        { slug: "deep-cleaning-kamar-mandi-dapur", name: "Deep cleaning kamar mandi & dapur", description: "Pembersihan kerak membandel, minyak dapur, nat keramik, exhaust, dan sanitasi total.", estimatedDurationMin: 180, isPopular: false, unitLabel: "paket", floor: 150000, min: 190000, med: 240000, max: 300000 },
        { slug: "cuci-sofa-kasur-karpet", name: "Cuci sofa, kasur, karpet & gorden", description: "Wet-vacuum ekstraksi tungau & noda untuk sofa 3-seater, kasur queen, atau karpet.", estimatedDurationMin: 90, isPopular: false, unitLabel: "unit", floor: 90000, min: 120000, med: 150000, max: 200000 },
        { slug: "bersih-pasca-renovasi", name: "Bersih setelah renovasi / pindahan", description: "Pembersihan debu semen, bekas cat ringan, kaca, dan seluruh lantai siap huni.", estimatedDurationMin: 240, isPopular: false, unitLabel: "paket", floor: 220000, min: 280000, med: 350000, max: 450000 }
      ]
    },
    {
      code: "ELK",
      slug: "listrik",
      name: "Listrik",
      description: "Penanganan korsleting, MCB sering turun, stopkontak, pasang lampu, instalasi kabel, dan tambah daya.",
      dioramaZoneId: "listrik",
      themeBg: "#F5E6C8",
      themeFg: "#8A5A12",
      sortOrder: 2,
      sopJson: JSON.stringify([
        "Teknisi wajib mematikan MCB utama dan mengecek tegangan dengan tespen/multimeter sebelum menyentuh kabel.",
        "Penggunaan material berstandar SNI; penggantian komponen di luar paket wajib diajukan via Add-On dan disetujui pelanggan.",
        "Uji beban dan foto hasil perapihan panel/titik listrik sebelum konfirmasi selesai."
      ]),
      safetyNotice: "Peringatan Keselamatan Listrik: Jika tercium bau kabel terbakar, muncul percikan api, atau stopkontak meleleh, SEGERA matikan sakelar utama (MCB) dan jangan menyentuh kabel dengan tangan basah.",
      services: [
        { slug: "cek-korsleting-mcb", name: "Korsleting & MCB sering turun", description: "Diagnosa jalur korsleting, pengecekan beban MCB, dan perapihan sambungan aman.", estimatedDurationMin: 60, isPopular: true, unitLabel: "kunjungan", floor: 70000, min: 90000, med: 115000, max: 155000 },
        { slug: "ganti-stopkontak-sakelar", name: "Ganti / tambah stopkontak & sakelar", description: "Pemasangan atau penggantian titik stopkontak/sakelar standar SNI rapi.", estimatedDurationMin: 45, isPopular: false, unitLabel: "titik", floor: 50000, min: 65000, med: 85000, max: 115000 },
        { slug: "pasang-lampu", name: "Pasang lampu & fitting", description: "Pemasangan lampu LED downlight, lampu gantung, atau penggantian fitting plafon.", estimatedDurationMin: 45, isPopular: false, unitLabel: "titik", floor: 45000, min: 60000, med: 80000, max: 110000 },
        { slug: "cek-instalasi-kabel", name: "Cek, pasang / ganti instalasi kabel", description: "Audit jalur kabel rumah, penarikan kabel baru dengan pipa conduit, dan grounding.", estimatedDurationMin: 120, isPopular: false, unitLabel: "paket", floor: 130000, min: 170000, med: 220000, max: 290000 },
        { slug: "bantuan-tambah-daya-pln", name: "Bantuan pengajuan tambah daya PLN", description: "Pengecekan kesiapan SLO/MCB rumah dan pendampingan persiapan instalasi tambah daya.", estimatedDurationMin: 90, isPopular: false, unitLabel: "layanan", floor: 100000, min: 125000, med: 160000, max: 210000 }
      ]
    },
    {
      code: "PLB",
      slug: "air",
      name: "Air & Saluran",
      description: "Pipa & keran bocor, saluran mampet, servis kloset, pompa air, kuras toren, dan sedot septic tank.",
      dioramaZoneId: "air",
      themeBg: "#D5E3EE",
      themeFg: "#3B5163",
      sortOrder: 3,
      sopJson: JSON.stringify([
        "Teknisi menutup katup air utama sebelum pembongkaran keran atau sambungan pipa.",
        "Uji tekanan air dan cek rembesan selama minimal 10 menit setelah perbaikan selesai.",
        "Setiap suku cadang tambahan (seal, pipa PVC, otomatis pompa) wajib disetujui lewat menu Add-On."
      ]),
      safetyNotice: "Peringatan Kebocoran Air: Jika pipa utama pecah atau air menggenangi area dekat stopkontak listrik, segera tutup keran meteran utama (PDAM/toren) dan matikan MCB ruangan terkait.",
      services: [
        { slug: "pipa-bocor-keran", name: "Pipa bocor & perbaikan keran", description: "Perbaikan kebocoran sambungan pipa PVC/PPR, penggantian keran, dan seal bocor.", estimatedDurationMin: 60, isPopular: true, unitLabel: "titik", floor: 60000, min: 80000, med: 100000, max: 140000 },
        { slug: "saluran-mampet", name: "Saluran mampet (wastafel & kamar mandi)", description: "Pelancaran saluran tersumbat menggunakan spiral auger tanpa membongkar keramik.", estimatedDurationMin: 60, isPopular: false, unitLabel: "saluran", floor: 80000, min: 100000, med: 130000, max: 175000 },
        { slug: "perbaiki-kloset", name: "Perbaiki kloset & flush", description: "Servis pelampung tangki kloset duduk, kebocoran dasar, atau pasang jet shower.", estimatedDurationMin: 60, isPopular: false, unitLabel: "unit", floor: 70000, min: 90000, med: 120000, max: 160000 },
        { slug: "servis-pompa-air", name: "Servis / pasang pompa air", description: "Perbaikan pompa air tidak menyedot, ganti otomatis/kapasitor, atau instalasi pompa baru.", estimatedDurationMin: 90, isPopular: false, unitLabel: "unit", floor: 80000, min: 100000, med: 135000, max: 185000 },
        { slug: "kuras-toren", name: "Kuras toren & bersihkan lumut", description: "Pembersihan tandon air 500–1500L dari lumut dan endapan serta cek pelampung.", estimatedDurationMin: 90, isPopular: false, unitLabel: "toren", floor: 90000, min: 115000, med: 150000, max: 200000 },
        { slug: "sedot-septic-tank", name: "Sedot septic tank", description: "Layanan penyedotan septic tank rumah/kos bersih dan tuntas dengan armada lokal.", estimatedDurationMin: 90, isPopular: false, unitLabel: "tangki", floor: 250000, min: 320000, med: 400000, max: 520000 }
      ]
    },
    {
      code: "ELX",
      slug: "elektronik",
      name: "Elektronik & AC",
      description: "Cuci AC rutin, isi freon, bongkar pasang AC, kulkas, mesin cuci, TV, hingga water heater.",
      dioramaZoneId: "elektronik",
      themeBg: "#DDE6EE",
      themeFg: "#4F6272",
      sortOrder: 4,
      sopJson: JSON.stringify([
        "Pengecekan suhu hembusan awal & arus ampere AC sebelum dicuci dengan plastik pelindung anti-ciprat.",
        "Pembersihan filter, evaporator indoor, saluran pembuangan (anti-netes), dan kondensor outdoor.",
        "Pengisian freon atau ganti kapasitor HANYA dilakukan jika terbukti kurang/rusak dan disetujui lewat Add-On."
      ]),
      safetyNotice: "Peringatan Elektronik & AC: Jika unit AC/water heater mengeluarkan bau gosong atau menyetrum saat disentuh, segera cabut steker atau matikan MCB khusus unit tersebut.",
      services: [
        { slug: "cuci-ac-rutin", name: "Cuci AC rutin (0.5 – 2 PK)", description: "Cuci indoor & outdoor, pembersihan saluran drainase anti-bocor, dan cek tekanan dingin.", estimatedDurationMin: 60, isPopular: true, unitLabel: "unit", floor: 65000, min: 80000, med: 100000, max: 130000 },
        { slug: "isi-freon-cek-bocor-ac", name: "Tambah freon & cek kebocoran AC", description: "Deteksi kebocoran pipa freon, vakum bila perlu, dan pengisian freon R32/R410A.", estimatedDurationMin: 75, isPopular: false, unitLabel: "unit", floor: 140000, min: 175000, med: 220000, max: 280000 },
        { slug: "bongkar-pasang-ac", name: "Bongkar pasang AC", description: "Jasa bongkar unit AC aman tanpa buang freon dan pemasangan kembali di lokasi baru.", estimatedDurationMin: 120, isPopular: false, unitLabel: "unit", floor: 220000, min: 275000, med: 340000, max: 430000 },
        { slug: "servis-kulkas-mesin-cuci-tv", name: "Servis kulkas, mesin cuci & TV", description: "Diagnosa dan perbaikan kulkas tidak dingin, mesin cuci tidak berputar/drain, atau TV.", estimatedDurationMin: 90, isPopular: false, unitLabel: "unit", floor: 85000, min: 110000, med: 150000, max: 210000 },
        { slug: "servis-water-heater", name: "Servis water heater, kipas & dispenser", description: "Perbaikan water heater tidak panas, pembersihan kerak elemen, dan cek kebocoran katup.", estimatedDurationMin: 75, isPopular: false, unitLabel: "unit", floor: 80000, min: 100000, med: 135000, max: 185000 }
      ]
    },
    {
      code: "BGN",
      slug: "bangunan",
      name: "Bangunan",
      description: "Atap bocor & talang, cat dinding, tambal retak/rembes, keramik, plafon, pintu, dan bracket TV.",
      dioramaZoneId: "bangunan",
      themeBg: "#EBD9C6",
      themeFg: "#7A5A3A",
      sortOrder: 5,
      sopJson: JSON.stringify([
        "Pelindungan area lantai dan perabot dengan terpal plastik sebelum pengecatan atau penambalan.",
        "Transparansi rincian bahan bangunan (cat, waterproofing, semen instan) lewat Add-On jika disediakan teknisi.",
        "Area kerja dibersihkan kembali setelah selesai dan difoto Before–After."
      ]),
      safetyNotice: "Keselamatan Kerja Ketinggian: Untuk perbaikan atap saat hujan deras atau angin kencang, jadwal dapat disesuaikan demi keselamatan teknisi.",
      services: [
        { slug: "atap-bocor-talang", name: "Perbaikan atap bocor & talang", description: "Pelacakan titik bocor genteng/dak, pelapisan waterproofing, dan pembersihan talang.", estimatedDurationMin: 120, isPopular: true, unitLabel: "area", floor: 120000, min: 150000, med: 200000, max: 270000 },
        { slug: "cat-dinding", name: "Cat dinding & plafon", description: "Pengecatan ulang rapi untuk 1 kamar/ruangan termasuk tambal lubang paku ringan.", estimatedDurationMin: 240, isPopular: false, unitLabel: "ruangan", floor: 180000, min: 230000, med: 300000, max: 400000 },
        { slug: "dinding-retak-lembap", name: "Tambal dinding retak / rembes", description: "Perbaikan retak rambut, pengelupasan cat lembap, plamir, dan cat pelapis anti-rembes.", estimatedDurationMin: 150, isPopular: false, unitLabel: "area", floor: 130000, min: 165000, med: 215000, max: 280000 },
        { slug: "keramik-plafon", name: "Perbaikan keramik & plafon", description: "Penggantian keramik pecah/kopong atau tambal plafon gypsum rusak.", estimatedDurationMin: 150, isPopular: false, unitLabel: "area", floor: 140000, min: 175000, med: 230000, max: 310000 },
        { slug: "pintu-jendela-kunci", name: "Servis pintu, jendela & kunci", description: "Ganti handle/kunci pintu, setel engsel pintu seret, dan perbaikan rel jendela.", estimatedDurationMin: 60, isPopular: false, unitLabel: "unit", floor: 65000, min: 85000, med: 110000, max: 150000 },
        { slug: "pasang-rak-bracket", name: "Pasang rak dinding / bracket TV", description: "Pengeboran presisi dengan waterpass untuk bracket TV, ambalan, atau gorden.", estimatedDurationMin: 60, isPopular: false, unitLabel: "unit", floor: 60000, min: 80000, med: 105000, max: 145000 }
      ]
    },
    {
      code: "PRB",
      slug: "perabotan",
      name: "Perabotan",
      description: "Perbaikan kursi/meja/lemari, ganti busa sofa, poles kayu, rakit furnitur, dan kitchen set.",
      dioramaZoneId: "perabotan",
      themeBg: "#E5D3C1",
      themeFg: "#514635",
      sortOrder: 6,
      sopJson: JSON.stringify([
        "Pemeriksaan struktur sambungan kayu, engsel, atau rangka sebelum pembongkaran.",
        "Estimasi material (busa, kain oscar, engsel hidrolik) wajib disetujui pelanggan lewat Add-On.",
        "Uji kekokohan perabot bersama pelanggan dan unggah foto Before–After."
      ]),
      safetyNotice: null,
      services: [
        { slug: "perbaiki-kursi-meja-lemari", name: "Perbaiki kursi, meja, lemari & ranjang", description: "Perbaikan engsel lepas, rel laci macet, kaki goyang, dan penguatan rangka.", estimatedDurationMin: 75, isPopular: true, unitLabel: "unit", floor: 70000, min: 90000, med: 120000, max: 165000 },
        { slug: "ganti-busa-kain-sofa", name: "Ganti busa / kain sofa", description: "Rekondisi busa sofa kempes atau penggantian cover kain/kulit sintetis.", estimatedDurationMin: 180, isPopular: false, unitLabel: "dudukan", floor: 160000, min: 210000, med: 275000, max: 360000 },
        { slug: "poles-cat-ulang-kayu", name: "Poles, cat ulang & antirayap", description: "Plitur ulang furnitur kayu kusam dan penyemprotan perlindungan antirayap.", estimatedDurationMin: 150, isPopular: false, unitLabel: "unit", floor: 130000, min: 170000, med: 225000, max: 300000 },
        { slug: "rakit-bongkar-pasang", name: "Rakit / bongkar pasang furnitur", description: "Perakitan lemari knock-down (IKEA/Informa/lokal), meja kerja, atau dipan.", estimatedDurationMin: 90, isPopular: false, unitLabel: "unit", floor: 75000, min: 95000, med: 125000, max: 170000 },
        { slug: "servis-kitchen-set", name: "Perapihan & servis kitchen set", description: "Setel pintu kabinet dapur, ganti engsel slow-motion, dan perbaikan edging HPL.", estimatedDurationMin: 120, isPopular: false, unitLabel: "paket", floor: 120000, min: 155000, med: 205000, max: 280000 },
        { slug: "perabot-custom-ringan", name: "Perabot kayu custom ringan", description: "Pembuatan ambalan custom, meja belajar ringkas, atau modifikasi rak ruang kos.", estimatedDurationMin: 180, isPopular: false, unitLabel: "proyek", floor: 200000, min: 260000, med: 350000, max: 470000 }
      ]
    }
  ];

  const categoryMap: Record<string, { id: string; services: Record<string, { id: string; name: string; med: number; min: number; max: number; floor: number }> }> = {};

  for (const cat of categoriesData) {
    const createdCat = await prisma.serviceCategory.create({
      data: {
        code: cat.code,
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        dioramaZoneId: cat.dioramaZoneId,
        themeBg: cat.themeBg,
        themeFg: cat.themeFg,
        sortOrder: cat.sortOrder,
        sopJson: cat.sopJson,
        safetyNotice: cat.safetyNotice
      }
    });

    categoryMap[cat.slug] = { id: createdCat.id, services: {} };

    for (let idx = 0; idx < cat.services.length; idx++) {
      const svc = cat.services[idx];
      const createdSvc = await prisma.serviceItem.create({
        data: {
          categoryId: createdCat.id,
          slug: svc.slug,
          name: svc.name,
          description: svc.description,
          estimatedDurationMin: svc.estimatedDurationMin,
          isPopular: svc.isPopular,
          unitLabel: svc.unitLabel,
          iconIndex: idx,
          sortOrder: idx + 1
        }
      });

      await prisma.skillPriceBenchmark.create({
        data: {
          serviceItemId: createdSvc.id,
          city: "Sidoarjo",
          floorWarningPrice: svc.floor,
          minFairPrice: svc.min,
          medianPrice: svc.med,
          maxFairPrice: svc.max
        }
      });

      categoryMap[cat.slug].services[svc.slug] = {
        id: createdSvc.id,
        name: svc.name,
        med: svc.med,
        min: svc.min,
        max: svc.max,
        floor: svc.floor
      };
    }
  }

  // 2. Demo Customers
  const dinda = await prisma.user.create({
    data: {
      username: "dinda",
      fullName: "Dinda Rahma",
      email: "dinda@rawatrumah.id",
      phone: "081234567890",
      passwordHash,
      role: UserRole.CUSTOMER,
      gender: Gender.FEMALE,
      city: "Sidoarjo",
      district: "Waru",
      loyaltyPoints: 1250
    }
  });

  const buRina = await prisma.user.create({
    data: {
      username: "bu_rina",
      fullName: "Bu Rina Marlina",
      email: "rina@rawatrumah.id",
      phone: "081298765432",
      passwordHash,
      role: UserRole.CUSTOMER,
      gender: Gender.FEMALE,
      city: "Sidoarjo",
      district: "Waru",
      loyaltyPoints: 450
    }
  });

  const dindaHome = await prisma.address.create({
    data: {
      userId: dinda.id,
      label: "Rumah",
      dwellingType: DwellingType.RUMAH,
      city: "Sidoarjo",
      district: "Waru",
      fullAddress: "Jl. Tropodo Indah Blok C-12, Waru, Sidoarjo",
      notes: "Pagar warna krem, dekat taman masjid.",
      lat: -7.3568,
      lng: 112.7315,
      isDefault: true
    }
  });

  await prisma.address.create({
    data: {
      userId: dinda.id,
      label: "Kos Adik (Kamar 2B)",
      dwellingType: DwellingType.KOS,
      city: "Surabaya",
      district: "Gayungan",
      fullAddress: "Jl. Ketintang Baru IV No. 18, Kamar 2B, Gayungan, Surabaya",
      notes: "Hubungi ibu kos di depan saat tiba.",
      lat: -7.3195,
      lng: 112.7288,
      isDefault: false
    }
  });

  // 3. Promos
  const nextMonth = new Date(Date.now() + 45 * 86400_000);
  await prisma.promo.createMany({
    data: [
      {
        code: "RAWAT10",
        title: "Diskon Rp10.000",
        description: "Potongan langsung Rp10.000 untuk pesanan perawatan rumah bulan ini.",
        discountAmount: 10000,
        minOrderAmount: 75000,
        expiresAt: nextMonth
      },
      {
        code: "HEMATKOS",
        title: "Promo Anak Kos Rp15.000",
        description: "Hemat Rp15.000 untuk transaksi minimal Rp120.000.",
        discountAmount: 15000,
        minOrderAmount: 120000,
        expiresAt: nextMonth
      },
      {
        code: "UMKMBARU",
        title: "Dukung Teknisi Lokal Rp12.000",
        description: "Diskon Rp12.000 untuk pemesanan mitra UMKM terverifikasi.",
        discountAmount: 12000,
        minOrderAmount: 85000,
        expiresAt: nextMonth
      }
    ]
  });

  // 4. Providers (24 verified providers: 4 per category, including 1 Newly Verified UMKM per category for Fairness Boost!)
  type ProviderSeed = {
    username: string;
    email: string;
    phone: string;
    fullName: string;
    gender: Gender;
    workshopName: string;
    tagline: string;
    bio: string;
    catSlug: string;
    district: string;
    lat: number;
    lng: number;
    radius: number;
    rating: number;
    reviews: number;
    jobs: number;
    onTime: number;
    complaintFree: number;
    responseMin: number;
    priceMultiplier: number;
    isNewUmkm?: boolean;
    isOnline?: boolean;
    certs: string[];
    escrowBal?: number;
    availBal?: number;
  };

  const providerSeeds: ProviderSeed[] = [
    // --- KEBERSIHAN ---
    {
      username: "busari_clean", email: "busari@rawatrumah.id", phone: "085611000001", fullName: "Sari Wulandari", gender: Gender.FEMALE,
      workshopName: "Bu Sari Clean", tagline: "Jasa kebersihan rumah & kos teliti",
      bio: "UMKM kebersihan keluarga sejak 2021 di Waru. Membawa vacuum HEPA, alat pel terpisah, dan cairan ramah anak serta hewan peliharaan.",
      catSlug: "kebersihan", district: "Waru", lat: -7.3502, lng: 112.7398, radius: 12,
      rating: 4.9, reviews: 128, jobs: 265, onTime: 0.98, complaintFree: 0.99, responseMin: 8, priceMultiplier: 1.0,
      certs: ["KYC Terverifikasi", "SOP Higienis", "Alat Lengkap"], escrowBal: 120000, availBal: 1840000
    },
    {
      username: "tim_kinclong", email: "kinclong@rawatrumah.id", phone: "085611000002", fullName: "Hendra Kusuma", gender: Gender.MALE,
      workshopName: "Tim Kinclong Sidoarjo", tagline: "Spesialis deep cleaning & cuci sofa",
      bio: "Tim 2 orang untuk pekerjaan cepat & tuntas. Cocok untuk rumah 2 lantai, dapur berminyak, dan pembersihan pasca renovasi.",
      catSlug: "kebersihan", district: "Gedangan", lat: -7.3810, lng: 112.7280, radius: 14,
      rating: 4.8, reviews: 94, jobs: 185, onTime: 0.95, complaintFree: 0.97, responseMin: 12, priceMultiplier: 0.94,
      certs: ["KYC Terverifikasi", "Mesin Wet-Vacuum"]
    },
    {
      username: "mbak_dewi_clean", email: "dewi@rawatrumah.id", phone: "085611000003", fullName: "Dewi Lestari", gender: Gender.FEMALE,
      workshopName: "Mbak Dewi Home Care", tagline: "Bersih ramah budget untuk kamar kos & apartemen",
      bio: "Layanan pembersihan fleksibel pagi sampai sore, tarif bersahabat dan cocok untuk kamar kos maupun rumah tangga.",
      catSlug: "kebersihan", district: "Tambaksumur, Waru", lat: -7.3612, lng: 112.7521, radius: 10,
      rating: 4.7, reviews: 61, jobs: 112, onTime: 0.94, complaintFree: 0.96, responseMin: 10, priceMultiplier: 0.88,
      certs: ["KYC Terverifikasi", "Ramah Anak Kos"]
    },
    {
      username: "bagus_clean", email: "masbagus@rawatrumah.id", phone: "085611000004", fullName: "Bagus Pratama", gender: Gender.MALE,
      workshopName: "Bagus Bersih UMKM", tagline: "Mitra baru terverifikasi · teliti & bergaransi",
      bio: "UMKM kebersihan baru lulus pelatihan SOP RawatRumah. Mengutamakan ketepatan waktu dan dokumentasi rapi setiap sudut ruangan.",
      catSlug: "kebersihan", district: "Berbek, Waru", lat: -7.3485, lng: 112.7440, radius: 10,
      rating: 4.9, reviews: 2, jobs: 2, onTime: 1.0, complaintFree: 1.0, responseMin: 6, priceMultiplier: 0.92,
      isNewUmkm: true, certs: ["KYC Terverifikasi", "Lulus Pelatihan SOP"]
    },
    // --- LISTRIK ---
    {
      username: "pak_anton_listrik", email: "anton@rawatrumah.id", phone: "085611000005", fullName: "Anton Wijaya", gender: Gender.MALE,
      workshopName: "Pak Anton Listrik", tagline: "Teknisi listrik K3 & PUIL · siaga korsleting",
      bio: "Berpengalaman 11 tahun menangani korsleting, panel MCB, grounding, dan instalasi lampu rumah tinggal dengan standar PUIL.",
      catSlug: "listrik", district: "Waru", lat: -7.3525, lng: 112.7250, radius: 12,
      rating: 4.9, reviews: 142, jobs: 310, onTime: 0.97, complaintFree: 0.99, responseMin: 7, priceMultiplier: 1.0,
      certs: ["KYC Terverifikasi", "Sertifikat K3 Listrik"]
    },
    {
      username: "terang_jaya", email: "terangjaya@rawatrumah.id", phone: "085611000006", fullName: "Slamet Rahardjo", gender: Gender.MALE,
      workshopName: "Terang Jaya Teknik", tagline: "Instalasi rapi, material SNI & jelas di awal",
      bio: "Spesialis penambahan titik stopkontak, pemasangan lampu gantung, dan perapihan kabel rumah agar bebas trip MCB.",
      catSlug: "listrik", district: "Taman", lat: -7.3595, lng: 112.7055, radius: 14,
      rating: 4.8, reviews: 87, jobs: 170, onTime: 0.95, complaintFree: 0.97, responseMin: 12, priceMultiplier: 0.95,
      certs: ["KYC Terverifikasi", "Standar SNI"]
    },
    {
      username: "mas_rudi_elektro", email: "rudi@rawatrumah.id", phone: "085611000007", fullName: "Rudi Hartono", gender: Gender.MALE,
      workshopName: "Mas Rudi Elektro", tagline: "Cepat tanggap gangguan listrik ringan & tambah daya",
      bio: "Teknisi muda gesit dengan peralatan multimeter digital lengkap. Siap melayani area Waru, Rungkut, dan Gayungan.",
      catSlug: "listrik", district: "Gayungan", lat: -7.3310, lng: 112.7310, radius: 10,
      rating: 4.7, reviews: 53, jobs: 96, onTime: 0.93, complaintFree: 0.96, responseMin: 9, priceMultiplier: 0.9,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "cahaya_mandiri_umkm", email: "cahaya@rawatrumah.id", phone: "085611000008", fullName: "Fajar Nugroho", gender: Gender.MALE,
      workshopName: "Cahaya Mandiri Listrik", tagline: "Mitra baru bersertifikat · cek aman & transparan",
      bio: "Lulusan SMK Kelistrikan yang membuka jasa instalasi rumahan secara mandiri. Mengutamakan keamanan dan transparansi harga.",
      catSlug: "listrik", district: "Pepelegi, Waru", lat: -7.3620, lng: 112.7245, radius: 10,
      rating: 5.0, reviews: 3, jobs: 3, onTime: 1.0, complaintFree: 1.0, responseMin: 8, priceMultiplier: 0.92,
      isNewUmkm: true, certs: ["KYC Terverifikasi", "Sertifikat Kompetensi"]
    },
    // --- AIR & SALURAN ---
    {
      username: "pak_joko_pipa", email: "joko@rawatrumah.id", phone: "085611000009", fullName: "Joko Susilo", gender: Gender.MALE,
      workshopName: "Pak Joko Pipa", tagline: "Ahli pipa bocor, pompa air & saluran mampet",
      bio: "Lebih dari 9 tahun membantu warga Sidoarjo & Surabaya Selatan menyelesaikan kebocoran pipa tanpa bongkar berlebih.",
      catSlug: "air", district: "Waru", lat: -7.3585, lng: 112.7380, radius: 12,
      rating: 4.9, reviews: 118, jobs: 254, onTime: 0.97, complaintFree: 0.98, responseMin: 9, priceMultiplier: 1.0,
      certs: ["KYC Terverifikasi", "Spiral Auger Modern"]
    },
    {
      username: "lancar_abadi", email: "lancar@rawatrumah.id", phone: "085611000010", fullName: "Agus Setiawan", gender: Gender.MALE,
      workshopName: "Lancar Abadi Plumbing", tagline: "Spesialis saluran mampet & kuras toren higienis",
      bio: "Menangani wastafel mampet, kloset bocor, hingga kuras tandon air bersih dengan hasil diuji tekanan air.",
      catSlug: "air", district: "Sedati", lat: -7.3760, lng: 112.7580, radius: 15,
      rating: 4.8, reviews: 81, jobs: 162, onTime: 0.94, complaintFree: 0.97, responseMin: 14, priceMultiplier: 0.95,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "mas_deni_air", email: "deni@rawatrumah.id", phone: "085611000011", fullName: "Deni Kurniawan", gender: Gender.MALE,
      workshopName: "Mas Deni Pompa & Air", tagline: "Cepat untuk perbaikan keran & servis pompa",
      bio: "Tersedia setiap hari termasuk akhir pekan untuk keluhan keran patah, pompa mendengung, dan otomatis tandon.",
      catSlug: "air", district: "Rungkut", lat: -7.3260, lng: 112.7620, radius: 12,
      rating: 4.7, reviews: 49, jobs: 89, onTime: 0.93, complaintFree: 0.95, responseMin: 11, priceMultiplier: 0.89,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "tirta_muda_umkm", email: "tirtamuda@rawatrumah.id", phone: "085611000012", fullName: "Ilham Maulana", gender: Gender.MALE,
      workshopName: "Tirta Muda Plumbing", tagline: "Mitra baru terverifikasi · rapi & garansi 7 hari",
      bio: "Teknisi plumbing lokal baru di Waru dengan fokus layanan cepat untuk perbaikan keran, shower, dan saluran dapur.",
      catSlug: "air", district: "Wadungasri, Waru", lat: -7.3510, lng: 112.7485, radius: 10,
      rating: 4.8, reviews: 2, jobs: 2, onTime: 1.0, complaintFree: 1.0, responseMin: 7, priceMultiplier: 0.93,
      isNewUmkm: true, certs: ["KYC Terverifikasi"]
    },
    // --- ELEKTRONIK & AC ---
    {
      username: "pakbudi_servis", email: "pakbudi@rawatrumah.id", phone: "085611000013", fullName: "Budi Santoso", gender: Gender.MALE,
      workshopName: "Pak Budi Servis", tagline: "Cuci AC jujur, tidak asal tawarkan freon",
      bio: "Teknisi AC dan elektronik rumah tangga berpengalaman 10 tahun di Waru. Selalu cek tekanan ampere & suhu sebelum dan sesudah kerja.",
      catSlug: "elektronik", district: "Waru", lat: -7.3545, lng: 112.7358, radius: 12,
      rating: 4.8, reviews: 136, jobs: 298, onTime: 0.97, complaintFree: 0.98, responseMin: 8, priceMultiplier: 1.0,
      certs: ["KYC Terverifikasi", "Sertifikat Teknisi AC"], escrowBal: 115000, availBal: 2150000
    },
    {
      username: "dingin_teknik", email: "dingin@rawatrumah.id", phone: "085611000014", fullName: "Wahyu Hidayat", gender: Gender.MALE,
      workshopName: "Dingin Teknik AC", tagline: "Spesialis AC inverter, bongkar pasang & freon",
      bio: "Tim teknisi khusus AC split & inverter, lengkap dengan pompa vakum digital dan alat deteksi kebocoran pipa.",
      catSlug: "elektronik", district: "Gedangan", lat: -7.3755, lng: 112.7265, radius: 14,
      rating: 4.9, reviews: 104, jobs: 221, onTime: 0.96, complaintFree: 0.99, responseMin: 11, priceMultiplier: 1.08,
      certs: ["KYC Terverifikasi", "Spesialis Inverter"]
    },
    {
      username: "mas_arif_servis", email: "arif@rawatrumah.id", phone: "085611000015", fullName: "Arif Rahman", gender: Gender.MALE,
      workshopName: "Mas Arif Elektronik", tagline: "Kulkas, mesin cuci, water heater & cuci AC hemat",
      bio: "Melayani berbagai kerusakan elektronik rumah tangga dan cuci AC harian untuk rumah dan kos-kosan sekitar Waru.",
      catSlug: "elektronik", district: "Wonocolo", lat: -7.3295, lng: 112.7395, radius: 11,
      rating: 4.7, reviews: 67, jobs: 130, onTime: 0.93, complaintFree: 0.95, responseMin: 12, priceMultiplier: 0.9,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "sejuk_jaya_umkm", email: "sejukjaya@rawatrumah.id", phone: "085611000016", fullName: "Bayu Saputra", gender: Gender.MALE,
      workshopName: "Sejuk Jaya AC (UMKM)", tagline: "Mitra baru terverifikasi · bersih tanpa cipratan",
      bio: "Teknisi AC lokal bersertifikat BLK yang baru bergabung di RawatRumah. Membawa plastik pelindung AC & alat steam tekanan pas.",
      catSlug: "elektronik", district: "Tropodo, Waru", lat: -7.3601, lng: 112.7422, radius: 10,
      rating: 5.0, reviews: 2, jobs: 2, onTime: 1.0, complaintFree: 1.0, responseMin: 6, priceMultiplier: 0.92,
      isNewUmkm: true, certs: ["KYC Terverifikasi", "Lulusan BLK Pendingin"]
    },
    // --- BANGUNAN ---
    {
      username: "rapi_jaya", email: "rapijaya@rawatrumah.id", phone: "085611000017", fullName: "Sutrisno", gender: Gender.MALE,
      workshopName: "Rapi Jaya Bangunan", tagline: "Atap bocor, waterproofing, cat & keramik rapi",
      bio: "Tim tukang bangunan berpengalaman untuk renovasi ringan rumah tinggal. Selalu membersihkan sisa pekerjaan sebelum pulang.",
      catSlug: "bangunan", district: "Waru", lat: -7.3690, lng: 112.7385, radius: 13,
      rating: 4.8, reviews: 96, jobs: 194, onTime: 0.96, complaintFree: 0.98, responseMin: 12, priceMultiplier: 1.0,
      certs: ["KYC Terverifikasi", "Tim Tukang Rapi"]
    },
    {
      username: "pak_slamet_tukang", email: "slamet@rawatrumah.id", phone: "085611000018", fullName: "Slamet Riyadi", gender: Gender.MALE,
      workshopName: "Pak Slamet Renovasi", tagline: "Spesialis dinding rembes, plafon & cat kamar",
      bio: "Berpengalaman menangani tembok rembes musim hujan, perbaikan plafon gypsum, dan pengecatan interior cepat kering.",
      catSlug: "bangunan", district: "Taman", lat: -7.3572, lng: 112.7105, radius: 14,
      rating: 4.9, reviews: 78, jobs: 158, onTime: 0.97, complaintFree: 0.98, responseMin: 15, priceMultiplier: 1.04,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "karya_bangun", email: "karyabangun@rawatrumah.id", phone: "085611000019", fullName: "Darmawan", gender: Gender.MALE,
      workshopName: "Karya Bangun Lokal", tagline: "Pasang bracket TV, pintu seret & kunci cepat",
      bio: "Menerima pekerjaan pertukangan skala kecil tanpa minimal proyek — mulai ganti kunci pintu sampai pasang rak dinding.",
      catSlug: "bangunan", district: "Sidoarjo Kota", lat: -7.4050, lng: 112.7190, radius: 15,
      rating: 4.7, reviews: 52, jobs: 105, onTime: 0.92, complaintFree: 0.96, responseMin: 14, priceMultiplier: 0.9,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "griyakita_umkm", email: "griyakita@rawatrumah.id", phone: "085611000020", fullName: "Eko Prasetyo", gender: Gender.MALE,
      workshopName: "Griya Kita Pertukangan", tagline: "Mitra baru terverifikasi · rapi & transparan",
      bio: "Bengkel pertukangan mikro di Waru yang menerima perbaikan ringan rumah dan kamar kos dengan estimasi bahan transparan.",
      catSlug: "bangunan", district: "Kureksari, Waru", lat: -7.3580, lng: 112.7220, radius: 10,
      rating: 4.9, reviews: 1, jobs: 1, onTime: 1.0, complaintFree: 1.0, responseMin: 9, priceMultiplier: 0.93,
      isNewUmkm: true, certs: ["KYC Terverifikasi"]
    },
    // --- PERABOTAN ---
    {
      username: "mebel_pakhar", email: "pakhar@rawatrumah.id", phone: "085611000021", fullName: "Haryanto", gender: Gender.MALE,
      workshopName: "Mebel Pak Har", tagline: "Reparasi kayu, engsel lemari & kitchen set",
      bio: "Pengrajin mebel lokal selama 14 tahun. Menerima perbaikan engsel, laci macet, poles kayu, hingga perapihan kitchen set.",
      catSlug: "perabotan", district: "Waru", lat: -7.3530, lng: 112.7285, radius: 12,
      rating: 4.9, reviews: 112, jobs: 230, onTime: 0.97, complaintFree: 0.99, responseMin: 10, priceMultiplier: 1.0,
      certs: ["KYC Terverifikasi", "Pengrajin Kayu 14 Thn"]
    },
    {
      username: "kayu_kita", email: "kayukita@rawatrumah.id", phone: "085611000022", fullName: "Yusuf Effendi", gender: Gender.MALE,
      workshopName: "Kayu Kita Workshop", tagline: "Ganti busa sofa, rakit furnitur & custom ringan",
      bio: "Workshop mebel dan sofa rumahan. Rapi mengerjakan perakitan furnitur knock-down dan penggantian busa/cover sofa.",
      catSlug: "perabotan", district: "Gedangan", lat: -7.3720, lng: 112.7350, radius: 14,
      rating: 4.8, reviews: 74, jobs: 148, onTime: 0.95, complaintFree: 0.97, responseMin: 13, priceMultiplier: 0.96,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "mas_yoga_rakit", email: "yoga@rawatrumah.id", phone: "085611000023", fullName: "Yoga Permana", gender: Gender.MALE,
      workshopName: "Mas Yoga Rakit & Rep", tagline: "Cepat rakit lemari, meja kerja & servis engsel",
      bio: "Spesialis perakitan furnitur modern dan perbaikan ringan untuk penghuni apartemen dan anak kos.",
      catSlug: "perabotan", district: "Gayungan", lat: -7.3340, lng: 112.7290, radius: 11,
      rating: 4.7, reviews: 45, jobs: 84, onTime: 0.94, complaintFree: 0.96, responseMin: 9, priceMultiplier: 0.89,
      certs: ["KYC Terverifikasi"]
    },
    {
      username: "jati_lestari_umkm", email: "jatilestari@rawatrumah.id", phone: "085611000024", fullName: "Rizky Aditya", gender: Gender.MALE,
      workshopName: "Jati Lestari UMKM", tagline: "Mitra baru terverifikasi · rapi & presisi",
      bio: "Pengrajin mebel muda lokal yang baru mendigitalisasi bengkelnya di RawatRumah. Fokus pada detail sambungan dan ketepatan jadwal.",
      catSlug: "perabotan", district: "Bungurasih, Waru", lat: -7.3508, lng: 112.7240, radius: 10,
      rating: 5.0, reviews: 2, jobs: 2, onTime: 1.0, complaintFree: 1.0, responseMin: 8, priceMultiplier: 0.94,
      isNewUmkm: true, certs: ["KYC Terverifikasi"]
    }
  ];

  const providerMap: Record<string, { userId: string; profileId: string }> = {};

  for (const p of providerSeeds) {
    const user = await prisma.user.create({
      data: {
        username: p.username,
        fullName: p.fullName,
        email: p.email,
        phone: p.phone,
        passwordHash,
        role: UserRole.PROVIDER,
        gender: p.gender,
        city: "Sidoarjo",
        district: p.district
      }
    });

    const verifiedDate = p.isNewUmkm
      ? new Date(Date.now() - 5 * 86400_000)
      : new Date(Date.now() - 180 * 86400_000);

    const profile = await prisma.providerProfile.create({
      data: {
        userId: user.id,
        workshopName: p.workshopName,
        tagline: p.tagline,
        bio: p.bio,
        district: p.district,
        city: "Sidoarjo",
        baseAddress: `Bengkel ${p.workshopName}, ${p.district}, Sidoarjo`,
        baseLat: p.lat,
        baseLng: p.lng,
        serviceRadiusKm: p.radius,
        isOnline: p.isOnline ?? true,
        isSlotFull: false,
        kycStatus: KycStatus.VERIFIED,
        verifiedAt: verifiedDate,
        certificationsJson: JSON.stringify(p.certs),
        completedJobsCount: p.jobs,
        onTimeRate: p.onTime,
        complaintFreeRate: p.complaintFree,
        avgRating: p.rating,
        reviewCount: p.reviews,
        responseTimeMin: p.responseMin,
        warrantyDays: 7,
        commissionWaiverRemaining: p.isNewUmkm ? 3 : 0,
        walletEscrowBalance: p.escrowBal ?? 0,
        walletAvailableBalance: p.availBal ?? (p.jobs * 65000)
      }
    });

    providerMap[p.username] = { userId: user.id, profileId: profile.id };

    await prisma.providerVerification.create({
      data: {
        providerId: profile.id,
        ktpNumberMasked: "3515**********0001",
        ktpImageUrl: makeSvgIllustration("e-KTP Terverifikasi", p.fullName, "#DCEBDD", "#2F6B45", "KYC VALID"),
        selfieImageUrl: makeSvgIllustration("Swafoto Verifikasi", p.workshopName, "#DDE6EE", "#4F6272", "MATCH 99%"),
        certificateUrlsJson: JSON.stringify([]),
        status: KycStatus.VERIFIED,
        notes: "Identitas dan domisili bengkel telah diverifikasi.",
        reviewedAt: verifiedDate
      }
    });

    // Availability (Mon-Sun 08:00-18:00)
    await prisma.providerAvailability.createMany({
      data: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
        providerId: profile.id,
        dayOfWeek,
        isEnabled: dayOfWeek !== 0 || p.catSlug === "listrik" || p.catSlug === "air" || p.catSlug === "elektronik" || p.catSlug === "kebersihan",
        startTime: "08:00",
        endTime: "18:00",
        maxDailySlots: 6
      }))
    });

    // Services with SkillPrice
    const catInfo = categoryMap[p.catSlug];
    for (const [, svc] of Object.entries(catInfo.services)) {
      const rawPrice = Math.round((svc.med * p.priceMultiplier) / 5000) * 5000;
      let spStatus: SkillPriceStatus = SkillPriceStatus.FAIR;
      if (rawPrice < svc.floor) spStatus = SkillPriceStatus.LOW_WARNING;
      else if (rawPrice > svc.max) spStatus = SkillPriceStatus.PREMIUM;

      await prisma.providerService.create({
        data: {
          providerId: profile.id,
          serviceItemId: svc.id,
          price: rawPrice,
          warrantyDays: 7,
          isActive: true,
          skillPriceStatus: spStatus
        }
      });
    }

    // Portfolio items (Before-After illustrations)
    const catMeta = categoriesData.find((c) => c.slug === p.catSlug)!;
    await prisma.portfolioItem.createMany({
      data: [
        {
          providerId: profile.id,
          categoryId: catInfo.id,
          title: `${catMeta.services[0].name} — Area ${p.district}`,
          description: "Pengerjaan rapi sesuai SOP RawatRumah dengan dokumentasi lengkap.",
          beforeImageUrl: makeSvgIllustration("Kondisi Sebelum", catMeta.services[0].name, "#EBD9C6", "#7A5A3A", "SEBELUM"),
          afterImageUrl: makeSvgIllustration("Hasil Sesudah", "Bersih, rapi & lolos uji fungsi", "#DCEBDD", "#2F6B45", "SESUDAH"),
          isAutoFromBooking: true
        },
        {
          providerId: profile.id,
          categoryId: catInfo.id,
          title: `${catMeta.services[1].name} — Hunian Keluarga`,
          description: "Tuntas tepat waktu tanpa biaya tersembunyi.",
          beforeImageUrl: makeSvgIllustration("Inspeksi Awal", catMeta.services[1].name, "#F5E6C8", "#8A5A12", "SEBELUM"),
          afterImageUrl: makeSvgIllustration("Selesai & Bergaransi", "Garansi layanan 7 hari aktif", "#DDE6EE", "#4F6272", "SESUDAH"),
          isAutoFromBooking: true
        }
      ]
    });
  }

  // 5. Home Health Log (Buku Servis Rumah) for Dinda
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400_000);
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400_000);

  await prisma.homeAsset.createMany({
    data: [
      {
        userId: dinda.id,
        addressId: dindaHome.id,
        categoryId: categoryMap["elektronik"].id,
        name: "AC Kamar 1 (1 PK Inverter)",
        dioramaZoneId: "elektronik",
        lastServicedAt: daysAgo(92),
        intervalDays: 90,
        nextDueAt: daysAgo(2),
        notes: "Terakhir dicuci 3 bulan lalu, waktunya cuci rutin agar hemat listrik."
      },
      {
        userId: dinda.id,
        addressId: dindaHome.id,
        categoryId: categoryMap["air"].id,
        name: "Pompa Air & Toren 1000L",
        dioramaZoneId: "air",
        lastServicedAt: daysAgo(75),
        intervalDays: 180,
        nextDueAt: daysFromNow(105),
        notes: "Kuras toren dan cek otomatis pompa setiap 6 bulan."
      },
      {
        userId: dinda.id,
        addressId: dindaHome.id,
        categoryId: categoryMap["listrik"].id,
        name: "Panel Listrik 2200W",
        dioramaZoneId: "listrik",
        lastServicedAt: daysAgo(340),
        intervalDays: 365,
        nextDueAt: daysFromNow(25),
        notes: "Pengecekan tahunan kekencangan baut MCB & grounding."
      }
    ]
  });

  // 6. Bookings for Dinda (Active ON_THE_WAY, Incoming for Bu Sari, 2 Completed with reviews)
  const pakBudi = providerMap["pakbudi_servis"];
  const buSari = providerMap["busari_clean"];
  const rapiJaya = providerMap["rapi_jaya"];

  // 6A. Active Order (#RR-20261220-0123) — Cuci AC with Pak Budi, Stage 3 (ON_THE_WAY)
  const activeBooking = await prisma.booking.create({
    data: {
      bookingCode: "RR-20261220-0123",
      customerId: dinda.id,
      providerId: pakBudi.profileId,
      serviceItemId: categoryMap["elektronik"].services["cuci-ac-rutin"].id,
      addressId: dindaHome.id,
      dwellingType: DwellingType.RUMAH,
      unitEstimate: "1 unit AC 1 PK Kamar Utama",
      customerNotes: "AC kurang dingin dan sempat menetes sedikit di bagian kanan.",
      scheduledDate: "Hari ini",
      scheduledSlot: "15:00 WIB",
      status: BookingStatus.ON_THE_WAY,
      basePrice: 120000,
      approvedAddonsTotal: 0,
      platformFee: 5000,
      commissionRate: 0.05,
      commissionAmount: 6000,
      discountAmount: 10000,
      promoCode: "RAWAT10",
      totalPrice: 115000,
      paymentMethod: PaymentMethod.QRIS,
      addressPinUnlockedAt: daysAgo(0),
      warrantyDays: 7
    }
  });

  await prisma.payment.create({
    data: {
      bookingId: activeBooking.id,
      method: PaymentMethod.QRIS,
      amount: 115000,
      escrowStatus: EscrowStatus.HELD_IN_ESCROW,
      transactionCode: "TX-RR-20261220-0123",
      expiresAt: daysFromNow(1),
      paidAt: new Date(now.getTime() - 45 * 60_000)
    }
  });

  await prisma.bookingStatusLog.createMany({
    data: [
      { bookingId: activeBooking.id, fromStatus: null, toStatus: BookingStatus.PENDING_PAYMENT, actorId: dinda.id, actorRole: "CUSTOMER", note: "Pesanan dibuat" },
      { bookingId: activeBooking.id, fromStatus: BookingStatus.PENDING_PAYMENT, toStatus: BookingStatus.PAID_WAITING_CONFIRM, actorId: dinda.id, actorRole: "CUSTOMER", note: "Pembayaran QRIS lunas, dana ditahan aman di escrow" },
      { bookingId: activeBooking.id, fromStatus: BookingStatus.PAID_WAITING_CONFIRM, toStatus: BookingStatus.SCHEDULED, actorId: pakBudi.userId, actorRole: "PROVIDER", note: "Pesanan diterima Pak Budi Servis untuk slot 15:00 WIB" },
      { bookingId: activeBooking.id, fromStatus: BookingStatus.SCHEDULED, toStatus: BookingStatus.ON_THE_WAY, actorId: pakBudi.userId, actorRole: "PROVIDER", note: "Teknisi sedang menuju lokasi (estimasi ±8 menit)" }
    ]
  });

  // 6B. Incoming Order for Bu Sari Clean (from Bu Rina) so Provider Demo immediately has an order to accept!
  const buRinaHome = await prisma.address.create({
    data: {
      userId: buRina.id,
      label: "Rumah Bu Rina",
      dwellingType: DwellingType.RUMAH,
      city: "Sidoarjo",
      district: "Waru",
      fullAddress: "Perum Rewwin Jl. Merpati No. 21, Waru, Sidoarjo",
      lat: -7.3592,
      lng: 112.7410,
      isDefault: true
    }
  });

  const incomingBooking = await prisma.booking.create({
    data: {
      bookingCode: "RR-20261222-0128",
      customerId: buRina.id,
      providerId: buSari.profileId,
      serviceItemId: categoryMap["kebersihan"].services["general-cleaning"].id,
      addressId: buRinaHome.id,
      dwellingType: DwellingType.RUMAH,
      unitEstimate: "Rumah tipe 45 (2 kamar + ruang tamu)",
      customerNotes: "Tolong fokus ruang keluarga dan jendela depan ya Bu.",
      scheduledDate: "Hari ini",
      scheduledSlot: "16:00 WIB",
      status: BookingStatus.PAID_WAITING_CONFIRM,
      basePrice: 120000,
      approvedAddonsTotal: 0,
      platformFee: 5000,
      commissionRate: 0.05,
      commissionAmount: 6000,
      discountAmount: 5000,
      totalPrice: 120000,
      paymentMethod: PaymentMethod.VA_BCA,
      addressPinUnlockedAt: now,
      warrantyDays: 7
    }
  });

  await prisma.payment.create({
    data: {
      bookingId: incomingBooking.id,
      method: PaymentMethod.VA_BCA,
      amount: 120000,
      escrowStatus: EscrowStatus.HELD_IN_ESCROW,
      transactionCode: "TX-RR-20261222-0128",
      virtualAccountNo: "8077 0812 9876 5432",
      expiresAt: daysFromNow(1),
      paidAt: new Date(now.getTime() - 6 * 60_000)
    }
  });

  await prisma.bookingStatusLog.createMany({
    data: [
      { bookingId: incomingBooking.id, fromStatus: null, toStatus: BookingStatus.PENDING_PAYMENT, actorId: buRina.id, actorRole: "CUSTOMER", note: "Pesanan dibuat" },
      { bookingId: incomingBooking.id, fromStatus: BookingStatus.PENDING_PAYMENT, toStatus: BookingStatus.PAID_WAITING_CONFIRM, actorId: buRina.id, actorRole: "CUSTOMER", note: "Pembayaran VA BCA lunas, menunggu konfirmasi mitra" }
    ]
  });

  // 6C. Completed Order 1 — General cleaning by Bu Sari Clean (with active 7-day warranty)
  const done1 = await prisma.booking.create({
    data: {
      bookingCode: "RR-20261218-0109",
      customerId: dinda.id,
      providerId: buSari.profileId,
      serviceItemId: categoryMap["kebersihan"].services["general-cleaning"].id,
      addressId: dindaHome.id,
      dwellingType: DwellingType.RUMAH,
      unitEstimate: "Rumah 1 lantai",
      scheduledDate: "18 Des 2026",
      scheduledSlot: "10:00 WIB",
      status: BookingStatus.COMPLETED,
      basePrice: 120000,
      platformFee: 5000,
      commissionRate: 0.05,
      commissionAmount: 6000,
      discountAmount: 10000,
      promoCode: "RAWAT10",
      totalPrice: 115000,
      paymentMethod: PaymentMethod.QRIS,
      addressPinUnlockedAt: daysAgo(4),
      warrantyDays: 7,
      warrantyExpiresAt: daysFromNow(5)
    }
  });

  await prisma.payment.create({
    data: {
      bookingId: done1.id,
      method: PaymentMethod.QRIS,
      amount: 115000,
      escrowStatus: EscrowStatus.RELEASED_TO_PROVIDER,
      transactionCode: "TX-RR-20261218-0109",
      expiresAt: daysAgo(4),
      paidAt: daysAgo(4),
      releasedAt: daysAgo(4)
    }
  });

  await prisma.bookingEvidence.createMany({
    data: [
      { bookingId: done1.id, phase: "BEFORE", imageUrl: makeSvgIllustration("Ruang Tamu Sebelum", "Debu & lantai belum dipel", "#EBD9C6", "#7A5A3A", "SEBELUM"), caption: "Kondisi awal ruang keluarga", uploadedById: buSari.userId },
      { bookingId: done1.id, phase: "AFTER", imageUrl: makeSvgIllustration("Ruang Tamu Sesudah", "Kinclong, wangi & tertata rapi", "#DCEBDD", "#2F6B45", "SESUDAH"), caption: "Hasil akhir general cleaning", uploadedById: buSari.userId }
    ]
  });

  await prisma.review.create({
    data: {
      bookingId: done1.id,
      customerId: dinda.id,
      providerId: buSari.profileId,
      rating: 5,
      tagsJson: JSON.stringify(["Tepat waktu", "Rapi", "Hasil bersih", "Ramah"]),
      comment: "Bu Sari sangat teliti, sudut dapur dan kamar mandi langsung kinclong tanpa bau menyengat!"
    }
  });

  // 6D. Completed Order 2 — Perbaikan keran by Rapi Jaya
  const done2 = await prisma.booking.create({
    data: {
      bookingCode: "RR-20261202-0084",
      customerId: dinda.id,
      providerId: rapiJaya.profileId,
      serviceItemId: categoryMap["bangunan"].services["pintu-jendela-kunci"].id,
      addressId: dindaHome.id,
      dwellingType: DwellingType.RUMAH,
      unitEstimate: "Pintu belakang",
      scheduledDate: "2 Des 2026",
      scheduledSlot: "14:00 WIB",
      status: BookingStatus.COMPLETED,
      basePrice: 85000,
      platformFee: 5000,
      commissionRate: 0.05,
      commissionAmount: 4250,
      discountAmount: 0,
      totalPrice: 90000,
      paymentMethod: PaymentMethod.CASH,
      addressPinUnlockedAt: daysAgo(20),
      warrantyDays: 7,
      warrantyExpiresAt: daysAgo(13)
    }
  });

  await prisma.payment.create({
    data: {
      bookingId: done2.id,
      method: PaymentMethod.CASH,
      amount: 90000,
      escrowStatus: EscrowStatus.COD_SETTLED,
      transactionCode: "TX-RR-20261202-0084",
      expiresAt: daysAgo(20),
      paidAt: daysAgo(20),
      releasedAt: daysAgo(20)
    }
  });

  await prisma.review.create({
    data: {
      bookingId: done2.id,
      customerId: dinda.id,
      providerId: rapiJaya.profileId,
      rating: 4,
      tagsJson: JSON.stringify(["Rapi", "Harga sesuai", "Jujur"]),
      comment: "Engsel pintu kembali lancar, harga jelas dari awal."
    }
  });

  // 7. Support Ticket #1023 (matching existing D13 / 17-Chat-CS prototype)
  const ticket = await prisma.supportTicket.create({
    data: {
      ticketNumber: "#1023",
      userId: dinda.id,
      bookingId: done1.id,
      subject: "Cek jadwal kunjungan ulang garansi pembersihan sudut kaca",
      kind: TicketKind.WARRANTY_CLAIM,
      status: TicketStatus.IN_PROGRESS
    }
  });

  await prisma.supportMessage.createMany({
    data: [
      {
        ticketId: ticket.id,
        senderRole: "USER",
        senderName: "Dinda Rahma",
        content: "Halo CS, saya mau cek prosedur klaim garansi 7 hari untuk pesanan General cleaning Bu Sari Clean."
      },
      {
        ticketId: ticket.id,
        senderRole: "CS_ADMIN",
        senderName: "CS RawatRumah",
        content: "Halo Dinda, klaim tiket #1023 sudah kami proses. Garansi pesanan Anda masih aktif 5 hari lagi. Silakan kirim foto bagian yang perlu dirapikan ulang agar kami jadwalkan kunjungan garansi tanpa biaya tambahan."
      }
    ]
  });

  // 8. Notifications for Dinda & Bu Sari
  await prisma.notification.createMany({
    data: [
      {
        userId: dinda.id,
        kind: "bayar",
        title: "Pembayaran Lunas",
        body: "Rp115.000 diterima via QRIS, dana ditahan aman (escrow) untuk pesanan Cuci AC.",
        targetUrl: `/lacak/${activeBooking.id}`,
        isRead: false
      },
      {
        userId: dinda.id,
        kind: "cs",
        title: "Balasan CS",
        body: "CS RawatRumah membalas tiket #1023: klaim garansi Anda sedang diproses.",
        targetUrl: `/chat-cs/${ticket.id}`,
        isRead: false
      },
      {
        userId: dinda.id,
        kind: "garansi",
        title: "Garansi Aktif",
        body: "Garansi General cleaning Bu Sari Clean aktif 5 hari lagi. Klaim bila ada kendala.",
        targetUrl: `/pesanan`,
        isRead: true
      },
      {
        userId: dinda.id,
        kind: "ulasan",
        title: "Pengingat Perawatan",
        body: "AC Kamar 1 sudah 3 bulan sejak cuci terakhir. Jadwalkan cuci rutin sekarang.",
        targetUrl: `/eksplor?kategori=elektronik`,
        isRead: false
      },
      {
        userId: buSari.userId,
        kind: "order",
        title: "Pesanan Baru Masuk!",
        body: "Bu Rina memesan General cleaning untuk Hari ini 16:00 WIB (Rp120.000 Escrow Lunas).",
        targetUrl: `/mitra/orderan`,
        isRead: false
      }
    ]
  });

  console.log("Seed completed successfully! 6 categories, 32 services, 24 verified UMKM providers, demo accounts & live orders ready.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
