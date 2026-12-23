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
      focusCameraOn(cat.cameraTarget);
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'RR_DIORAMA_SELECT', categorySlug: cat.id, categoryName: cat.name }, '*');
      }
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

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
      stencil: false,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault(), false);

    // Lighting (Warm daylight & soft slate-blue architectural balance)
    const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xc8b9a6, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.45);
    keyLight.position.set(7.5, 11, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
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

    // Crisp Nordic Architectural Isometric Platform Base
    const baseMat = mat(0x1c3144, 0.78, 0.14);
    const copperTrimMat = mat(0xb86b35, 0.52, 0.22);
    const floorMat = mat(0xf0e6d8, 0.8, 0.04);
    const wallMat = mat(0xf4f5f7, 0.78, 0.04);
    const wallTrimMat = mat(0xdbe2ea, 0.7, 0.08);
    const darkDoorMat = mat(0x1c3144, 0.62, 0.16);
    const roofSlateMat = mat(0x1e293b, 0.68, 0.18);
    const rafterMat = mat(0xb86b35, 0.62, 0.08);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.92, 5.9), baseMat);
    platform.position.set(0, -0.46, 0.1);
    platform.receiveShadow = true;
    platform.castShadow = true;
    diorama.add(platform);

    // Architectural Copper Accent Trim Band around foundation
    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(9.66, 0.08, 5.96), copperTrimMat);
    baseTrim.position.set(0, -0.06, 0.1);
    diorama.add(baseTrim);

    // Front Porch Entrance Steps
    const porchStep1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.48), mat(0xcbd5e1, 0.75, 0.05));
    porchStep1.position.set(0.15, -0.22, 3.22);
    const porchStep2 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 0.34), mat(0xe2e8f0, 0.72, 0.05));
    porchStep2.position.set(0.15, -0.06, 3.12);
    diorama.add(porchStep1, porchStep2);

    // Soft Architectural Contact Shadow
    const _csCv = document.createElement('canvas'); _csCv.width = _csCv.height = 256;
    const _csCx = _csCv.getContext('2d');
    const _csG = _csCx.createRadialGradient(128,128,10,128,128,126);
    _csG.addColorStop(0,'rgba(15,23,42,.36)'); _csG.addColorStop(.52,'rgba(15,23,42,.22)');
    _csG.addColorStop(.78,'rgba(15,23,42,.07)'); _csG.addColorStop(1,'rgba(15,23,42,0)');
    _csCx.fillStyle = _csG; _csCx.fillRect(0,0,256,256);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(15.5, 11),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(_csCv), transparent: true, depthWrite: false, toneMapped: false, fog: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.25, -0.94, 0.35);
    contactShadow.renderOrder = -1;
    scene.add(contactShadow);

    const floorTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 5.4), floorMat);
    floorTop.position.set(0, 0.04, 0);
    floorTop.receiveShadow = true;
    diorama.add(floorTop);

    // Subtle oak floor plank lines in Living Room
    const plankMat = mat(0xe3d4be, 0.85, 0.02);
    for (let pz = -2.0; pz <= 2.2; pz += 0.6) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.01, 0.02), plankMat);
      plank.position.set(-2.35, 0.085, pz);
      diorama.add(plank);
    }

    // Woven Living Area Rug
    const leftRugBorder = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.025, 2.04), mat(0x1c3144, 0.9, 0.0));
    leftRugBorder.position.set(-1.95, 0.085, 0.85);
    leftRugBorder.receiveShadow = true;
    const leftRug = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.032, 1.84), mat(0xf6efe6, 0.92, 0.0));
    leftRug.position.set(-1.95, 0.09, 0.85);
    leftRug.receiveShadow = true;
    diorama.add(leftRugBorder, leftRug);

    // Porcelain Kitchen & Utility Zone Tile Slab
    const rightZoneTile = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.03, 4.75), mat(0xe8eef3, 0.62, 0.06));
    rightZoneTile.position.set(2.3, 0.09, 0.0);
    rightZoneTile.receiveShadow = true;
    diorama.add(rightZoneTile);

    // Back Wall & Crisp Baseboard Skirting
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.25, 0.34), wallMat);
    backWall.position.set(0, 1.62, -2.55);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    diorama.add(backWall);

    const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(9.22, 0.16, 0.4), mat(0x1c3144, 0.72, 0.08));
    backBaseboard.position.set(0, 0.16, -2.53);
    diorama.add(backBaseboard);

    // Left Architectural Side Wall Stub (gives cozy diorama enclosure without blocking view)
    const leftSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.25, 2.2), wallMat);
    leftSideWall.position.set(-4.48, 1.62, -1.62);
    leftSideWall.castShadow = true;
    leftSideWall.receiveShadow = true;
    const leftWindowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.35, 1.25), mat(0x1c3144, 0.55, 0.2));
    leftWindowFrame.position.set(-4.48, 1.82, -1.55);
    const leftWindowGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.18, 1.08), mat(0xe0f2fe, 0.15, 0.1, 0x7dd3fc, 0.28));
    leftWindowGlass.position.set(-4.48, 1.82, -1.55);
    diorama.add(leftSideWall, leftWindowFrame, leftWindowGlass);

    // Iconic Cutaway Pitched Gable Roof Canopy (Echoing RawatRumah Logo!)
    const backWallCap = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.16, 0.9), roofSlateMat);
    backWallCap.position.set(0, 3.3, -2.42);
    backWallCap.castShadow = true;
    diorama.add(backWallCap);

    // Angled Architectural Roof Slope over Back Canopy + Solar Panel Array
    const roofSlopeLeft = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 1.75), roofSlateMat);
    roofSlopeLeft.position.set(-2.35, 3.68, -2.28);
    roofSlopeLeft.rotation.x = 0.26;
    roofSlopeLeft.rotation.z = 0.14;
    roofSlopeLeft.castShadow = true;
    const roofSlopeRight = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 1.75), roofSlateMat);
    roofSlopeRight.position.set(2.35, 3.68, -2.28);
    roofSlopeRight.rotation.x = 0.26;
    roofSlopeRight.rotation.z = -0.14;
    roofSlopeRight.castShadow = true;
    const roofRidge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 1.82), copperTrimMat);
    roofRidge.position.set(0, 4.02, -2.28);
    roofRidge.rotation.x = 0.26;
    diorama.add(roofSlopeLeft, roofSlopeRight, roofRidge);

    // Modern Rooftop Solar Panel on Right Roof Slope
    const solarFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 0.92), mat(0x94a3b8, 0.35, 0.6));
    solarFrame.position.set(1.65, 3.85, -2.18);
    solarFrame.rotation.x = 0.26;
    solarFrame.rotation.z = -0.14;
    const solarCells = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.07, 0.82), mat(0x1e3a5f, 0.22, 0.45, 0x38bdf8, 0.12));
    solarCells.position.set(1.65, 3.86, -2.18);
    solarCells.rotation.x = 0.26;
    solarCells.rotation.z = -0.14;
    diorama.add(solarFrame, solarCells);

    // Signature Chimney + Botanical Leaf Sprig echoing the RawatRumah Logo
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.85, 0.48), roofSlateMat);
    chimney.position.set(3.45, 3.88, -2.42);
    chimney.castShadow = true;
    const chimneyTrim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.58), copperTrimMat);
    chimneyTrim.position.set(3.45, 4.32, -2.42);
    const logoLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), mat(0x1e6b43, 0.55, 0.05));
    logoLeaf.scale.set(0.55, 1.35, 0.35);
    logoLeaf.position.set(3.84, 4.22, -2.42);
    logoLeaf.rotation.z = -0.45;
    diorama.add(chimney, chimneyTrim, logoLeaf);

    // Timber Pergola Rafters along back ceiling
    for (let rx = -4.0; rx <= 4.0; rx += 0.9) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.72), rafterMat);
      rafter.position.set(rx, 3.18, -2.12);
      diorama.add(rafter);
    }

    // Warm Glowing Ceiling Pendant Lamp over Living Room
    const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 8), mat(0x1e293b, 0.6));
    pendantCord.position.set(-1.65, 2.9, -0.2);
    const pendantDome = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 16, true), mat(0x1c3144, 0.45, 0.25));
    pendantDome.position.set(-1.65, 2.58, -0.2);
    const pendantBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mat(0xfef3c7, 0.2, 0.0, 0xfbbf24, 0.9));
    pendantBulb.position.set(-1.65, 2.48, -0.2);
    diorama.add(pendantCord, pendantDome, pendantBulb);

    // Architectural Doors on back wall with brass handles
    function createDoor(x, z) {
      const g = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.12), wallTrimMat);
      frame.position.y = 1.05;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.92, 0.15), darkDoorMat);
      door.position.set(0, 1.0, 0.02);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.17), mat(0xe0f2fe, 0.2, 0.15, 0x38bdf8, 0.22));
      win.position.set(0, 1.38, 0.03);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.08), mat(0xe2b997, 0.3, 0.7));
      handle.position.set(0.32, 0.96, 0.11);
      g.add(frame, door, win, handle);
      g.position.set(x, 0.05, z);
      return g;
    }
    diorama.add(createDoor(-3.65, -2.38));
    diorama.add(createDoor(3.65, -2.38));

    // Central Divider Wall + Wooden Architectural Slats + Baseboard
    const dividerWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.9, 3.4), wallMat);
    dividerWall.position.set(0, 1.48, -0.75);
    dividerWall.castShadow = true;
    dividerWall.receiveShadow = true;
    const dividerCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 3.46), roofSlateMat);
    dividerCap.position.set(0, 2.96, -0.75);
    diorama.add(dividerWall, dividerCap);

    // Decorative vertical oak slats on left side of divider wall
    for (let s = 0; s < 5; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.6, 0.07), rafterMat);
      slat.position.set(-0.18, 1.38, -1.78 - s * 0.13);
      diorama.add(slat);
    }

    // Floating TV Credenza + Soundbar under Living Room TV
    const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 1.5), rafterMat);
    tvConsole.position.set(-0.34, 0.62, -0.78);
    tvConsole.castShadow = true;
    const soundbar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.92), mat(0x0f172a, 0.4, 0.3));
    soundbar.position.set(-0.28, 0.8, -0.78);
    diorama.add(tvConsole, soundbar);

    // Exterior Front Garden Planter, Ornamental Tree & Glowing Bollard Lamp
    const planterBox = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 0.44), copperTrimMat);
    planterBox.position.set(-3.42, 0.19, 2.66);
    const planterSoil = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 0.32), mat(0x3f2e21, 0.95));
    planterSoil.position.set(-3.42, 0.34, 2.66);
    diorama.add(planterBox, planterSoil);
    const shrubMat1 = mat(0x1e6b43, 0.72, 0.04);
    const shrubMat2 = mat(0x2f855a, 0.68, 0.04);
    [-4.15, -3.65, -3.18, -2.7].forEach((sx, idx) => {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(idx % 2 === 0 ? 0.22 : 0.17, 1),
        idx % 2 === 0 ? shrubMat1 : shrubMat2
      );
      bush.position.set(sx, 0.48 + (idx % 2) * 0.04, 2.66);
      diorama.add(bush);
    });

    // Stylized Ornamental Courtyard Tree (Front-Left Corner)
    const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.85, 8), mat(0x6b4423, 0.85));
    treeTrunk.position.set(-4.38, 0.5, 2.25);
    const treeCanopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), shrubMat1);
    treeCanopy1.position.set(-4.38, 1.15, 2.25);
    treeCanopy1.castShadow = true;
    const treeCanopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), shrubMat2);
    treeCanopy2.position.set(-4.16, 1.42, 2.15);
    diorama.add(treeTrunk, treeCanopy1, treeCanopy2);

    // Warm Exterior Garden Bollard Lamp beside Entrance Steps
    const bollardPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.48, 10), roofSlateMat);
    bollardPost.position.set(-0.95, 0.28, 2.68);
    const bollardGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), mat(0xfef3c7, 0.2, 0.0, 0xfbbf24, 0.95));
    bollardGlow.position.set(-0.95, 0.44, 2.68);
    diorama.add(bollardPost, bollardGlow);

    // Cozy Architectural Living Details: Multi-tier Plant, Framed Wall Art, Floating Shelf, Floor Lamp & Wall Clock
    const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.3, 12), copperTrimMat);
    plantPot.position.set(-3.82, 0.23, 0.28);
    plantPot.castShadow = true;
    const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.06, 12), mat(0xd1834c, 0.65));
    potRim.position.set(-3.82, 0.37, 0.28);
    const plantStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.44, 8), mat(0x5c432d, 0.85));
    plantStem.position.set(-3.82, 0.56, 0.28);
    const leafA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 1), shrubMat1);
    leafA.position.set(-3.82, 0.82, 0.28);
    const leafB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), shrubMat2);
    leafB.position.set(-3.66, 0.67, 0.37);
    const leafC = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), shrubMat2);
    leafC.position.set(-3.96, 0.69, 0.19);
    diorama.add(plantPot, potRim, plantStem, leafA, leafB, leafC);

    // Framed Minimalist Wall Art & Floating Timber Bookshelf
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.05), roofSlateMat);
    artFrame.position.set(-2.95, 2.1, -2.35);
    const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 0.06), mat(0xfafaf9, 0.9));
    artCanvas.position.set(-2.95, 2.1, -2.34);
    const artCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 14), copperTrimMat);
    artCircle.rotation.x = Math.PI / 2;
    artCircle.position.set(-2.95, 2.12, -2.33);
    const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.2), rafterMat);
    shelfBoard.position.set(-2.95, 1.58, -2.28);
    const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.14), roofSlateMat);
    book1.position.set(-3.2, 1.72, -2.28);
    const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.19, 0.14), shrubMat1);
    book2.position.set(-3.12, 1.7, -2.28);
    const book3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.14), copperTrimMat);
    book3.position.set(-3.04, 1.71, -2.28);
    const shelfVase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.18, 10), mat(0xffffff, 0.35));
    shelfVase.position.set(-2.72, 1.7, -2.28);
    diorama.add(artFrame, artCanvas, artCircle, shelfBoard, book1, book2, book3, shelfVase);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 12), roofSlateMat);
    lampBase.position.set(-2.82, 0.1, -0.35);
    const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.44, 10), copperTrimMat);
    lampStand.position.set(-2.82, 0.82, -0.35);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 14, true), mat(0xfef3c7, 0.4, 0.05, 0xfbbf24, 0.5));
    lampShade.position.set(-2.82, 1.54, -0.35);
    diorama.add(lampBase, lampStand, lampShade);

    const wallClockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16), roofSlateMat);
    wallClockRim.rotation.x = Math.PI / 2;
    wallClockRim.position.set(0.95, 2.45, -2.36);
    const wallClock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), mat(0xffffff, 0.35, 0.1));
    wallClock.rotation.x = Math.PI / 2;
    wallClock.position.set(0.95, 2.45, -2.35);
    const clockHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.07), mat(0x0f172a, 0.5));
    clockHand.position.set(0.95, 2.49, -2.34);
    const clockHand2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.07), copperTrimMat);
    clockHand2.position.set(0.99, 2.45, -2.34);
    diorama.add(wallClockRim, wallClock, clockHand, clockHand2);

    // Kitchen Subway Backsplash & Overhead Architectural Cabinet
    const backsplash = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 0.04), mat(0xffffff, 0.35, 0.08));
    backsplash.position.set(1.55, 1.32, -2.35);
    const upperCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.52, 0.36), mat(0x1c3144, 0.55, 0.14));
    upperCabinet.position.set(1.55, 2.02, -2.22);
    upperCabinet.castShadow = true;
    const cabinetHandle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.04), copperTrimMat);
    cabinetHandle.position.set(1.55, 1.84, -2.02);
    diorama.add(backsplash, upperCabinet, cabinetHandle);

    // Interactive tracking collections & glow lights (declared before calling registerInteractive)
    const interactiveGroups = {};
    const raycastMeshes = [];
    const glowLights = {};

    // Clean architectural ground reference (no noisy particle dust)
    const sparklePoints = new THREE.Group();
    const sparkleMat = { opacity: 0 };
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

    // --- STYLIZED ARTICULATED 3D CHARACTER (1.26x Scale, Expressive Face, Hair, Backpack & Two-Tone Sneakers) ---
    const characterGroup = new THREE.Group();
    characterGroup.scale.setScalar(1.26);
    const skinMat = mat(0xf4caa6, 0.58, 0.02);
    const charShirtMat = mat(0x1c3144, 0.62, 0.08);
    const charInnerMat = mat(0xffffff, 0.68, 0.02);
    const charPantsMat = mat(0x1e293b, 0.76, 0.04);
    const charShoeMat = mat(0xffffff, 0.48, 0.05);
    const charShoeAccentMat = mat(0xb86b35, 0.52, 0.08);
    const charHairMat = mat(0x231b17, 0.68, 0.06);
    const charAccentMat = mat(0xb86b35, 0.52, 0.1);

    // Subtle Ground Highlight Ring beneath character for instant focal clarity
    const charFloorRing = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.3, 20),
      new THREE.MeshBasicMaterial({ color: 0x1c3144, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    charFloorRing.rotation.x = -Math.PI / 2;
    charFloorRing.position.y = 0.055;
    characterGroup.add(charFloorRing);

    // Articulated Legs + Cuffs + Two-Tone Sneakers
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.088, 0.5, 0);
    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.42, 10), charPantsMat);
    leftLeg.position.y = -0.21;
    leftLeg.castShadow = true;
    const leftSole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.19), charShoeMat);
    leftSole.position.set(0, -0.45, 0.03);
    const leftShoeTop = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.055, 0.16), charShoeAccentMat);
    leftShoeTop.position.set(0, -0.41, 0.02);
    leftLegPivot.add(leftLeg, leftSole, leftShoeTop);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.088, 0.5, 0);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.42, 10), charPantsMat);
    rightLeg.position.y = -0.21;
    rightLeg.castShadow = true;
    const rightSole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.19), charShoeMat);
    rightSole.position.set(0, -0.45, 0.03);
    const rightShoeTop = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.055, 0.16), charShoeAccentMat);
    rightShoeTop.position.set(0, -0.41, 0.02);
    rightLegPivot.add(rightLeg, rightSole, rightShoeTop);

    // Layered Torso: Jacket/Cardigan, Crisp Tee, Belt & Mini Backpack
    const torsoGroup = new THREE.Group();
    const torsoCore = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.5, 14), charShirtMat);
    torsoCore.position.y = 0.76;
    torsoCore.castShadow = true;
    const innerFront = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.07), charInnerMat);
    innerFront.position.set(0, 0.78, 0.145);
    const beltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.198, 0.055, 14), mat(0x3b2c20, 0.55, 0.18));
    beltMesh.position.y = 0.54;
    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), mat(0xe2b997, 0.3, 0.75));
    beltBuckle.position.set(0, 0.54, 0.19);
    const collarMesh = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.026, 8, 14), charInnerMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = 1.01;
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.12), mat(0x475569, 0.68, 0.1));
    backpack.position.set(0, 0.78, -0.2);
    const backpackPocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.04), charAccentMat);
    backpackPocket.position.set(0, 0.72, -0.27);
    const femaleSkirt = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.34, 14), mat(0x1c3144, 0.72, 0.04));
    femaleSkirt.position.y = 0.43;
    femaleSkirt.visible = false;
    const maleTie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.2, 0.03), charAccentMat);
    maleTie.position.set(0, 0.84, 0.182);
    torsoGroup.add(torsoCore, innerFront, beltMesh, beltBuckle, collarMesh, backpack, backpackPocket, femaleSkirt, maleTie);

    // Articulated Arms with Rolled Sleeves & Hands
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.22, 0.94, 0);
    const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 10), charShirtMat);
    leftSleeve.position.y = -0.12;
    const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.14, 10), skinMat);
    leftForearm.position.y = -0.28;
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), skinMat);
    leftHand.position.y = -0.37;
    leftArmPivot.add(leftSleeve, leftForearm, leftHand);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.22, 0.94, 0);
    const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 10), charShirtMat);
    rightSleeve.position.y = -0.12;
    const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.14, 10), skinMat);
    rightForearm.position.y = -0.28;
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), skinMat);
    rightHand.position.y = -0.37;
    rightArmPivot.add(rightSleeve, rightForearm, rightHand);

    // Expressive Sculpted Head, Ears, Brows, Layered Eyes & Swappable Hairstyles
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.28, 0);
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.1, 10), skinMat);
    neckMesh.position.y = -0.19;
    const charHead = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 16), skinMat);
    charHead.castShadow = true;
    const leftEar = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), skinMat);
    leftEar.position.set(-0.22, -0.01, -0.01);
    const rightEar = leftEar.clone();
    rightEar.position.x = 0.22;

    // 3-Layer Expressive Eyes (sclera + dark iris + bright glint), brows, blush & smile
    const scleraMat = mat(0xffffff, 0.2, 0.0);
    const eyeMat = mat(0x0f172a, 0.15, 0.1);
    const eyeGlintMat = mat(0xffffff, 0.1, 0.0, 0xffffff, 0.9);
    const browMat = mat(0x231b17, 0.7);
    const cheekMat = mat(0xef9a8a, 0.85, 0.0);

    const leftSclera = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), scleraMat);
    leftSclera.scale.set(1, 1.1, 0.55);
    leftSclera.position.set(-0.076, 0.02, 0.205);
    const rightSclera = leftSclera.clone();
    rightSclera.position.x = 0.076;

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
    leftEye.position.set(-0.074, 0.02, 0.222);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.074;

    const leftGlint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), eyeGlintMat);
    leftGlint.position.set(-0.065, 0.032, 0.242);
    const rightGlint = leftGlint.clone();
    rightGlint.position.x = 0.083;

    const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.014, 0.018), browMat);
    leftBrow.position.set(-0.076, 0.078, 0.214);
    leftBrow.rotation.z = 0.08;
    const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.014, 0.018), browMat);
    rightBrow.position.set(0.076, 0.078, 0.214);
    rightBrow.rotation.z = -0.08;

    const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), cheekMat);
    leftCheek.scale.set(1.25, 0.62, 0.35);
    leftCheek.position.set(-0.125, -0.03, 0.185);
    const rightCheek = leftCheek.clone();
    rightCheek.position.x = 0.125;

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
    nose.position.set(0, -0.012, 0.228);

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 10, Math.PI), mat(0xa84b3e, 0.55));
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.056, 0.212);

    // Male Hair Group (textured quiff + sculpted cap + side fades)
    const maleHairGroup = new THREE.Group();
    const hairCapM = new THREE.Mesh(
      new THREE.SphereGeometry(0.244, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      charHairMat
    );
    hairCapM.position.y = 0.018;
    const quiffM = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), charHairMat);
    quiffM.scale.set(1.35, 0.65, 0.9);
    quiffM.position.set(-0.03, 0.2, 0.12);
    quiffM.rotation.z = -0.18;
    const backHairM = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.16), charHairMat);
    backHairM.position.set(0, -0.01, -0.15);
    maleHairGroup.add(hairCapM, quiffM, backHairM);

    // Female Hair Group (voluminous layered bob + top bun + copper headband)
    const femaleHairGroup = new THREE.Group();
    const hairCapF = new THREE.Mesh(
      new THREE.SphereGeometry(0.246, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
      charHairMat
    );
    hairCapF.position.y = 0.018;
    const bobLeft = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 10), charHairMat);
    bobLeft.scale.set(0.75, 1.6, 1.05);
    bobLeft.position.set(-0.18, -0.05, -0.02);
    const bobRight = bobLeft.clone();
    bobRight.position.x = 0.18;
    const bangsF = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.065, 0.08), charHairMat);
    bangsF.position.set(0.02, 0.16, 0.17);
    bangsF.rotation.z = 0.12;
    const femaleBun = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 12), charHairMat);
    femaleBun.position.set(0, 0.17, -0.2);
    const femaleBand = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.026, 8, 18), charAccentMat);
    femaleBand.rotation.x = Math.PI / 2 - 0.25;
    femaleBand.position.set(0, 0.09, 0.01);
    femaleHairGroup.add(hairCapF, bobLeft, bobRight, bangsF, femaleBun, femaleBand);
    femaleHairGroup.visible = false;

    // Festive Christmas edition toggle (enabled on Landing page via ?festive=1)
    const IS_FESTIVE = new URLSearchParams(window.location.search).get('festive') === '1';

    headGroup.add(
      neckMesh, charHead, leftEar, rightEar,
      leftSclera, rightSclera, leftEye, rightEye, leftGlint, rightGlint,
      leftBrow, rightBrow, leftCheek, rightCheek, nose, smile,
      maleHairGroup, femaleHairGroup
    );

    // Santa Hat on the walking 3D resident when festive Christmas mode is active
    if (IS_FESTIVE) {
      const santaHat = new THREE.Group();
      const hatBrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.225, 0.052, 10, 20),
        mat(0xffffff, 0.85, 0.02)
      );
      hatBrim.rotation.x = Math.PI / 2;
      hatBrim.position.set(0, 0.19, 0.01);

      const hatCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.21, 0.42, 14),
        mat(0xdc2626, 0.65, 0.04)
      );
      hatCone.position.set(0.05, 0.38, -0.02);
      hatCone.rotation.z = -0.24;
      hatCone.rotation.x = -0.1;

      const hatPom = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 10, 10),
        mat(0xffffff, 0.88, 0.02)
      );
      hatPom.position.set(0.14, 0.56, -0.05);

      santaHat.add(hatBrim, hatCone, hatPom);
      headGroup.add(santaHat);
    }

    characterGroup.add(leftLegPivot, rightLegPivot, torsoGroup, leftArmPivot, rightArmPivot, headGroup);
    characterGroup.position.set(-2.6, 0.04, 1.85);
    diorama.add(characterGroup);

    // Floating Name Tag Sprite above the 3D Character Head (Warm Architectural Pill)
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 256;
    nameCanvas.height = 64;
    const nameCtx = nameCanvas.getContext('2d');
    const nameTexture = new THREE.CanvasTexture(nameCanvas);
    const nameSpriteMat = new THREE.SpriteMaterial({ map: nameTexture, transparent: true, depthTest: false });
    const nameSprite = new THREE.Sprite(nameSpriteMat);
    nameSprite.position.set(0, 1.84, 0);
    nameSprite.scale.set(1.48, 0.37, 1);
    characterGroup.add(nameSprite);

    function updateCharacterNameTag(name) {
      const cleanName = (name || 'Tamu').trim().slice(0, 16);
      nameCtx.clearRect(0, 0, nameCanvas.width, nameCanvas.height);

      nameCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      nameCtx.strokeStyle = 'rgba(54, 75, 92, 0.32)';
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

      nameCtx.font = '600 22px "Plus Jakarta Sans", Inter, sans-serif';
      nameCtx.fillStyle = '#1E1B18';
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
        charShirtMat.color.setHex(0x8e5f32);
        charPantsMat.color.setHex(0x3b4856);
        charHairMat.color.setHex(0x3c271e);
        maleTie.visible = false;
        maleHairGroup.visible = false;
        femaleHairGroup.visible = true;
        femaleSkirt.visible = true;
        btnFemale.className = 'px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#b38657] text-white transition cursor-pointer';
        btnMale.className = 'px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
      } else {
        charShirtMat.color.setHex(0x364b5c);
        charPantsMat.color.setHex(0x27303a);
        charHairMat.color.setHex(0x231d1a);
        maleTie.visible = true;
        maleHairGroup.visible = true;
        femaleHairGroup.visible = false;
        femaleSkirt.visible = false;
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

      // Wall-mounted AC with status LED & insulated piping
      const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.36, 0.32), mat(0xf8fafc, 0.28, 0.1));
      acUnit.position.set(2.75, 2.45, -2.22);
      acUnit.castShadow = true;
      const acVent = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.06), mat(0x334155, 0.5));
      acVent.position.set(2.75, 2.34, -2.05);
      const acLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.04), mat(0x22c55e, 0.2, 0.1, 0x22c55e, 0.9));
      acLed.position.set(3.26, 2.52, -2.05);
      const acPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.58, 8), mat(0xe2e8f0, 0.6));
      acPipe.rotation.z = Math.PI / 2;
      acPipe.position.set(3.68, 2.42, -2.3);
      // Washing machine with dial & detergent drawer
      const washer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.78), mat(0xf1f5f9, 0.35, 0.12));
      washer.position.set(3.25, 0.55, 0.85);
      washer.castShadow = true;
      const washerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.04), mat(0x364b5c, 0.4, 0.2));
      washerPanel.position.set(3.25, 0.92, 1.24);
      const washerDial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 10), mat(0xd6b28d, 0.35, 0.5));
      washerDial.rotation.x = Math.PI / 2;
      washerDial.position.set(3.48, 0.92, 1.26);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 18), mat(0x1e293b, 0.2, 0.6, 0x6366f1, 0.25));
      drum.rotation.x = Math.PI / 2;
      drum.position.set(3.25, 0.54, 1.24);
      // Refrigerator with freezer seam & steel handles
      const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.48, 0.72), mat(0xcbd5e1, 0.28, 0.4));
      fridge.position.set(3.3, 0.82, -0.35);
      fridge.castShadow = true;
      const fridgeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.025, 0.74), mat(0x475569, 0.5));
      fridgeSeam.position.set(3.3, 1.08, -0.35);
      const fridgeHandleTop = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.05), mat(0x364b5c, 0.3, 0.6));
      fridgeHandleTop.position.set(3.04, 1.26, 0.03);
      const fridgeHandleBot = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.36, 0.05), mat(0x364b5c, 0.3, 0.6));
      fridgeHandleBot.position.set(3.04, 0.76, 0.03);
      g.add(
        tvBezel, tvScreen, acUnit, acVent, acLed, acPipe,
        washer, washerPanel, washerDial, drum,
        fridge, fridgeSeam, fridgeHandleTop, fridgeHandleBot
      );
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

    // --- 6. PERABOTAN (Left Zone: Cozy Sofa with Pillows & Wooden Coffee Table with Mug & Magazine) ---
    {
      const g = new THREE.Group();
      const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.34, 0.86), mat(0x8c6252, 0.86, 0.0));
      sofaSeat.position.set(-1.65, 0.36, 0.1);
      sofaSeat.castShadow = true;
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.62, 0.22), mat(0x775042, 0.86, 0.0));
      sofaBack.position.set(-1.65, 0.68, -0.22);
      sofaBack.castShadow = true;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.86), mat(0x6e483b, 0.86, 0.0));
      armL.position.set(-2.55, 0.46, 0.1);
      const armR = armL.clone();
      armR.position.x = -0.75;
      // Tapered wooden sofa legs
      const legMat = mat(0x5b3e29, 0.72);
      [[-2.5, -0.22], [-0.8, -0.22], [-2.5, 0.42], [-0.8, 0.42]].forEach(([lx, lz]) => {
        const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.18, 8), legMat);
        sLeg.position.set(lx, 0.14, lz);
        g.add(sLeg);
      });
      // Throw pillows
      const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.12), mat(0xf5ede4, 0.9));
      pillow1.position.set(-2.22, 0.64, -0.04);
      pillow1.rotation.z = 0.16;
      pillow1.rotation.x = -0.18;
      const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.12), mat(0x55755c, 0.9));
      pillow2.position.set(-1.08, 0.63, -0.04);
      pillow2.rotation.z = -0.15;
      pillow2.rotation.x = -0.18;

      // Coffee table with ceramic mug & open magazine
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.64), mat(0xa77442, 0.58, 0.06));
      tableTop.position.set(-1.65, 0.42, 1.15);
      tableTop.castShadow = true;
      const tableLeg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.36), mat(0x6f4e37, 0.7));
      tableLeg.position.set(-1.65, 0.23, 1.15);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.08, 10), mat(0xf8f6f1, 0.3));
      mug.position.set(-1.32, 0.5, 1.12);
      const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.22), mat(0x364b5c, 0.7));
      magazine.position.set(-1.82, 0.47, 1.18);
      magazine.rotation.y = 0.22;

      g.add(sofaSeat, sofaBack, armL, armR, pillow1, pillow2, tableTop, tableLeg, mug, magazine);
      registerInteractive('perabotan', g);
    }

    // --- 7. FESTIVE CHRISTMAS DECORATIONS (Landing Page Only via ?festive=1) ---
    let festiveFairyLights = [];
    let festiveTreeStar = null;
    let festiveSnowPoints = null;
    let festiveSnowVelocities = null;

    if (IS_FESTIVE) {
      const snowMat = mat(0xffffff, 0.82, 0.04, 0xe0f2fe, 0.14);
      const pineMat1 = mat(0x14532d, 0.72, 0.04);
      const pineMat2 = mat(0x166534, 0.68, 0.04);
      const redFestiveMat = mat(0xdc2626, 0.35, 0.18);
      const goldFestiveMat = mat(0xfacc15, 0.25, 0.65, 0xfde047, 0.55);

      // 7A. Fresh Snow Blankets on Gable Roof Slopes, Ridge, Chimney, Divider & Side Wall
      const snowRoofL = new THREE.Mesh(new THREE.BoxGeometry(5.16, 0.11, 1.8), snowMat);
      snowRoofL.position.set(-2.35, 3.79, -2.26);
      snowRoofL.rotation.x = 0.26;
      snowRoofL.rotation.z = 0.14;
      const snowRoofR = new THREE.Mesh(new THREE.BoxGeometry(5.16, 0.11, 1.8), snowMat);
      snowRoofR.position.set(2.35, 3.79, -2.26);
      snowRoofR.rotation.x = 0.26;
      snowRoofR.rotation.z = -0.14;
      const snowRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.86, 10), snowMat);
      snowRidge.rotation.x = Math.PI / 2 + 0.26;
      snowRidge.position.set(0, 4.13, -2.26);
      const snowChimney = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.11, 0.62), snowMat);
      snowChimney.position.set(3.45, 4.4, -2.42);
      const snowDivider = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 3.48), snowMat);
      snowDivider.position.set(0, 3.04, -0.75);
      const snowSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 2.24), snowMat);
      snowSideWall.position.set(-4.48, 3.29, -1.62);
      diorama.add(snowRoofL, snowRoofR, snowRidge, snowChimney, snowDivider, snowSideWall);

      // Soft snow caps on front shrubs & courtyard tree
      [-4.15, -3.65, -3.18, -2.7].forEach((sx, idx) => {
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(idx % 2 === 0 ? 0.17 : 0.13, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
          snowMat
        );
        cap.position.set(sx, 0.56 + (idx % 2) * 0.04, 2.66);
        diorama.add(cap);
      });
      const treeSnowCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        snowMat
      );
      treeSnowCap.position.set(-4.16, 1.5, 2.15);
      diorama.add(treeSnowCap);

      // 7B. Radiant 3D Christmas Tree with Ornaments, Spinning Golden Star & Wrapped Gifts
      const treeGroup = new THREE.Group();
      treeGroup.position.set(-3.75, 0.09, -0.95);

      const treeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.03, 18), redFestiveMat);
      treeSkirt.position.y = 0.015;
      const xTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.28, 10), mat(0x6b4423, 0.85));
      xTrunk.position.y = 0.15;

      const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.72, 12), pineMat1);
      tier1.position.y = 0.62;
      tier1.castShadow = true;
      const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.62, 12), pineMat2);
      tier2.position.y = 1.06;
      tier2.castShadow = true;
      const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.5, 12), pineMat1);
      tier3.position.y = 1.44;
      tier3.castShadow = true;

      // Snow tips crowning the Christmas tree
      const treeTopSnow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 10), snowMat);
      treeTopSnow.position.y = 1.62;

      // Glowing golden star topper
      festiveTreeStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldFestiveMat);
      festiveTreeStar.position.y = 1.8;

      const treeLight = new THREE.PointLight(0xfde047, 0.9, 4.2);
      treeLight.position.set(0.15, 1.35, 0.35);

      treeGroup.add(treeSkirt, xTrunk, tier1, tier2, tier3, treeTopSnow, festiveTreeStar, treeLight);

      // Colorful baubles around the tree tiers
      const baubleColors = [0xef4444, 0xfacc15, 0x38bdf8, 0xf97316, 0xffffff];
      const baublePositions = [
        [0.42, 0.45, 0.22], [-0.36, 0.48, 0.28], [0.1, 0.42, 0.46], [-0.44, 0.46, -0.18],
        [0.34, 0.88, 0.18], [-0.3, 0.9, 0.22], [0.05, 0.86, 0.36], [0.28, 0.92, -0.22],
        [0.2, 1.28, 0.15], [-0.18, 1.3, 0.14], [0.02, 1.24, 0.24], [-0.15, 1.32, -0.14]
      ];
      baublePositions.forEach(([bx, by, bz], idx) => {
        const c = baubleColors[idx % baubleColors.length];
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 8, 8),
          mat(c, 0.2, 0.55, c, 0.45)
        );
        b.position.set(bx, by, bz);
        treeGroup.add(b);
      });

      // 3 Wrapped Gift Boxes under the Christmas Tree
      function createGift(gx, gy, gz, w, h, d, boxHex, ribHex) {
        const gg = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(boxHex, 0.45, 0.1));
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, h + 0.015, 0.045), mat(ribHex, 0.3, 0.4));
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, h + 0.015, d + 0.02), mat(ribHex, 0.3, 0.4));
        const bow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mat(ribHex, 0.3, 0.4));
        bow.position.y = h / 2 + 0.03;
        gg.add(box, r1, r2, bow);
        gg.position.set(gx, gy + h / 2, gz);
        return gg;
      }
      treeGroup.add(
        createGift(0.38, 0.02, 0.38, 0.24, 0.2, 0.24, 0xdc2626, 0xfacc15),
        createGift(-0.28, 0.02, 0.46, 0.2, 0.16, 0.2, 0x0284c7, 0xffffff),
        createGift(0.1, 0.02, 0.52, 0.18, 0.14, 0.18, 0x059669, 0xf97316)
      );
      diorama.add(treeGroup);

      // 7C. Classic Christmas Wreath on Back-Left Door
      const wreathGroup = new THREE.Group();
      wreathGroup.position.set(-3.65, 1.44, -2.27);
      const wreathRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 18), pineMat2);
      const wreathBow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.06), redFestiveMat);
      wreathBow.position.set(0, -0.2, 0.03);
      wreathGroup.add(wreathRing, wreathBow);
      for (let w = 0; w < 6; w++) {
        const ang = (w / 6) * Math.PI * 2;
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), redFestiveMat);
        berry.position.set(Math.cos(ang) * 0.22, Math.sin(ang) * 0.22, 0.05);
        wreathGroup.add(berry);
      }
      diorama.add(wreathGroup);

      // 7D. Cheerful 3D Snowman beside Front Entrance Bollard
      const snowman = new THREE.Group();
      snowman.position.set(-0.22, 0.08, 2.58);
      const smBase = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), snowMat);
      smBase.position.y = 0.22;
      smBase.castShadow = true;
      const smMid = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), snowMat);
      smMid.position.y = 0.52;
      const smHead = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 12), snowMat);
      smHead.position.y = 0.76;
      const smScarf = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 8, 14), redFestiveMat);
      smScarf.rotation.x = Math.PI / 2;
      smScarf.position.y = 0.65;
      const smNose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 8), mat(0xf97316, 0.5));
      smNose.rotation.x = Math.PI / 2;
      smNose.position.set(0, 0.76, 0.17);
      const coalMat = mat(0x0f172a, 0.5);
      const smEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), coalMat);
      smEyeL.position.set(-0.048, 0.8, 0.12);
      const smEyeR = smEyeL.clone();
      smEyeR.position.x = 0.048;
      const smHatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 12), coalMat);
      smHatBrim.position.y = 0.88;
      const smHatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.16, 12), coalMat);
      smHatTop.position.y = 0.96;
      const smHatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.032, 12), redFestiveMat);
      smHatBand.position.y = 0.91;
      snowman.add(smBase, smMid, smHead, smScarf, smNose, smEyeL, smEyeR, smHatBrim, smHatTop, smHatBand);
      diorama.add(snowman);

      // 7E. Twinkling Fairy Lights along the Back Roof Fascia
      const bulbPalette = [0xfde047, 0xef4444, 0x34d399, 0x38bdf8, 0xfb923c];
      for (let i = 0; i < 15; i++) {
        const frac = i / 14;
        const bx = -4.35 + frac * 8.7;
        const dip = Math.sin(frac * Math.PI * 3) * 0.08;
        const col = bulbPalette[i % bulbPalette.length];
        const bMat = mat(col, 0.2, 0.1, col, 0.95);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), bMat);
        bulb.position.set(bx, 3.16 - Math.abs(dip), -1.98);
        diorama.add(bulb);
        festiveFairyLights.push({ mat: bMat, phase: i * 0.65 });
      }

      // 7F. Live High-Contrast 3D Falling Snow Particle System (1 single GPU draw call)
      const snowCount = 180;
      const snowPos = new Float32Array(snowCount * 3);
      festiveSnowVelocities = new Float32Array(snowCount);
      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 12.5;
        snowPos[i * 3 + 1] = Math.random() * 6.8;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 9.0;
        festiveSnowVelocities[i] = 0.02 + Math.random() * 0.024;
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const flakeCv = document.createElement('canvas');
      flakeCv.width = 32;
      flakeCv.height = 32;
      const flakeCx = flakeCv.getContext('2d');
      const flakeGrad = flakeCx.createRadialGradient(16, 16, 2, 16, 16, 15);
      flakeGrad.addColorStop(0, 'rgba(255,255,255,1)');
      flakeGrad.addColorStop(0.55, 'rgba(240,249,255,0.92)');
      flakeGrad.addColorStop(1, 'rgba(255,255,255,0)');
      flakeCx.fillStyle = flakeGrad;
      flakeCx.fillRect(0, 0, 32, 32);
      const snowSpriteMat = new THREE.PointsMaterial({
        color: 0xffffff,
        map: new THREE.CanvasTexture(flakeCv),
        size: 0.28,
        transparent: true,
        opacity: 0.96,
        depthWrite: false
      });
      festiveSnowPoints = new THREE.Points(snowGeo, snowSpriteMat);
      scene.add(festiveSnowPoints);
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

    let lastHoverCheck = 0;
    window.addEventListener('pointermove', e => {
      if (isPaused) return;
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

      // Throttle raycasting to ~15Hz so mouse movement never causes CPU spikes
      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;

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
     * 5. ANIMATION LOOP (Pause-aware for low CPU/GPU usage)
     *************************************************************************/
    const clock = new THREE.Clock();
    let isPaused = false;
    let rafId = null;
    let lastRenderTime = 0;
    const FRAME_INTERVAL_MS = 40; // ~25 FPS cap: smooth visuals with minimal GPU load

    function scheduleNextFrame() {
      if (!isPaused && rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    }

    function setPaused(paused) {
      isPaused = paused;
      if (paused && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!paused) {
        lastRenderTime = 0;
        scheduleNextFrame();
      }
    }

    document.addEventListener('visibilitychange', () => {
      setPaused(document.hidden);
    });

    function animate(now) {
      rafId = null;
      if (isPaused) return;
      rafId = requestAnimationFrame(animate);
      if (now && now - lastRenderTime < FRAME_INTERVAL_MS && !isDragging) return;
      lastRenderTime = now || performance.now();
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

      // Animate Festive Christmas elements (twinkling bulbs, spinning star, falling 3D snow)
      if (IS_FESTIVE) {
        if (festiveTreeStar) {
          festiveTreeStar.rotation.y = t * 1.4;
          festiveTreeStar.position.y = 1.8 + Math.sin(t * 2.6) * 0.025;
        }
        for (let i = 0; i < festiveFairyLights.length; i++) {
          const item = festiveFairyLights[i];
          item.mat.emissiveIntensity = 0.45 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3.6 + item.phase));
        }
        if (festiveSnowPoints && festiveSnowVelocities) {
          const posAttr = festiveSnowPoints.geometry.attributes.position;
          const arr = posAttr.array;
          for (let i = 0; i < festiveSnowVelocities.length; i++) {
            const idx = i * 3;
            arr[idx + 1] -= festiveSnowVelocities[i];
            arr[idx] += Math.sin(t * 1.2 + i) * 0.005;
            if (arr[idx + 1] < -0.2) {
              arr[idx + 1] = 6.2;
              arr[idx] = (Math.random() - 0.5) * 12;
            }
          }
          posAttr.needsUpdate = true;
        }
      }

      // Animate water droplet falling from sink faucet
      if (waterDropMesh) {
        const dropCycle = (t * 0.9) % 1;
        waterDropMesh.position.y = 1.28 - dropCycle * 0.34;
        const dropScale = 1 - dropCycle * 0.35;
        waterDropMesh.scale.set(dropScale, dropScale * 1.2, dropScale);
      }

      // Animate articulated walking 3D character along waypoints (natural arm & leg swing)
      const targetPt = walkWaypoints[currentWaypointIdx];
      const dx = targetPt.x - characterGroup.position.x;
      const dz = targetPt.z - characterGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08) {
        currentWaypointIdx = (currentWaypointIdx + 1) % walkWaypoints.length;
      } else {
        const speed = 0.022;
        characterGroup.position.x += (dx / dist) * speed;
        characterGroup.position.z += (dz / dist) * speed;
        const swing = Math.sin(t * 7.2);
        characterGroup.position.y = 0.04 + Math.abs(swing) * 0.032;
        leftLegPivot.rotation.x = swing * 0.46;
        rightLegPivot.rotation.x = -swing * 0.46;
        leftArmPivot.rotation.x = -swing * 0.42;
        rightArmPivot.rotation.x = swing * 0.42;
        headGroup.rotation.y = Math.sin(t * 2.1) * 0.14;
        headGroup.rotation.z = swing * 0.035;
        const desiredRotY = Math.atan2(dx, dz);
        let deltaRot = desiredRotY - characterGroup.rotation.y;
        while (deltaRot > Math.PI) deltaRot -= Math.PI * 2;
        while (deltaRot < -Math.PI) deltaRot += Math.PI * 2;
        characterGroup.rotation.y += deltaRot * 0.14;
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

    window.addEventListener('message', function (ev) {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'RR_DIORAMA_SYNC') {
        if (typeof msg.name === 'string' && msg.name.trim()) {
          updateCharacterNameTag(msg.name.trim());
        }
        if (msg.gender === 'FEMALE' || msg.gender === 'female') {
          setCharacterGender('female');
        } else if (msg.gender === 'MALE' || msg.gender === 'male') {
          setCharacterGender('male');
        }
      } else if (msg.type === 'RR_DIORAMA_RESET') {
        state.selectedCategoryId = null;
        resetCamera();
      } else if (msg.type === 'RR_DIORAMA_PAUSE') {
        setPaused(true);
      } else if (msg.type === 'RR_DIORAMA_RESUME') {
        setPaused(document.hidden);
      }
    });

    function startDiorama() {
      renderer.render(scene, camera);
      scheduleNextFrame();
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'RR_DIORAMA_READY' }, '*');
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', startDiorama, { once: true });
    } else {
      startDiorama();
    }
