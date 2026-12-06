# LMS UMUM v1.2.0 — Frontend (GitHub Pages)

Portal pembelajaran lintas jenjang (SD sampai Umum): jalur belajar dengan prasyarat, pertemuan kustom,
materi dan tugas multi-format, penilaian, dashboard, dan laporan. Backend memakai Google Apps Script (REST API) + Google Sheets + Drive.

## Isi folder ini (folder inilah yang di-`git init`)

```
index.html          ← halaman utama (HARUS di root repository)
.nojekyll           ← memberi tahu GitHub Pages agar tidak memproses Jekyll
css/style.css
js/config.js        ← SATU-SATUNYA berkas yang Anda ubah: tempel URL Web App Apps Script
js/cfg.js, icons.js, api.js, ui.js, store.js, pages-*.js, app.js
README.md
PANDUAN-INSTALASI.md
```

Berkas backend (`.gs`) **tidak** ada di sini dan tidak boleh di-upload ke GitHub.
Langkah pemasangan lengkap: lihat `PANDUAN-INSTALASI.md`.

## Cara kerja singkat

- Saat masuk, server mengirim seluruh data sesuai peran sekali jalan, lalu disimpan di browser.
  Pindah menu dan membuka data dilayani dari memori sehingga tanpa menunggu server.
- Perubahan (urutan pertemuan, status, nilai, dll.) tampil langsung (optimistik) dan disimpan di latar belakang;
  bila gagal, tampilan otomatis dikembalikan dan pesan galat ditampilkan.
- Sinkronisasi senyap tiap 45 detik saat tab terbuka, jadi perubahan dari pengguna lain muncul sendiri.
- Tidak ada rahasia di frontend. Sesi memakai token bertanda tangan HMAC dari server (berlaku 12 jam).

## Peran

| Peran | Bisa |
|---|---|
| Admin | Semua: pengguna, kelas, jalur, laporan, pengaturan |
| Pengajar | Kelas sendiri: pertemuan, prasyarat, materi, tugas, penilaian, laporan kelas |
| Peserta | Belajar sesuai jalur, kumpulkan tugas, lihat nilai |
| Orang tua | Hanya melihat progres, tenggat, dan nilai anak |

## Notifikasi WhatsApp + Email CRM (v1.2.0)

Menu **Notifikasi** (admin): alur otomatis (akun baru, pertemuan dibuka, pengingat tenggat, nilai masuk, peserta pasif, kelas tuntas), template ber-variabel, blast WhatsApp per batch, log dengan kirim ulang, kontak CRM dengan deteksi nomor WA dan opt-out, serta tombol **Ingatkan** untuk peserta pasif. Lihat bagian C2 di `PANDUAN-INSTALASI.md`.

## Belum termasuk

Pemulihan kode akses lewat OTP email, kode gabung kelas, kuis otomatis, dan diskusi kelas.
