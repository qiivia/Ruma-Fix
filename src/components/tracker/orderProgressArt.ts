export interface OrderProgressStage {
  label: string;
  status: string;
  description: string;
  svg: string;
}

export const ORDER_PROGRESS_STAGES: OrderProgressStage[] = [
  {
    label: "Konfirmasi",
    status: "Pesanan diterima teknisi",
    description: "Teknisi mengonfirmasi ketersediaan dan detail pekerjaan rumah Anda.",
    svg: `<svg viewBox="0 0 420 180" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <g class="anim-card-float">
        <rect x="136" y="24" width="118" height="134" rx="16" fill="#ffffff" stroke="#475569" stroke-width="4.5"/>
        <rect x="169" y="16" width="52" height="16" rx="7" fill="#2b394a"/>
        <line x1="158" y1="54" x2="232" y2="54" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
        <line x1="158" y1="74" x2="216" y2="74" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
        <line x1="158" y1="94" x2="226" y2="94" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
        <line x1="158" y1="114" x2="196" y2="114" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
        <g class="anim-badge-pop">
          <circle cx="248" cy="116" r="28" fill="#c59b6d" stroke="#ffffff" stroke-width="4"/>
          <path class="anim-check-stroke" d="M236 117 L245 126 L261 107" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>
      <circle cx="112" cy="52" r="4" fill="#c9a074" class="anim-sparkle"/>
      <circle cx="288" cy="48" r="3.5" fill="#4b6073" class="anim-sparkle"/>
    </svg>`,
  },
  {
    label: "Dijadwalkan",
    status: "Jadwal kunjungan terkunci",
    description: "Jadwal kunjungan teknisi sudah dikunci sesuai slot waktu pilihan Anda.",
    svg: `<svg viewBox="0 0 420 180" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <g class="anim-cal">
        <rect x="88" y="34" width="144" height="114" rx="16" fill="#ffffff" stroke="#475569" stroke-width="4"/>
        <path d="M88 50 C88 41.16 95.16 34 104 34 L216 34 C224.84 34 232 41.16 232 50 L232 66 L88 66 Z" fill="#2b394a"/>
        <rect x="118" y="24" width="10" height="20" rx="5" fill="#c59b6d"/>
        <rect x="192" y="24" width="10" height="20" rx="5" fill="#c59b6d"/>
        <rect x="108" y="80" width="22" height="18" rx="4" fill="#e6d6c3"/>
        <rect x="142" y="80" width="22" height="18" rx="4" fill="#e6d6c3"/>
        <rect x="176" y="80" width="34" height="18" rx="4" fill="#c59b6d" class="anim-slot"/>
        <rect x="108" y="108" width="22" height="18" rx="4" fill="#f1e9dc"/>
        <rect x="142" y="108" width="22" height="18" rx="4" fill="#f1e9dc"/>
      </g>
      <g class="anim-house">
        <circle cx="294" cy="92" r="40" fill="#ffffff" stroke="#4b6073" stroke-width="6"/>
        <circle cx="294" cy="92" r="4.5" fill="#c59b6d"/>
        <line x1="294" y1="92" x2="294" y2="66" stroke="#2b394a" stroke-width="5" stroke-linecap="round"/>
        <line x1="294" y1="92" x2="314" y2="92" stroke="#c59b6d" stroke-width="5" stroke-linecap="round"/>
      </g>
    </svg>`,
  },
  {
    label: "Menuju",
    status: "Teknisi menuju lokasi",
    description: "Teknisi sedang dalam perjalanan menuju alamat rumah Anda.",
    svg: `<svg viewBox="0 0 420 180" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <line x1="48" y1="138" x2="372" y2="138" stroke="#c59b6d" stroke-width="5" stroke-linecap="round" class="anim-road-dash"/>
      <g class="anim-vehicle">
        <rect x="78" y="76" width="96" height="50" rx="12" fill="#2b394a"/>
        <path d="M174 88 L200 88 C208 88 214 94 216 102 L220 126 L174 126 Z" fill="#4b6073"/>
        <rect x="182" y="96" width="24" height="16" rx="4" fill="#dce3e8"/>
        <rect x="92" y="92" width="44" height="14" rx="4" fill="#c9a074"/>
        <g class="anim-wheel">
          <circle cx="110" cy="130" r="14" fill="#0f172a"/>
          <circle cx="110" cy="130" r="5" fill="#cbd5e1"/>
        </g>
        <g class="anim-wheel">
          <circle cx="192" cy="130" r="14" fill="#0f172a"/>
          <circle cx="192" cy="130" r="5" fill="#cbd5e1"/>
        </g>
      </g>
      <g class="anim-house">
        <path d="M322 46 C305 46 292 59 292 76 C292 98 322 126 322 126 C322 126 352 98 352 76 C352 59 339 46 322 46 Z" fill="#c59b6d"/>
        <circle cx="322" cy="76" r="12" fill="#ffffff"/>
      </g>
    </svg>`,
  },
  {
    label: "Dikerjakan",
    status: "Sedang dikerjakan teknisi",
    description: "Pekerjaan perawatan atau perbaikan sedang berlangsung di lokasi.",
    svg: `<svg viewBox="0 0 420 180" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <rect x="108" y="114" width="204" height="22" rx="8" fill="#c9a074" stroke="#8f6438" stroke-width="3.5"/>
      <rect x="128" y="136" width="22" height="26" rx="4" fill="#9f7447"/>
      <rect x="270" y="136" width="22" height="26" rx="4" fill="#9f7447"/>
      <g class="anim-nail">
        <rect x="197" y="78" width="14" height="5" rx="2.5" fill="#2b394a"/>
        <rect x="201.5" y="83" width="5" height="31" rx="2" fill="#475569"/>
      </g>
      <g class="anim-dust-l">
        <circle cx="186" cy="108" r="10" fill="#efe4d4" opacity="0.9"/>
        <circle cx="174" cy="100" r="7" fill="#d8c7b0" opacity="0.85"/>
        <circle cx="164" cy="112" r="5" fill="#ffffff" opacity="0.8"/>
      </g>
      <g class="anim-dust-r">
        <circle cx="222" cy="108" r="10" fill="#efe4d4" opacity="0.9"/>
        <circle cx="234" cy="100" r="7" fill="#d8c7b0" opacity="0.85"/>
        <circle cx="244" cy="112" r="5" fill="#ffffff" opacity="0.8"/>
      </g>
      <g class="anim-hammer">
        <rect x="208" y="42" width="11" height="58" rx="5" transform="rotate(-48 213 71)" fill="#b38657" stroke="#7c552e" stroke-width="2.5"/>
        <rect x="174" y="34" width="44" height="22" rx="6" transform="rotate(-48 196 45)" fill="#2b394a"/>
        <rect x="180" y="36" width="12" height="18" rx="3" transform="rotate(-48 196 45)" fill="#64748b"/>
      </g>
    </svg>`,
  },
  {
    label: "Cek hasil",
    status: "Periksa hasil kerjanya",
    description: "Pastikan hasil pekerjaan dan foto Before–After sudah sesuai sebelum melepas Escrow.",
    svg: `<svg viewBox="0 0 420 180" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <path d="M180 30 L248 48 L248 94 C248 126 218 148 180 158 C142 148 112 126 112 94 L112 48 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      <g class="anim-loupe">
        <line x1="212" y1="112" x2="256" y2="148" stroke="#2b394a" stroke-width="11" stroke-linecap="round"/>
        <circle cx="180" cy="88" r="42" fill="#f8fafc" stroke="#4b6073" stroke-width="7"/>
        <path d="M161 89 L174 102 L199 74" fill="none" stroke="#4d8b5c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" class="anim-verified-check"/>
      </g>
      <circle cx="286" cy="64" r="6" fill="#c9a074" class="anim-sparkle"/>
      <circle cx="96" cy="72" r="4.5" fill="#4d8b5c" class="anim-sparkle"/>
    </svg>`,
  },
  {
    label: "Ulasan",
    status: "Pesanan tuntas & garansi aktif",
    description: "Berikan penilaian bintang dan ulasan untuk membantu warga lain.",
    svg: `<svg viewBox="0 0 420 180" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <rect x="76" y="34" width="268" height="96" rx="22" fill="#ffffff" stroke="#475569" stroke-width="4"/>
      <polygon points="146,130 168,130 144,152" fill="#ffffff" stroke="#475569" stroke-width="4" stroke-linejoin="round"/>
      <rect x="142" y="124" width="32" height="10" fill="#ffffff"/>
      <g transform="translate(98, 62)">
        <polygon class="star-anim-1" points="22,2 27.6,13.4 40,15.2 31,24 33.1,36.4 22,30.5 10.9,36.4 13,24 4,15.2 16.4,13.4" fill="#c9a074"/>
        <polygon class="star-anim-2" points="64,2 69.6,13.4 82,15.2 73,24 75.1,36.4 64,30.5 52.9,36.4 55,24 46,15.2 58.4,13.4" fill="#c9a074"/>
        <polygon class="star-anim-3" points="106,2 111.6,13.4 124,15.2 115,24 117.1,36.4 106,30.5 94.9,36.4 97,24 88,15.2 100.4,13.4" fill="#c9a074"/>
        <polygon class="star-anim-4" points="148,2 153.6,13.4 166,15.2 157,24 159.1,36.4 148,30.5 136.9,36.4 139,24 130,15.2 142.4,13.4" fill="#c9a074"/>
        <polygon class="star-anim-5" points="190,2 195.6,13.4 208,15.2 199,24 201.1,36.4 190,30.5 178.9,36.4 181,24 172,15.2 184.4,13.4" fill="#c9a074"/>
      </g>
    </svg>`,
  },
];
