# DESIGN.md: LMS UMUM

Dokumen arah desain untuk antarmuka portal pembelajaran **LMS UMUM** (lintas jenjang SD sampai Umum).

## Identitas & Karakter
- **Kepribadian**: Akademik modern, rapi, tenang, dan responsif.
- **Tiga Dial Desain**:
  - **ENERGY = 2 (Balanced)**: Jelas, percaya diri, dan fungsional tanpa dekorasi berlebihan.
  - **RHYTHM = 2 (Varied with discipline)**: Variasi hierarki antara strip KPI, kartu aksi prioritas, grafik analitik, dan tabel data.
  - **MOTION = 2 (Purposeful choreography)**: Transisi perpindahan menu berarah, indikator navigasi elastis, staggered card reveal, serta exit animation pada modal/drawer. Semua animasi nonaktif otomatis saat `prefers-reduced-motion: reduce`.

## Palet Warna (Light & Dark Mode)
Semua komponen dan grafik SVG menggunakan token CSS di `css/style.css` (`:root` dan `html[data-theme="dark"]`).

| Peran | Light Mode | Dark Mode | Alasan |
|---|---|---|---|
| Background (`--bg`) | `#f4f6fb` | `#0b1220` | Latar lembut untuk mengurangi silau baca jangka panjang |
| Surface (`--surface`) | `#ffffff` | `#111a2e` | Pemisah bersih antara kanvas dan kartu konten |
| Primary (`--pri`) | `#1d4ed8` | `#3b82f6` | Biru akademik untuk aksi utama dan navigasi |
| Secondary Teal (`--teal`) | `#0f766e` | `#2dd4bf` | Progres belajar, pertemuan, dan aksen gradasi institusional |
| Accent Violet (`--vio`) | `#6d28d9` | `#a78bfa` | Metrik peserta dan ringkasan analitik |
| Teks Utama (`--ink`) | `#0f172a` | `#f1f5f9` | Kontras > 12:1 di atas permukaan kartu |
| Teks Sekunder (`--mute`) | `#475569` | `#94a3b8` | Memenuhi standar WCAG AA (>= 4.5:1) untuk teks kecil |
| Semantik Sukses (`--ok`) | `#15803d` | `#22c55e` | Status selesai, nilai baik, dan koneksi aktif |
| Semantik Peringatan (`--amb`) | `#d97706` | `#f59e0b` | Antrean mendesak, tenggat dekat, dan status revisi |
| Semantik Galat (`--err`) | `#b91c1c` | `#f87171` | Aksi destruktif, terlambat, dan pesan galat |

## Tipografi
- **Heading & Brand**: `Plus Jakarta Sans` (600, 700, 800), karakter geometris ramah untuk judul dan angka KPI (`tabular-nums`).
- **Body & Kontrol**: `Inter` (400, 500, 600, 700), keterbacaan tinggi pada tabel data, formulir, dan perangkat seluler.

## Skala Radius & Elevasi
- **Radius**: `--r-sm: 8px` (badge/rank), `--r-md: 10px` (tombol/input), `--r: 14px` (kartu/panel), `--r-xl: 18px` (modal/drawer), `99px` (pill/chip/switch).
- **Elevasi**: Kartu standar menggunakan border 1px + bayangan minimal; bayangan medium (`--sh-md`) hanya dipakai untuk permukaan mengambang (modal, drawer, tooltip) dan umpan balik hover pada elemen klik.

## Mode Jenjang Peserta
- **SD (`body.sd`)**: Font dasar 16px, tombol 48px, radius 20px, hero hangat amber-oranye (`#c2410c` ke `#d97706`).
- **SMP/SMA (`body.mode-standar`)**: Hero deep cobalt-teal (`#1e3a8a` ke `#0f766e`) dengan lencana pencapaian.
- **Mahasiswa/Umum (`body.mode-dewasa`)**: Tata letak padat dan ringkas (`13.5px`).
