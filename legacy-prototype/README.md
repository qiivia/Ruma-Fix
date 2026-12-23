# RawatRumah

Prototipe situs statis dengan desain HP dan desktop. Tidak perlu `npm install` atau proses build.

## Menjalankan

1. Buka folder `RawatRumah` di VS Code.
2. Klik kanan `index.html` → **Open with Live Server**. Tanpa ekstensi, buka `index.html` langsung di Chrome atau Edge.
3. Untuk mencoba tampilan HP di komputer, tekan `F12`, lalu `Ctrl+Shift+M`. Lebar di bawah 900 px memakai desain mobile; mulai 900 px memakai desain desktop. Jika suatu layar hanya punya desain mobile, layar tersebut tetap dapat dibuka di desktop.

Untuk membuka di HP, gunakan alamat dari hosting proyek atau alamat IP komputer yang menjalankan Live Server pada jaringan Wi-Fi yang sama. Jangan membuka `localhost` komputer dari HP; simpan seluruh struktur folder jika menyalin proyek.

## Struktur

- `index.html` — pintu masuk situs responsif.
- `wireframe.html` — papan lama untuk melihat 30 desain sekaligus.
- `pages/mobile/` dan `pages/desktop/` — halaman situs.
- `css/` — CSS desain, papan, dan responsivitas.
- `assets/js/` — navigasi dan interaksi.
- `assets/vendor/` dan `components/` — Three.js dan diorama rumah.

Pendaftaran, pembayaran, dan pelacakan masih simulasi; proyek ini tidak memiliki backend.
