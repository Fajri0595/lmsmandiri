# Catatan Revisi v1.1.0 (berdasarkan audit)

Revisi mengikuti dokumen audit **Tahap Revisi 1 dan 2**. Hal di luar daftar audit tidak diubah.
Pengujian: 83 + 56 uji backend dan 46 + 69 uji tampilan (Chrome) lulus pada simulator Apps Script.

## Bug, akurasi, dan keamanan (Bagian 2)

| Kode | Perubahan |
|---|---|
| B-01 | Persentase kelas, jumlah anggota, antrean nilai, dan "menunggu nilai" hanya menghitung peserta yang masih terdaftar **dan** aktif. |
| B-02 | `terakhir_aktif` kini juga tercatat saat sesi dibuka ulang (boot), dibatasi 1x/6 jam per pengguna; cache pengguna disegarkan. |
| B-03 | Kirim ulang tugas yang sudah **dinilai** ditolak server (status revisi tetap boleh). Peta jalur dan daftar pertemuan menampilkan lencana **Perlu revisi**. |
| B-04 | Riwayat versi di panel penilaian punya tombol Unduh/Buka dan umpan balik per versi. Data dipotong 1.500 baris dimuat lengkap per kelas saat kelas dipilih. |
| B-05 | Laporan memakai `kelas_id/jenjang_id/pertemuan_id`. Filter baru: jenjang, pertemuan, rentang tanggal, serta kelas + minimal hari pasif. |
| B-06 | (1) Nama file tugas baku `[Kelas]_P[n]_[Peserta]_v[n].ext` saat simpan dan unduh. (2) WA wajib 10–15 digit, ada `hp62_()` untuk gateway. (3) Ganti kode mencabut sesi lain dan menerbitkan token baru untuk perangkat ini. (4) Login tidak lagi mengunci pemilik akun: jeda progresif, kode benar selalu bisa masuk. |
| B-07 | Cache server dikompres gzip (kapasitas efektif beberapa kali lipat). Bila `localStorage` penuh, penyimpanan lokal dilewati tanpa merusak aplikasi. |

## Fitur (Bagian 1)

| Kode | Perubahan |
|---|---|
| F-02 | Materi bisa **diubah** (ganti judul/tautan/file; file lama otomatis dibuang). Tipe baru **Teks/Bacaan**. Pratinjau: YouTube (embed nocookie), gambar, PDF, dan bacaan langsung di aplikasi. |
| F-03 | Pengaturan → **Manajemen Jenjang**: tambah/ubah/hapus (hapus ditolak bila masih dipakai), mode tampilan dan gaya bahasa. |
| F-04 | Orang tua: menu Kelas Anak dan Tugas & Nilai, buka peta jalur dan Ruang Pertemuan anak (hanya lihat), boleh mengunduh materi dan berkas anaknya. Satu anak boleh punya **beberapa** orang tua. |
| F-05 | Salin kelas ikut menyalin materi file dan teks. Duplikat pertemuan, hapus kelas (tanpa pengumpulan), arsipkan kelas, dan konfirmasi saat mengubah status. |
| F-06 | Profil: ubah nama dan nomor WhatsApp sendiri. |

## UI/UX (Bagian 3)

| Kode | Perubahan |
|---|---|
| U-01 | Baris baru dipertahankan (`.pre`) pada deskripsi, instruksi tugas, catatan peserta, dan umpan balik. |
| U-02 | Tombol mata tampilkan/sembunyikan pada kode akses (masuk, akses darurat, ganti kode). |
| U-03 | Tab valid (tanpa tombol di dalam tautan), chip berupa tombol, Enter/Spasi pada elemen klik, cincin fokus, fokus terkunci dan dikembalikan pada modal, label terhubung ke input, tautan "Lewati ke konten". |
| U-04 | Target sentuh 44 px di layar kecil, tombol urut pertemuan diperbesar, tooltip tersembunyi saat gulir/sentuh/pindah halaman. |
| U-05 | Tiga mode: SD (ramah anak), SMP/SMA (akrab "kamu", lencana pencapaian, aksen ungu), Mahasiswa/Umum (ringkas, "Anda", tenggat berjam). |
| U-06 | Penilaian: jumlah di tiap tab, **Simpan & berikutnya**, peringatan draf belum tersimpan, panel pemeriksaan berupa drawer di HP. |
| U-07 | Donut mencakup Draf/Arsip, grid dashboard tanpa ruang kosong, filter periode grafik (Tahun ini / 6 bulan / 30 hari; 3/6/12 bulan), Top 10, urut kolom tabel (Kelas, Pengguna, Laporan), ID SVG unik, label zona waktu (WIB), banner offline, pencarian Tugas dan Materi, pintasan Ctrl+K, hasil Pengguna mengisi filter. |

## Belum dikerjakan (Tahap Revisi 3 pada audit)

F-01 Notifikasi WhatsApp + Email CRM, F-06 lupa kode akses via OTP email, F-07 kode gabung kelas dan penambahan peserta massal, F-08 kuis otomatis dan diskusi kelas.
