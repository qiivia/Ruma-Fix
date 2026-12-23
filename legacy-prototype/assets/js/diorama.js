/*************************************************************************
     * 1. DATA KATEGORI, SUB-LAYANAN & PENYEDIA JASA (BAHASA INDONESIA)
     *************************************************************************/
    const CATEGORIES = [
      {
        id: 'kebersihan',
        name: 'Kebersihan',
        shortName: 'Kebersihan',
        icon: '🧹',
        zone: 'Zona Kiri',
        colorHex: '#38bdf8',
        description: 'Solusi kebersihan harian, deep cleaning, hingga cuci sofa dan kasur.',
        cameraTarget: { x: -2.9, y: 0.9, z: 1.5 },
        beaconPos: { x: -3.2, y: 1.75, z: 1.55 },
        services: [
          'Bersih rumah harian dan deep cleaning',
          'Bersih kamar mandi dan dapur',
          'Cuci sofa, kasur, karpet, dan gorden',
          'Bersih setelah renovasi atau pindahan'
        ],
        providers: [
          {
            id: 'k1',
            name: 'KlinKilat Home Care',
            rating: 4.9,
            reviewsCount: 312,
            distance: '1,8 km',
            area: 'Gresik Kota',
            price: 'Rp85.000',
            priceNote: 'mulai / sesi',
            response: '± 10 mnt',
            jobs: 840,
            verified: true,
            bio: 'Tim kebersihan profesional berseragam dengan peralatan vacuum HEPA dan cairan pembersih ramah anak serta hewan peliharaan.',
            specialties: ['Deep Cleaning', 'Cuci Sofa & Kasur', 'Pasca Renovasi'],
            slots: ['Hari ini, 14:00', 'Hari ini, 16:30', 'Besok, 09:00', 'Besok, 13:00'],
            reviews: [
              { user: 'Rina Marlina', stars: 5, text: 'Rumah jadi wangi dan kinclong banget, kerak kamar mandi hilang tuntas!' },
              { user: 'Budi Santoso', stars: 5, text: 'Datang tepat waktu, sopan, dan peralatan lengkap.' }
            ],
            portfolio: ['Deep Clean Rumah 2 Lantai', 'Cuci Sofa L-Shape & Karpet', 'Bersih Pasca Renovasi Dapur']
          },
          {
            id: 'k2',
            name: 'BersihRapi Nusantara',
            rating: 4.8,
            reviewsCount: 198,
            distance: '2,6 km',
            area: 'Kebomas',
            price: 'Rp75.000',
            priceNote: 'mulai / jam',
            response: '± 15 mnt',
            jobs: 520,
            verified: true,
            bio: 'Spesialis pembersihan dapur berminyak, kamar mandi, dan gorden dengan hasil higienis serta cepat.',
            specialties: ['Kamar Mandi & Dapur', 'Harian Rutin', 'Pindahan'],
            slots: ['Hari ini, 15:00', 'Besok, 08:30', 'Besok, 11:00'],
            reviews: [
              { user: 'Dewi Lestari', stars: 5, text: 'Sangat teliti di sudut-sudut lemari dapur. Recommended!' }
            ],
            portfolio: ['Kitchen Hood & Kerak Dapur', 'Bersih Apartemen Studio']
          }
        ]
      },
      {
        id: 'listrik',
        name: 'Listrik',
        shortName: 'Listrik',
        icon: '⚡',
        zone: 'Dinding Tengah',
        colorHex: '#fbbf24',
        description: 'Penanganan korsleting, MCB, instalasi kabel, stopkontak, dan lampu.',
        cameraTarget: { x: -0.35, y: 1.65, z: 0.3 },
        beaconPos: { x: -0.22, y: 2.85, z: 0.45 },
        services: [
          'Perbaikan korsleting dan MCB sering turun',
          'Ganti atau tambah stopkontak dan sakelar',
          'Pasang lampu',
          'Cek, pasang, atau ganti instalasi kabel',
          'Bantuan pengajuan tambah daya ke PLN'
        ],
        providers: [
          {
            id: 'l1',
            name: 'SetrumAman Teknik',
            rating: 4.9,
            reviewsCount: 428,
            distance: '1,2 km',
            area: 'Manyar',
            price: 'Rp95.000',
            priceNote: 'mulai / titik',
            response: '± 8 mnt',
            jobs: 1120,
            verified: true,
            bio: 'Teknisi listrik bersertifikat K3 & PUIL. Siaga 24 jam untuk gangguan korsleting, grounding, dan perapihan panel MCB.',
            specialties: ['Korsleting & MCB', 'Instalasi Kabel', 'Tambah Daya PLN'],
            slots: ['Siaga Sekarang (Darurat)', 'Hari ini, 15:30', 'Besok, 09:00'],
            reviews: [
              { user: 'Hendra Wijaya', stars: 5, text: 'Masalah MCB turun tiap nyalakan AC langsung ketemu dan rapi banget.' },
              { user: 'Siti Aisyah', stars: 5, text: 'Pemasangan lampu gantung dan sakelar cepat serta aman.' }
            ],
            portfolio: ['Perbaikan Panel MCB 3 Phase', 'Rewiring Rumah 1300VA ke 2200VA', 'Instalasi Lampu Downlight']
          },
          {
            id: 'l2',
            name: 'Cahaya Elektrik Mandiri',
            rating: 4.7,
            reviewsCount: 154,
            distance: '3,1 km',
            area: 'Gresik Kota',
            price: 'Rp70.000',
            priceNote: 'mulai / titik',
            response: '± 20 mnt',
            jobs: 410,
            verified: true,
            bio: 'Melayani pemasangan lampu hias, LED strip plafon, stopkontak tanam, dan konsultasi penghematan daya.',
            specialties: ['Pasang Lampu', 'Stopkontak & Sakelar', 'Cek Kabel'],
            slots: ['Hari ini, 17:00', 'Besok, 10:00', 'Besok, 14:00'],
            reviews: [
              { user: 'Fajar Pratama', stars: 5, text: 'Harga transparan sesuai aplikasi, kerja bersih.' }
            ],
            portfolio: ['LED Strip Ruang Keluarga', 'Penambahan 6 Titik Stopkontak']
          }
        ]
      },
      {
        id: 'air',
        name: 'Air & Saluran',
        shortName: 'Air & Pipa',
        icon: '💧',
        zone: 'Zona Kanan',
        colorHex: '#22d3ee',
        description: 'Perbaikan pipa bocor, saluran mampet, pompa air, kloset, hingga kuras toren.',
        cameraTarget: { x: 2.35, y: 1.0, z: -0.9 },
        beaconPos: { x: 2.1, y: 2.25, z: -1.1 },
        services: [
          'Perbaiki pipa bocor dan keran',
          'Atasi saluran mampet',
          'Perbaiki kloset',
          'Servis atau pasang pompa air',
          'Kuras toren',
          'Sedot septic tank'
        ],
        providers: [
          {
            id: 'a1',
            name: 'LancarJaya Plumbing',
            rating: 4.9,
            reviewsCount: 289,
            distance: '1,9 km',
            area: 'Kebomas',
            price: 'Rp90.000',
            priceNote: 'mulai / jasa',
            response: '± 12 mnt',
            jobs: 760,
            verified: true,
            bio: 'Ahli perpipaan rumah tangga tanpa bongkar berlebihan. Menggunakan mesin spiral drain cleaner untuk saluran mampet.',
            specialties: ['Saluran Mampet', 'Pipa Bocor', 'Pompa Air & Toren'],
            slots: ['Hari ini, 14:30', 'Hari ini, 16:00', 'Besok, 08:00'],
            reviews: [
              { user: 'Agus Setiawan', stars: 5, text: 'Wastafel mampet 3 hari langsung lancar dalam 20 menit!' }
            ],
            portfolio: ['Kuras Toren 1000L & Filter', 'Ganti Keran Tanam & Pipa PPR', 'Instalasi Pompa Booster']
          },
          {
            id: 'a2',
            name: 'Tirta Berkah Servis',
            rating: 4.8,
            reviewsCount: 176,
            distance: '3,4 km',
            area: 'Cerme',
            price: 'Rp110.000',
            priceNote: 'mulai / jasa',
            response: '± 18 mnt',
            jobs: 490,
            verified: true,
            bio: 'Spesialis kloset duduk/jongkok, tandon air, dan layanan sedot septic tank bersih tanpa bau.',
            specialties: ['Perbaikan Kloset', 'Kuras Toren', 'Sedot Septic Tank'],
            slots: ['Besok, 09:00', 'Besok, 13:30'],
            reviews: [
              { user: 'Nadia Putri', stars: 5, text: 'Kloset bocor halus langsung diganti pelampungnya, awet sampai sekarang.' }
            ],
            portfolio: ['Servis Kloset Duduk', 'Sedot Septic Tank Rumah Tinggal']
          }
        ]
      },
      {
        id: 'elektronik',
        name: 'Elektronik',
        shortName: 'Elektronik',
        icon: '❄️',
        zone: 'Zona Kanan',
        colorHex: '#a78bfa',
        description: 'Servis dan cuci AC, kulkas, mesin cuci, TV, water heater, dan peralatan dapur.',
        cameraTarget: { x: 2.8, y: 1.5, z: 0.9 },
        beaconPos: { x: 2.95, y: 2.95, z: -0.1 },
        services: [
          'Servis, cuci, dan bongkar pasang AC',
          'Servis kulkas, mesin cuci, dan TV',
          'Servis water heater',
          'Servis kipas angin, dispenser, dan microwave'
        ],
        providers: [
          {
            id: 'e1',
            name: 'SejukPrima Teknik AC',
            rating: 4.9,
            reviewsCount: 510,
            distance: '1,4 km',
            area: 'Gresik Kota',
            price: 'Rp75.000',
            priceNote: 'cuci AC / unit',
            response: '± 10 mnt',
            jobs: 1450,
            verified: true,
            bio: 'Bergaransi 30 hari! Teknisi spesialis AC Split/Inverter, kulkas 2 pintu, mesin cuci front loading, dan water heater.',
            specialties: ['Cuci & Servis AC', 'Kulkas & Mesin Cuci', 'Water Heater'],
            slots: ['Hari ini, 14:00', 'Hari ini, 16:00', 'Besok, 09:00', 'Besok, 11:00'],
            reviews: [
              { user: 'Dimas Saputra', stars: 5, text: 'AC jadi dingin banget lagi, pengerjaan rapi pakai plastik penampung air.' }
            ],
            portfolio: ['Cuci AC Inverter 1.5 PK', 'Perbaikan Modul Mesin Cuci', 'Pasang Water Heater Listrik']
          },
          {
            id: 'e2',
            name: 'ElectroFix Care',
            rating: 4.8,
            reviewsCount: 204,
            distance: '2,8 km',
            area: 'Manyar',
            price: 'Rp65.000',
            priceNote: 'cek & diagnosa',
            response: '± 15 mnt',
            jobs: 630,
            verified: true,
            bio: 'Menangani TV LED, microwave, dispenser panas-dingin, kipas angin, serta elektronik rumah tangga lainnya.',
            specialties: ['TV & Audio', 'Microwave & Dispenser', 'Kipas Angin'],
            slots: ['Hari ini, 15:30', 'Besok, 10:00'],
            reviews: [
              { user: 'Lia Kusuma', stars: 5, text: 'Dispenser tidak panas lagi langsung beres dalam sekali kunjungan.' }
            ],
            portfolio: ['Servis Microwave Sharp', 'Ganti Backlight TV 43 Inch']
          }
        ]
      },
      {
        id: 'bangunan',
        name: 'Bangunan / Renovasi Ringan',
        shortName: 'Renovasi',
        icon: '🧱',
        zone: 'Dinding Belakang',
        colorHex: '#fb923c',
        description: 'Tambal atap bocor, cat dinding, dinding lembap, keramik, plafon, dan pintu.',
        cameraTarget: { x: -2.0, y: 1.7, z: -1.6 },
        beaconPos: { x: -1.9, y: 3.15, z: -1.75 },
        services: [
          'Tambal atap bocor, ganti atau bersihkan talang',
          'Cat dinding',
          'Perbaiki dinding retak atau lembap',
          'Perbaiki keramik dan plafon',
          'Perbaiki pintu, jendela, dan kunci rumah',
          'Pasang rak atau bracket di dinding'
        ],
        providers: [
          {
            id: 'b1',
            name: 'KaryaTukang Pro',
            rating: 4.9,
            reviewsCount: 245,
            distance: '2,1 km',
            area: 'Kebomas',
            price: 'Rp120.000',
            priceNote: 'mulai / pekerjaan',
            response: '± 15 mnt',
            jobs: 680,
            verified: true,
            bio: 'Tukang bangunan rapi untuk pengecatan interior/eksterior, waterproofing atap bocor, perbaikan plafon gypsum, dan keramik.',
            specialties: ['Cat Dinding', 'Atap & Talang', 'Plafon & Keramik'],
            slots: ['Besok, 08:30', 'Besok, 13:00', 'Lusa, 09:00'],
            reviews: [
              { user: 'Taufik Hidayat', stars: 5, text: 'Tembok lembap di ruang tamu sekarang mulus banget setelah di-waterproofing dan cat ulang.' }
            ],
            portfolio: ['Cat Ulang Ruang Tamu 4x6m', 'Perbaikan Talang & Waterproofing', 'Pasang Bracket TV 55 Inch']
          },
          {
            id: 'b2',
            name: 'RapiBangun Mandiri',
            rating: 4.7,
            reviewsCount: 132,
            distance: '3,0 km',
            area: 'Gresik Kota',
            price: 'Rp85.000',
            priceNote: 'mulai / titik',
            response: '± 22 mnt',
            jobs: 390,
            verified: true,
            bio: 'Menerima perbaikan pintu seret, ganti handle kunci rumah, engsel jendela, dan pemasangan rak dinding presisi.',
            specialties: ['Pintu & Kunci', 'Pasang Rak/Bracket', 'Dinding Retak'],
            slots: ['Hari ini, 16:00', 'Besok, 10:00'],
            reviews: [
              { user: 'Maya Sari', stars: 5, text: 'Pemasangan rak ambalan presisi dan tidak bikin tembok kotor.' }
            ],
            portfolio: ['Ganti Smart Door Lock', 'Pasang Ambalan Dapur']
          }
        ]
      },
      {
        id: 'perabotan',
        name: 'Perabotan',
        shortName: 'Perabotan',
        icon: '🛋️',
        zone: 'Zona Kiri',
        colorHex: '#f472b6',
        description: 'Perbaikan sofa & furnitur kayu, perakitan, kitchen set, hingga perabot custom.',
        cameraTarget: { x: -1.65, y: 0.75, z: 1.0 },
        beaconPos: { x: -1.55, y: 1.85, z: 0.8 },
        services: [
          'Perbaiki kursi, meja, lemari, dan tempat tidur',
          'Ganti busa atau kain sofa',
          'Poles, cat ulang, dan antirayap perabot kayu',
          'Rakit atau bongkar pasang perabot',
          'Perbaiki atau pasang kitchen set',
          'Buat perabot custom'
        ],
        providers: [
          {
            id: 'p1',
            name: 'MebelAsri Workshop',
            rating: 4.9,
            reviewsCount: 274,
            distance: '2,3 km',
            area: 'Gresik Kota',
            price: 'Rp100.000',
            priceNote: 'mulai / jasa',
            response: '± 15 mnt',
            jobs: 590,
            verified: true,
            bio: 'Pengrajin furnitur berpengalaman untuk ganti kain & busa sofa, finishing ulang kayu jati, rakit furnitur flat-pack, dan kitchen set.',
            specialties: ['Ganti Kain Sofa', 'Perabot Kayu', 'Rakit & Kitchen Set'],
            slots: ['Besok, 09:30', 'Besok, 14:00', 'Lusa, 10:00'],
            reviews: [
              { user: 'Ratna Dewi', stars: 5, text: 'Sofa lama jadi seperti baru lagi, pilihan kainnya bagus-bagus!' }
            ],
            portfolio: ['Re-upholstery Sofa 3 Seater', 'Rakit Lemari Pakaian 3 Pintu', 'Servis Engsel Kitchen Set']
          },
          {
            id: 'p2',
            name: 'KayuKreatif Custom',
            rating: 4.8,
            reviewsCount: 165,
            distance: '3,7 km',
            area: 'Manyar',
            price: 'Rp150.000',
            priceNote: 'survey & desain',
            response: '± 25 mnt',
            jobs: 340,
            verified: true,
            bio: 'Menerima pembuatan meja kerja, backdrop TV, lemari bawah tangga, dan perawatan anti-rayap untuk seluruh perabot rumah.',
            specialties: ['Perabot Custom', 'Antirayap Kayu', 'Kitchen Set'],
            slots: ['Besok, 11:00', 'Lusa, 09:00'],
            reviews: [
              { user: 'Rizky Akbar', stars: 5, text: 'Meja kerja custom-nya kokoh dan finishing HPL-nya halus.' }
            ],
            portfolio: ['Kitchen Set Minimalis 3m', 'Backdrop TV & Credenza']
          }
        ]
      }
    ];

    /*************************************************************************
     * 2. STATE APLIKASI & UI DRAWER (3 LANGKAH)
     *************************************************************************/
    const state = {
      selectedCategoryId: null,
      selectedServiceText: null,
      selectedProviderId: null,
      selectedSlot: null,
      step: 1, // 1: Layanan, 2: Penyedia Jasa, 3: Profil & Detail
      hoveredCategoryId: null
    };

    const bottomDock = document.getElementById('bottom-dock');
    const sideDrawer = document.getElementById('side-drawer');
    const drawerTitle = document.getElementById('drawer-title');
    const drawerStepLabel = document.getElementById('drawer-step-label');
    const drawerBody = document.getElementById('drawer-body');
    const drawerBackBtn = document.getElementById('drawer-back-btn');
    const drawerCloseBtn = document.getElementById('drawer-close-btn');
    const prog1 = document.getElementById('prog-1');
    const prog2 = document.getElementById('prog-2');
    const prog3 = document.getElementById('prog-3');

    function showToast(msg) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-text').textContent = msg;
      toast.classList.remove('opacity-0', '-translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => {
        toast.classList.add('opacity-0', '-translate-y-2');
        toast.classList.remove('opacity-100', 'translate-y-0');
      }, 2800);
    }

    function renderBottomDock() {
      bottomDock.innerHTML = '';
      CATEGORIES.forEach(cat => {
        const btn = document.createElement('button');
        const isActive = state.selectedCategoryId === cat.id;
        btn.className = `glass-pill ${isActive ? 'active' : 'text-slate-200'} rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0`;
        btn.innerHTML = `<span class="text-sm">${cat.icon}</span><span>${cat.shortName}</span>`;
        btn.addEventListener('click', () => openCategory(cat.id));
        bottomDock.appendChild(btn);
      });
    }

    function openCategory(catId) {
      const cat = CATEGORIES.find(c => c.id === catId);
      if (!cat) return;
      state.selectedCategoryId = cat.id;
      state.selectedServiceText = null;
      state.selectedProviderId = null;
      state.step = 1;

      renderBottomDock();
      sideDrawer.classList.remove('closed');
      sideDrawer.classList.add('open');
      renderDrawer();
      focusCameraOn(cat.cameraTarget);
    }

    function closeDrawer() {
      sideDrawer.classList.remove('open');
      sideDrawer.classList.add('closed');
      state.selectedCategoryId = null;
      renderBottomDock();
      resetCamera();
    }

    function updateProgress() {
      prog1.className = `h-1 flex-1 rounded-full transition-all ${state.step >= 1 ? 'bg-[#b38657]' : 'bg-slate-300'}`;
      prog2.className = `h-1 flex-1 rounded-full transition-all ${state.step >= 2 ? 'bg-[#b38657]' : 'bg-slate-300'}`;
      prog3.className = `h-1 flex-1 rounded-full transition-all ${state.step >= 3 ? 'bg-[#b38657]' : 'bg-slate-300'}`;
      drawerBackBtn.classList.toggle('hidden', state.step === 1);
    }

    function renderDrawer() {
      const cat = CATEGORIES.find(c => c.id === state.selectedCategoryId);
      if (!cat) return;
      updateProgress();

      if (state.step === 1) {
        drawerStepLabel.textContent = `Langkah 1 dari 3 • ${cat.zone}`;
        drawerTitle.textContent = `${cat.icon} ${cat.name}`;
        drawerBody.innerHTML = `
          <div class="step-enter space-y-4">
            <p class="text-xs text-slate-600 leading-relaxed">${cat.description}</p>
            <div>
              <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">Pilih jenis layanan yang dibutuhkan</div>
              <div class="space-y-2">
                ${cat.services.map(svc => `
                  <button data-service="${svc.replace(/"/g, '&quot;')}" class="service-item w-full text-left p-3.5 rounded-2xl bg-[#f8f3eb] hover:bg-[#efe6d8] border border-slate-300/75 hover:border-[#b38657] transition flex items-center justify-between gap-3 group cursor-pointer">
                    <span class="text-sm text-slate-800 group-hover:text-slate-950 font-medium transition">${svc}</span>
                    <svg class="w-4 h-4 text-slate-400 group-hover:text-[#a67848] shrink-0 transition transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Custom Request Input -->
            <div class="pt-3 border-t border-slate-300/60">
              <label class="block text-xs font-medium text-slate-700 mb-2">Layanan lainnya? Tulis kebutuhan Anda...</label>
              <div class="flex gap-2">
                <input id="custom-service-input" type="text" placeholder="Contoh: Cek bau lembap di sudut plafon..." class="flex-1 bg-[#f8f3eb] border border-slate-300 focus:border-[#b38657] rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition" />
                <button id="custom-service-btn" class="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#c9a074] to-[#b38657] hover:brightness-105 text-white font-semibold text-xs transition cursor-pointer shrink-0">
                  Cari
                </button>
              </div>
            </div>
          </div>
        `;

        drawerBody.querySelectorAll('.service-item').forEach(btn => {
          btn.addEventListener('click', () => {
            state.selectedServiceText = btn.getAttribute('data-service');
            state.step = 2;
            renderDrawer();
          });
        });

        const customInput = document.getElementById('custom-service-input');
        const submitCustom = () => {
          const val = customInput.value.trim();
          if (!val) {
            showToast('Silakan tuliskan kebutuhan layanan Anda terlebih dahulu.');
            customInput.focus();
            return;
          }
          state.selectedServiceText = `Kustom: ${val}`;
          state.step = 2;
          renderDrawer();
        };
        document.getElementById('custom-service-btn').addEventListener('click', submitCustom);
        customInput.addEventListener('keydown', e => { if (e.key === 'Enter') submitCustom(); });

      } else if (state.step === 2) {
        drawerStepLabel.textContent = `Langkah 2 dari 3 • Penyedia Terdekat`;
        drawerTitle.textContent = 'Pilih Penyedia Jasa';
        drawerBody.innerHTML = `
          <div class="step-enter space-y-4">
            <div class="p-3 rounded-2xl bg-[#c9a074]/15 border border-[#b38657]/40 flex items-center gap-2.5">
              <span class="text-base">${cat.icon}</span>
              <div class="min-w-0">
                <div class="text-[10px] uppercase tracking-wider text-[#9c7043] font-semibold">Layanan Dipilih</div>
                <div class="text-xs font-semibold text-slate-900 truncate">${state.selectedServiceText}</div>
              </div>
            </div>

            <div class="space-y-3">
              ${cat.providers.map(p => `
                <button data-provider-id="${p.id}" class="provider-card w-full text-left p-4 rounded-2xl bg-[#f8f3eb] hover:bg-[#efe6d8] border border-slate-300/75 hover:border-[#b38657] transition cursor-pointer group">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="flex items-center gap-1.5">
                        <span class="text-sm font-bold text-slate-900 group-hover:text-[#8f6438] transition">${p.name}</span>
                        ${p.verified ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded-md bg-emerald-600/15 text-emerald-800 text-[9px] font-semibold">✓ Terverifikasi</span>` : ''}
                      </div>
                      <div class="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                        <span class="text-[#b38657] font-semibold">★ ${p.rating}</span>
                        <span>(${p.reviewsCount})</span>
                        <span>•</span>
                        <span>${p.distance} (${p.area})</span>
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center justify-between mt-3 pt-3 border-t border-slate-300/60 text-xs">
                    <div>
                      <span class="text-[#9c7043] font-bold">${p.price}</span>
                      <span class="text-slate-500 text-[10px]"> ${p.priceNote}</span>
                    </div>
                    <div class="flex items-center gap-2 text-[10px] text-slate-600">
                      <span class="px-2 py-0.5 rounded-lg bg-white/80 border border-slate-200/80">Respon ${p.response}</span>
                      <span class="px-2 py-0.5 rounded-lg bg-white/80 border border-slate-200/80">${p.jobs} job</span>
                    </div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        `;

        drawerBody.querySelectorAll('.provider-card').forEach(card => {
          card.addEventListener('click', () => {
            state.selectedProviderId = card.getAttribute('data-provider-id');
            const prov = cat.providers.find(x => x.id === state.selectedProviderId);
            state.selectedSlot = prov ? prov.slots[0] : 'Hari ini, 14:00';
            state.step = 3;
            renderDrawer();
          });
        });

      } else if (state.step === 3) {
        const p = cat.providers.find(x => x.id === state.selectedProviderId);
        if (!p) return;
        drawerStepLabel.textContent = `Langkah 3 dari 3 • Profil Teknisi`;
        drawerTitle.textContent = p.name;

        drawerBody.innerHTML = `
          <div class="step-enter space-y-5">
            <!-- Hero Stats -->
            <div class="p-4 rounded-2xl bg-[#f8f3eb] border border-slate-300/75">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#c9a074]/30 to-[#e6dccb] border border-[#b38657]/50 flex items-center justify-center text-2xl shrink-0">
                  ${cat.icon}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <h3 class="text-sm font-bold text-slate-900">${p.name}</h3>
                    <span class="px-1.5 py-0.5 rounded-md bg-emerald-600/15 text-emerald-800 text-[9px] font-semibold">✓ Terverifikasi</span>
                  </div>
                  <p class="text-[11px] text-slate-500 mt-0.5">${p.area} • ${p.distance} dari lokasi Anda</p>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-300/60 text-center">
                <div>
                  <div class="text-xs font-bold text-[#a67848]">★ ${p.rating}</div>
                  <div class="text-[10px] text-slate-500">${p.reviewsCount} ulasan</div>
                </div>
                <div>
                  <div class="text-xs font-bold text-slate-800">${p.jobs}+</div>
                  <div class="text-[10px] text-slate-500">Pekerjaan</div>
                </div>
                <div>
                  <div class="text-xs font-bold text-emerald-700">${p.response}</div>
                  <div class="text-[10px] text-slate-500">Respon</div>
                </div>
              </div>
            </div>

            <!-- Bio & Specialties -->
            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Tentang Penyedia</h4>
              <p class="text-xs text-slate-600 leading-relaxed">${p.bio}</p>
              <div class="flex flex-wrap gap-1.5 mt-3">
                ${p.specialties.map(sp => `<span class="px-2.5 py-1 rounded-lg bg-[#f4ede2] border border-slate-300/80 text-[10px] font-medium text-slate-700">${sp}</span>`).join('')}
              </div>
            </div>

            <!-- Jadwal Ketersediaan -->
            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Pilih Jadwal Kunjungan</h4>
              <div class="grid grid-cols-2 gap-2">
                ${p.slots.map(slot => `
                  <button data-slot="${slot}" class="slot-btn py-2 px-3 rounded-xl text-[11px] font-medium border transition cursor-pointer ${state.selectedSlot === slot ? 'bg-[#c9a074]/25 border-[#b38657] text-slate-900 font-semibold' : 'bg-[#f8f3eb] border-slate-300/80 text-slate-600 hover:border-slate-400'}">
                    ${slot}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Portfolio -->
            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Sorotan Portofolio</h4>
              <ul class="space-y-1.5">
                ${p.portfolio.map(item => `
                  <li class="flex items-center gap-2 text-xs text-slate-700">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#b38657] shrink-0"></span>
                    <span>${item}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <!-- Ulasan -->
            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Ulasan Pelanggan</h4>
              <div class="space-y-2.5">
                ${p.reviews.map(r => `
                  <div class="p-3 rounded-2xl bg-[#f8f3eb] border border-slate-300/70">
                    <div class="flex items-center justify-between text-[11px] mb-1">
                      <span class="font-semibold text-slate-800">${r.user}</span>
                      <span class="text-[#b38657]">${'★'.repeat(r.stars)}</span>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">"${r.text}"</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- CTA Buttons -->
            <div class="sticky bottom-0 pt-2 pb-1 bg-gradient-to-t from-[#fbf8f3] via-[#fbf8f3]/95 to-transparent space-y-2">
              <div class="flex items-center justify-between text-xs px-1">
                <span class="text-slate-500">Estimasi mulai</span>
                <span class="text-sm font-bold text-[#9c7043]">${p.price} <span class="text-[10px] font-normal text-slate-500">${p.priceNote}</span></span>
              </div>
              <button id="btn-book-now" class="w-full py-3 rounded-2xl bg-gradient-to-r from-[#c9a074] to-[#b38657] hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-[#b38657]/25 transition cursor-pointer">
                Pesan Sekarang / Chat Teknisi
              </button>
            </div>
          </div>
        `;

        drawerBody.querySelectorAll('.slot-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            state.selectedSlot = btn.getAttribute('data-slot');
            drawerBody.querySelectorAll('.slot-btn').forEach(b => {
              const active = b.getAttribute('data-slot') === state.selectedSlot;
              b.className = `slot-btn py-2 px-3 rounded-xl text-[11px] font-medium border transition cursor-pointer ${active ? 'bg-[#c9a074]/25 border-[#b38657] text-slate-900 font-semibold' : 'bg-[#f8f3eb] border-slate-300/80 text-slate-600 hover:border-slate-400'}`;
            });
          });
        });

        document.getElementById('btn-book-now').addEventListener('click', () => {
          const modal = document.getElementById('booking-modal');
          const code = 'RR-' + Math.floor(1000 + Math.random() * 9000);
          document.getElementById('booking-code').textContent = code;
          document.getElementById('booking-slot').textContent = `${state.selectedSlot} WIB`;
          document.getElementById('booking-summary-text').textContent =
            `Teknisi ${p.name} akan segera menghubungi Anda untuk layanan "${state.selectedServiceText}".`;
          modal.classList.remove('hidden');
          modal.classList.add('flex');
        });
      }
    }

    drawerBackBtn.addEventListener('click', () => {
      if (state.step > 1) {
        state.step--;
        renderDrawer();
      }
    });
    drawerCloseBtn.addEventListener('click', closeDrawer);
    document.getElementById('modal-close-btn').addEventListener('click', () => {
      const modal = document.getElementById('booking-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      showToast('Pesanan tercatat! Teknisi siap menuju lokasi.');
    });

    renderBottomDock();

    /*************************************************************************
     * 3. THREE.JS SCENE: DIORAMA ISOMETRIK RAWATRUMAH
     *************************************************************************/
    const container = document.getElementById('canvas-container');
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf2eae0, 0.022);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const defaultOrbit = { theta: 0.72, phi: 1.0, radius: 18 };

    function fitCamera() {
      camera.aspect = Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight);
      camera.zoom = 1.13 * Math.min(1, camera.aspect / 1.4);
      camera.updateProjectionMatrix();
    }

    fitCamera();
    const orbit = { ...defaultOrbit };
    const targetOrbit = { ...defaultOrbit };
    const camLookAt = new THREE.Vector3(0, 0.75, 0);
    const targetLookAt = new THREE.Vector3(0, 0.75, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    renderer.setClearColor(0x000000, 0);

    // Lighting (Warm daylight & soft slate-blue architectural balance)
    const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xc8b9a6, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.45);
    keyLight.position.set(7.5, 11, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x94a3b8, 0.65);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    // Helper for clean materials
    const mat = (color, roughness = 0.75, metalness = 0.08, emissive = 0x000000, emissiveIntensity = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });

    // Root diorama group
    const diorama = new THREE.Group();
    scene.add(diorama);

    // Warm Slate & Linen Isometric Platform Base (matching reference illustration)
    const baseMat = mat(0x2b394a, 0.85, 0.1);
    const floorMat = mat(0xe8dcc9, 0.82, 0.04);
    const wallMat = mat(0xb8c4d0, 0.8, 0.05);
    const wallTrimMat = mat(0x9aa8b8, 0.72, 0.08);
    const darkDoorMat = mat(0x2b394a, 0.65, 0.15);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.0, 5.6), baseMat);
    platform.position.set(0, -0.5, 0);
    platform.receiveShadow = true;
    platform.castShadow = true;
    diorama.add(platform);

    // Bayangan kontak: membuat diorama terlihat "berdiri" di halaman
    const _csCv = document.createElement('canvas'); _csCv.width = _csCv.height = 256;
    const _csCx = _csCv.getContext('2d');
    const _csG = _csCx.createRadialGradient(128,128,8,128,128,126);
    _csG.addColorStop(0,'rgba(70,50,30,.55)'); _csG.addColorStop(.5,'rgba(70,50,30,.38)');
    _csG.addColorStop(.72,'rgba(70,50,30,.13)'); _csG.addColorStop(1,'rgba(70,50,30,0)');
    _csCx.fillStyle = _csG; _csCx.fillRect(0,0,256,256);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(15, 10.5),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(_csCv), transparent: true, depthWrite: false, toneMapped: false, fog: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.3, -1.02, 0.4);
    contactShadow.renderOrder = -1;
    scene.add(contactShadow);

    const floorTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 5.4), floorMat);
    floorTop.position.set(0, 0.04, 0);
    floorTop.receiveShadow = true;
    diorama.add(floorTop);

    // Subtle floor rugs/zones matching warm sand & slate tones
    const leftRug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 1.85), mat(0xd4b692, 0.92, 0.0));
    leftRug.position.set(-2.0, 0.09, 0.9);
    leftRug.receiveShadow = true;
    diorama.add(leftRug);

    const rightZoneTile = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 4.7), mat(0xdfd2be, 0.75, 0.05));
    rightZoneTile.position.set(2.3, 0.09, 0.0);
    rightZoneTile.receiveShadow = true;
    diorama.add(rightZoneTile);

    // Back Wall (split slightly with architectural depth)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.2, 0.35), wallMat);
    backWall.position.set(0, 1.6, -2.55);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    diorama.add(backWall);

    const backWallCap = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.18, 0.48), wallTrimMat);
    backWallCap.position.set(0, 3.24, -2.55);
    backWallCap.castShadow = true;
    diorama.add(backWallCap);

    // Architectural Doors on back wall (echoing reference image)
    function createDoor(x, z) {
      const g = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.12), wallTrimMat);
      frame.position.y = 1.05;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.92, 0.15), darkDoorMat);
      door.position.set(0, 1.0, 0.02);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.17), mat(0x94a3b8, 0.3, 0.2, 0x38bdf8, 0.15));
      win.position.set(0, 1.38, 0.03);
      g.add(frame, door, win);
      g.position.set(x, 0.05, z);
      return g;
    }
    diorama.add(createDoor(-3.65, -2.38));
    diorama.add(createDoor(3.65, -2.38));

    // Central Divider Wall (separating Left: Living/Utility and Right: Kitchen/Bath/Service)
    const dividerWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.85, 3.4), wallMat);
    dividerWall.position.set(0, 1.45, -0.75);
    dividerWall.castShadow = true;
    dividerWall.receiveShadow = true;
    diorama.add(dividerWall);

    // Decorative Cozy Home Details (Potted Plant, Warm Floor Lamp & Wall Clock)
    const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 14), mat(0xc26d4a, 0.7));
    plantPot.position.set(-3.75, 0.22, 0.35);
    plantPot.castShadow = true;
    const plantFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), mat(0x34d399, 0.65, 0.05));
    plantFoliage.position.set(-3.75, 0.56, 0.35);
    plantFoliage.castShadow = true;
    diorama.add(plantPot, plantFoliage);

    const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.08, 1.45, 10), mat(0x94a3b8, 0.4, 0.6));
    lampStand.position.set(-2.75, 0.8, -0.35);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 16, true), mat(0xfde68a, 0.4, 0.05, 0xfbbf24, 0.55));
    lampShade.position.set(-2.75, 1.52, -0.35);
    diorama.add(lampStand, lampShade);

    const wallClock = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), mat(0xf8fafc, 0.35, 0.1));
    wallClock.rotation.x = Math.PI / 2;
    wallClock.position.set(0.95, 2.45, -2.35);
    const clockHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.07), mat(0x0f172a, 0.5));
    clockHand.position.set(0.95, 2.5, -2.34);
    diorama.add(wallClock, clockHand);

    // Interactive tracking collections & glow lights (declared before calling registerInteractive)
    const interactiveGroups = {};
    const raycastMeshes = [];
    const glowLights = {};

    // Subtle twinkling sparkles near the bottom perimeter (non-obstructing)
    const sparkleCount = 90;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleColors = new Float32Array(sparkleCount * 3);
    const sparklePalette = [
      new THREE.Color(0xc59b6d),
      new THREE.Color(0x64748b),
      new THREE.Color(0xd9b382),
      new THREE.Color(0x475569),
      new THREE.Color(0xe6c9a2)
    ];
    for (let i = 0; i < sparkleCount; i++) {
      const angle = (i / sparkleCount) * Math.PI * 2 + Math.random() * 0.4;
      const radiusX = 4.6 + Math.random() * 2.2;
      const radiusZ = 2.8 + Math.random() * 1.8;
      sparklePositions[i * 3] = Math.cos(angle) * radiusX;
      sparklePositions[i * 3 + 1] = -1.25 + Math.random() * 1.35; // Below/around base level
      sparklePositions[i * 3 + 2] = Math.sin(angle) * radiusZ;
      const c = sparklePalette[i % sparklePalette.length];
      sparkleColors[i * 3] = c.r;
      sparkleColors[i * 3 + 1] = c.g;
      sparkleColors[i * 3 + 2] = c.b;
    }
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
    sparkleGeo.setAttribute('color', new THREE.BufferAttribute(sparkleColors, 3));
    const sparkleMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
    scene.add(sparklePoints);

    function registerInteractive(catId, group) {
      const cat = CATEGORIES.find(c => c.id === catId);
      const glowColor = new THREE.Color(cat ? cat.colorHex : '#fbbf24');
      group.userData.categoryId = catId;
      group.userData.meshes = [];
      group.traverse(child => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          child.userData.categoryId = catId;
          child.userData.baseEmissive = child.material.emissive.clone();
          child.userData.baseEmissiveIntensity = child.material.emissiveIntensity;
          child.userData.glowColor = glowColor;
          raycastMeshes.push(child);
          group.userData.meshes.push(child);
        }
      });
      interactiveGroups[catId] = group;
      diorama.add(group);

      // Soft localized point light that pulses on hover
      const lightPos = cat ? cat.beaconPos : { x: 0, y: 1.5, z: 0 };
      const pLight = new THREE.PointLight(glowColor, 0, 5.5);
      pLight.position.set(lightPos.x, lightPos.y, lightPos.z);
      diorama.add(pLight);
      glowLights[catId] = pLight;
    }

    // --- 1. KEBERSIHAN (Left Zone: Vacuum Cleaner & Cleaning Bucket) ---
    {
      const g = new THREE.Group();
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 16), mat(0x38bdf8, 0.4, 0.1));
      bucket.position.set(-3.2, 0.29, 1.45);
      bucket.castShadow = true;
      const mopHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 10), mat(0xe2e8f0, 0.4, 0.3));
      mopHandle.position.set(-3.08, 0.78, 1.35);
      mopHandle.rotation.z = -0.14;
      const mopHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.14), mat(0x0284c7, 0.7));
      mopHead.position.set(-2.98, 0.14, 1.35);
      g.add(bucket, mopHandle, mopHead);
      registerInteractive('kebersihan', g);
    }

    // --- 2. LISTRIK (Divider Wall & Back Wall: MCB Box, Outlets, Switches & Wall Lamp) ---
    {
      const g = new THREE.Group();
      // MCB Distribution Box on Divider Wall (front-facing left zone)
      const mcbBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.36), mat(0xe2e8f0, 0.35, 0.2));
      mcbBox.position.set(-0.21, 1.65, 0.45);
      mcbBox.castShadow = true;
      const mcbIndicator = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.24), mat(0xfbbf24, 0.3, 0.1, 0xfbbf24, 0.55));
      mcbIndicator.position.set(-0.21, 1.74, 0.45);

      // Wall Switches & Power Outlets on Divider Wall
      const switchPlate1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.14), mat(0xf8fafc, 0.4));
      switchPlate1.position.set(-0.21, 1.15, 0.55);
      const switchPlate2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.14), mat(0xf8fafc, 0.4));
      switchPlate2.position.set(-0.21, 1.15, 0.25);

      // Glowing Wall Sconce / Lamp on Back Wall
      const lampBracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), mat(0x334155, 0.5, 0.3));
      lampBracket.position.set(0.0, 2.55, -2.32);
      const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.16), mat(0xfef08a, 0.2, 0.05, 0xfbbf24, 0.85));
      lampBulb.position.set(0.0, 2.42, -2.28);

      // Cable conduit line connecting MCB to lamp
      const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.1, 8), mat(0xfbbf24, 0.4, 0.2));
      conduit.position.set(-0.18, 2.2, -0.2);
      conduit.rotation.x = Math.PI / 2;

      g.add(mcbBox, mcbIndicator, switchPlate1, switchPlate2, lampBracket, lampBulb, conduit);
      registerInteractive('listrik', g);
    }

    // --- 3. AIR & SALURAN (Right Zone: Detailed Piping Network, Valve, Sink, Water Droplet & Tank) ---
    let waterDropMesh = null;
    {
      const g = new THREE.Group();
      const pipeMat = mat(0x0ea5e9, 0.28, 0.25);
      const pipeJointMat = mat(0x0369a1, 0.35, 0.35);
      const valveMat = mat(0xef4444, 0.35, 0.25);
      const metalMat = mat(0xcbd5e1, 0.25, 0.85);

      // Sink Cabinet
      const sinkCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, 0.72), mat(0x334155, 0.65, 0.15));
      sinkCabinet.position.set(1.55, 0.49, -1.65);
      sinkCabinet.castShadow = true;
      const sinkTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 0.8), metalMat);
      sinkTop.position.set(1.55, 0.92, -1.65);
      const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.44), mat(0x0284c7, 0.2, 0.2, 0x38bdf8, 0.35));
      sinkBasin.position.set(1.55, 0.95, -1.65);

      // Curved Faucet
      const faucetVert = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.42, 12), metalMat);
      faucetVert.position.set(1.55, 1.15, -1.9);
      const faucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 12), metalMat);
      faucetSpout.rotation.x = Math.PI / 2;
      faucetSpout.position.set(1.55, 1.34, -1.78);

      // Animated water droplet
      waterDropMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 12, 12),
        mat(0x7dd3fc, 0.1, 0.1, 0x38bdf8, 0.8)
      );
      waterDropMesh.position.set(1.55, 1.24, -1.66);

      // Prominent Plumbing Pipe Network on Back Wall
      const mainPipeVert = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.25, 14), pipeMat);
      mainPipeVert.position.set(2.25, 1.2, -2.26);
      mainPipeVert.castShadow = true;

      const mainPipeHorizTop = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.35, 14), pipeMat);
      mainPipeHorizTop.rotation.z = Math.PI / 2;
      mainPipeHorizTop.position.set(1.62, 2.25, -2.26);

      const mainPipeHorizLow = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.25, 14), pipeMat);
      mainPipeHorizLow.rotation.z = Math.PI / 2;
      mainPipeHorizLow.position.set(2.25, 0.45, -1.45);
      mainPipeHorizLow.rotation.y = Math.PI / 2;

      // Pipe Elbow & Flange Joints
      const elbow1 = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 14), pipeJointMat);
      elbow1.position.set(2.25, 2.25, -2.26);
      const elbow2 = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 14), pipeJointMat);
      elbow2.position.set(2.25, 0.45, -2.26);
      const flangeMid = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 14), pipeJointMat);
      flangeMid.position.set(2.25, 1.35, -2.26);

      // Red Valve Wheel on Vertical Pipe
      const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10), metalMat);
      valveStem.rotation.x = Math.PI / 2;
      valveStem.position.set(2.25, 1.55, -2.14);
      const valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 10, 20), valveMat);
      valveWheel.position.set(2.25, 1.55, -2.07);

      // Water Tank / Toren
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 18), mat(0x0284c7, 0.35, 0.15));
      tank.position.set(2.25, 0.62, -0.75);
      tank.castShadow = true;
      const tankBand1 = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.022, 8, 24), pipeJointMat);
      tankBand1.rotation.x = Math.PI / 2;
      tankBand1.position.set(2.25, 0.85, -0.75);
      const tankBand2 = tankBand1.clone();
      tankBand2.position.y = 0.4;
      const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), mat(0x0f172a, 0.5));
      tankCap.position.set(2.25, 1.18, -0.75);

      g.add(
        sinkCabinet, sinkTop, sinkBasin, faucetVert, faucetSpout, waterDropMesh,
        mainPipeVert, mainPipeHorizTop, mainPipeHorizLow,
        elbow1, elbow2, flangeMid, valveStem, valveWheel,
        tank, tankBand1, tankBand2, tankCap
      );
      registerInteractive('air', g);
    }

    // --- WALKING 3D CHARACTER (Round Head + Elongated Cone Body) ---
    const characterGroup = new THREE.Group();
    const charBodyMat = mat(0xf8fafc, 0.55, 0.08);
    const charHeadMat = mat(0xbae6fd, 0.5, 0.05);
    const charAccentMat = mat(0x38bdf8, 0.4, 0.1);

    const charBody = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.15, 20), charBodyMat);
    charBody.position.y = 0.62;
    charBody.castShadow = true;

    const charHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), charHeadMat);
    charHead.position.y = 1.36;
    charHead.castShadow = true;

    // Gender indicator accessories (tie for male, hair bun/bow for female)
    const maleTie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.04), charAccentMat);
    maleTie.position.set(0, 1.0, 0.15);
    maleTie.rotation.x = -0.22;

    const femaleBun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), mat(0xf472b6, 0.5, 0.05));
    femaleBun.position.set(0, 1.52, -0.16);
    femaleBun.visible = false;

    const femaleBand = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 20), mat(0xf472b6, 0.4, 0.1));
    femaleBand.rotation.x = Math.PI / 2 - 0.2;
    femaleBand.position.set(0, 1.44, 0);
    femaleBand.visible = false;

    characterGroup.add(charBody, charHead, maleTie, femaleBun, femaleBand);
    characterGroup.position.set(-2.6, 0.04, 1.85);
    diorama.add(characterGroup);

    // Floating Name Tag Sprite above the 3D Character Head
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 256;
    nameCanvas.height = 64;
    const nameCtx = nameCanvas.getContext('2d');
    const nameTexture = new THREE.CanvasTexture(nameCanvas);
    const nameSpriteMat = new THREE.SpriteMaterial({ map: nameTexture, transparent: true, depthTest: false });
    const nameSprite = new THREE.Sprite(nameSpriteMat);
    nameSprite.position.set(0, 1.92, 0);
    nameSprite.scale.set(1.55, 0.39, 1);
    characterGroup.add(nameSprite);

    function updateCharacterNameTag(name) {
      const cleanName = (name || 'Tamu').trim().slice(0, 16);
      nameCtx.clearRect(0, 0, nameCanvas.width, nameCanvas.height);

      // Pill background
      nameCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      nameCtx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
      nameCtx.lineWidth = 3;
      const rx = 28, ry = 10, rw = 200, rh = 44, rad = 22;
      nameCtx.beginPath();
      nameCtx.moveTo(rx + rad, ry);
      nameCtx.lineTo(rx + rw - rad, ry);
      nameCtx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
      nameCtx.lineTo(rx + rw, ry + rh - rad);
      nameCtx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rad, ry + rh);
      nameCtx.lineTo(rx + rad, ry + rh);
      nameCtx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
      nameCtx.lineTo(rx, ry + rad);
      nameCtx.quadraticCurveTo(rx, ry, rx + rad, ry);
      nameCtx.closePath();
      nameCtx.fill();
      nameCtx.stroke();

      // Name text
      nameCtx.font = 'bold 24px Inter, sans-serif';
      nameCtx.fillStyle = '#fde68a';
      nameCtx.textAlign = 'center';
      nameCtx.textBaseline = 'middle';
      nameCtx.fillText(cleanName, 128, 33);
      nameTexture.needsUpdate = true;
    }

    updateCharacterNameTag('Andi');

    const charNameInput = document.getElementById('char-name-input');
    const charNamePreset = document.getElementById('char-name-preset');
    charNameInput.addEventListener('input', e => {
      updateCharacterNameTag(e.target.value);
    });
    charNamePreset.addEventListener('change', e => {
      charNameInput.value = e.target.value;
      updateCharacterNameTag(e.target.value);
    });

    // Waypoints for smooth walking around the open room
    const walkWaypoints = [
      new THREE.Vector3(-3.3, 0.04, 1.95),
      new THREE.Vector3(-1.2, 0.04, 1.95),
      new THREE.Vector3(-0.6, 0.04, 1.45),
      new THREE.Vector3(1.1, 0.04, 1.65),
      new THREE.Vector3(2.4, 0.04, 1.85),
      new THREE.Vector3(1.0, 0.04, 0.45),
      new THREE.Vector3(-0.6, 0.04, 1.45)
    ];
    let currentWaypointIdx = 1;

    function setCharacterGender(gender) {
      const btnMale = document.getElementById('btn-gender-male');
      const btnFemale = document.getElementById('btn-gender-female');
      if (gender === 'female') {
        charHeadMat.color.setHex(0xfce7f3);
        charBodyMat.color.setHex(0xfffbf5);
        maleTie.visible = false;
        femaleBun.visible = true;
        femaleBand.visible = true;
        btnFemale.className = 'px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#b38657] text-white transition cursor-pointer';
        btnMale.className = 'px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
      } else {
        charHeadMat.color.setHex(0xdbeafe);
        charBodyMat.color.setHex(0xfffbf5);
        maleTie.visible = true;
        femaleBun.visible = false;
        femaleBand.visible = false;
        btnMale.className = 'px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#2b394a] text-white transition cursor-pointer';
        btnFemale.className = 'px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
      }
    }

    document.getElementById('btn-gender-male').addEventListener('click', () => setCharacterGender('male'));
    document.getElementById('btn-gender-female').addEventListener('click', () => setCharacterGender('female'));

    // --- 4. ELEKTRONIK (Divider Wall TV next to Listrik + Right Zone: AC, Washing Machine & Fridge) ---
    {
      const g = new THREE.Group();
      // Flat-Screen TV mounted on Divider Wall (same side as MCB/Listrik, placed beside it)
      const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 1.58), mat(0x0f172a, 0.25, 0.5));
      tvBezel.position.set(-0.21, 1.68, -0.78);
      tvBezel.castShadow = true;
      const tvScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.78, 1.44),
        mat(0x1e293b, 0.15, 0.2, 0x38bdf8, 0.28)
      );
      tvScreen.position.set(-0.21, 1.68, -0.78);

      // Wall-mounted AC
      const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.36, 0.32), mat(0xf1f5f9, 0.3, 0.1));
      acUnit.position.set(2.75, 2.45, -2.22);
      acUnit.castShadow = true;
      const acVent = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.06), mat(0x334155, 0.5));
      acVent.position.set(2.75, 2.34, -2.05);
      // Washing machine
      const washer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.78), mat(0xe2e8f0, 0.35, 0.15));
      washer.position.set(3.25, 0.55, 0.85);
      washer.castShadow = true;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20), mat(0x1e293b, 0.2, 0.6, 0x6366f1, 0.25));
      drum.rotation.x = Math.PI / 2;
      drum.position.set(3.25, 0.58, 1.24);
      // Mini fridge
      const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.48, 0.72), mat(0x94a3b8, 0.3, 0.45));
      fridge.position.set(3.3, 0.82, -0.35);
      fridge.castShadow = true;
      g.add(tvBezel, tvScreen, acUnit, acVent, washer, drum, fridge);
      registerInteractive('elektronik', g);
    }

    // --- 5. BANGUNAN / RENOVASI RINGAN (Back Wall: Ladder, Paint Patch & Roller) ---
    {
      const g = new THREE.Group();
      // Subtle painted patch on back wall
      const patch = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 0.08), mat(0xfb923c, 0.85, 0.0));
      patch.position.set(-1.95, 1.85, -2.35);
      // Ladder leaning against back wall
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.25, 0.07), mat(0xc28e5c, 0.7));
      railL.position.set(-2.22, 1.12, -1.92);
      railL.rotation.x = -0.26;
      const railR = railL.clone();
      railR.position.x = -1.68;
      g.add(patch, railL, railR);
      for (let i = 0; i < 5; i++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.05), mat(0xa87544, 0.7));
        rung.position.set(-1.95, 0.42 + i * 0.38, -1.72 - i * 0.1);
        g.add(rung);
      }
      // Paint bucket
      const pBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.34, 12), mat(0xf97316, 0.45));
      pBucket.position.set(-1.28, 0.25, -1.9);
      pBucket.castShadow = true;
      g.add(pBucket);
      registerInteractive('bangunan', g);
    }

    // --- 6. PERABOTAN (Left Zone: Cozy Sofa & Wooden Coffee Table) ---
    {
      const g = new THREE.Group();
      const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.42, 0.86), mat(0x9d6b7c, 0.88, 0.0));
      sofaSeat.position.set(-1.65, 0.32, 0.1);
      sofaSeat.castShadow = true;
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.62, 0.22), mat(0x885768, 0.88, 0.0));
      sofaBack.position.set(-1.65, 0.68, -0.22);
      sofaBack.castShadow = true;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.86), mat(0x7c4e5e, 0.88, 0.0));
      armL.position.set(-2.55, 0.45, 0.1);
      const armR = armL.clone();
      armR.position.x = -0.75;
      // Coffee table
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.62), mat(0xa47148, 0.6, 0.08));
      tableTop.position.set(-1.65, 0.42, 1.15);
      tableTop.castShadow = true;
      const tableLeg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.3, 0.36), mat(0x6f4e37, 0.7));
      tableLeg.position.set(-1.65, 0.23, 1.15);
      g.add(sofaSeat, sofaBack, armL, armR, tableTop, tableLeg);
      registerInteractive('perabotan', g);
    }

    /*************************************************************************
     * 4. CAMERA CONTROLS & RAYCASTING INTERACTIONS
     *************************************************************************/
    let isDragging = false;
    let dragMoved = false;
    let prevX = 0, prevY = 0;

    function focusCameraOn(pt) {
      targetLookAt.set(pt.x, pt.y, pt.z);
      targetOrbit.radius = 10.8;
    }

    function resetCamera() {
      targetOrbit.theta = defaultOrbit.theta;
      targetOrbit.phi = defaultOrbit.phi;
      targetOrbit.radius = defaultOrbit.radius;
      targetLookAt.set(0, 0.75, 0);
    }

    document.getElementById('btn-reset-cam').addEventListener('click', () => {
      resetCamera();
      showToast('Kamera dikembalikan ke posisi awal');
    });

    const pointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const tooltip = document.getElementById('hover-tooltip');
    const tooltipIcon = document.getElementById('tooltip-icon');
    const tooltipTitle = document.getElementById('tooltip-title');

    container.addEventListener('pointerdown', e => {
      isDragging = true;
      dragMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    window.addEventListener('pointermove', e => {
      // Update raycaster pointer
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
        targetOrbit.theta -= dx * 0.0065;
        targetOrbit.phi = Math.max(0.45, Math.min(1.42, targetOrbit.phi - dy * 0.0055));
        prevX = e.clientX;
        prevY = e.clientY;
        tooltip.classList.add('opacity-0');
        return;
      }

      // Hover check
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.categoryId) {
        const catId = hits[0].object.userData.categoryId;
        state.hoveredCategoryId = catId;
        const cat = CATEGORIES.find(c => c.id === catId);
        container.style.cursor = 'pointer';
        tooltipIcon.textContent = cat.icon;
        tooltipTitle.textContent = cat.name;
        tooltip.style.left = `${e.clientX}px`;
        tooltip.style.top = `${e.clientY}px`;
        tooltip.classList.remove('opacity-0');
      } else {
        state.hoveredCategoryId = null;
        container.style.cursor = 'grab';
        tooltip.classList.add('opacity-0');
      }
    });

    window.addEventListener('pointerup', e => {
      if (isDragging && !dragMoved) {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(raycastMeshes, false);
        if (hits.length > 0 && hits[0].object.userData.categoryId) {
          openCategory(hits[0].object.userData.categoryId);
        }
      }
      isDragging = false;
    });

    container.addEventListener('wheel', e => {
      e.preventDefault();
      targetOrbit.radius = Math.max(8, Math.min(20, targetOrbit.radius + e.deltaY * 0.008));
    }, { passive: false });

    window.addEventListener('resize', () => {
      fitCamera();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    /*************************************************************************
     * 5. ANIMATION LOOP
     *************************************************************************/
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth orbit damping
      orbit.theta += (targetOrbit.theta - orbit.theta) * 0.08;
      orbit.phi += (targetOrbit.phi - orbit.phi) * 0.08;
      orbit.radius += (targetOrbit.radius - orbit.radius) * 0.08;
      camLookAt.lerp(targetLookAt, 0.08);

      camera.position.set(
        camLookAt.x + orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta),
        camLookAt.y + orbit.radius * Math.cos(orbit.phi),
        camLookAt.z + orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta)
      );
      camera.lookAt(camLookAt);

      // Gentle twinkle & slow drift on bottom sparkles
      sparklePoints.rotation.y = t * 0.04;
      sparkleMat.opacity = 0.55 + Math.sin(t * 2.4) * 0.3;

      // Animate water droplet falling from sink faucet
      if (waterDropMesh) {
        const dropCycle = (t * 0.9) % 1;
        waterDropMesh.position.y = 1.28 - dropCycle * 0.34;
        const dropScale = 1 - dropCycle * 0.35;
        waterDropMesh.scale.set(dropScale, dropScale * 1.2, dropScale);
      }

      // Animate walking 3D character along waypoints
      const targetPt = walkWaypoints[currentWaypointIdx];
      const dx = targetPt.x - characterGroup.position.x;
      const dz = targetPt.z - characterGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08) {
        currentWaypointIdx = (currentWaypointIdx + 1) % walkWaypoints.length;
      } else {
        const speed = 0.012;
        characterGroup.position.x += (dx / dist) * speed;
        characterGroup.position.z += (dz / dist) * speed;
        characterGroup.position.y = 0.04 + Math.abs(Math.sin(t * 7.5)) * 0.045;
        const desiredRotY = Math.atan2(dx, dz);
        characterGroup.rotation.y += (desiredRotY - characterGroup.rotation.y) * 0.1;
      }

      // Smooth emissive glow & subtle scale-up on hovered/selected 3D category object
      CATEGORIES.forEach(cat => {
        const group = interactiveGroups[cat.id];
        if (!group) return;
        const isHovered = state.hoveredCategoryId === cat.id;
        const isSelected = state.selectedCategoryId === cat.id;
        const isActive = isHovered || isSelected;
        const pulse = isHovered ? 0.15 * Math.sin(t * 5.0) : 0;

        // Smooth scale
        const targetScale = isHovered ? 1.04 : 1.0;
        const nextScale = group.scale.x + (targetScale - group.scale.x) * 0.14;
        group.scale.set(nextScale, nextScale, nextScale);

        // Smooth emissive highlight on meshes
        group.userData.meshes.forEach(mesh => {
          if (isActive) {
            mesh.material.emissive.lerp(mesh.userData.glowColor, 0.14);
            const targetIntensity = (isHovered ? 0.55 : 0.28) + pulse;
            mesh.material.emissiveIntensity += (targetIntensity - mesh.material.emissiveIntensity) * 0.14;
          } else {
            mesh.material.emissive.lerp(mesh.userData.baseEmissive, 0.12);
            mesh.material.emissiveIntensity += (mesh.userData.baseEmissiveIntensity - mesh.material.emissiveIntensity) * 0.12;
          }
        });

        // Soft hover point light
        const light = glowLights[cat.id];
        if (light) {
          const targetLight = isHovered ? 1.65 + pulse * 1.5 : (isSelected ? 0.7 : 0);
          light.intensity += (targetLight - light.intensity) * 0.14;
        }
      });

      renderer.render(scene, camera);
    }

    window.onload = function () {
      animate();
    };
