# Catatan v1.2.0 — Notifikasi WhatsApp (Fonnte) + Email CRM

Modul ini mengikuti skill *gas-notifikasi-wa-crm* dan disesuaikan dengan LMS. Dibangun atas permintaan F-01 pada audit.

## Yang ditambahkan
- **Alur otomatis (6):** Akun baru dibuat · Pertemuan baru dibuka · Pengingat tenggat tugas (hari sebelum tenggat bisa diatur, mis. 3,1) · Nilai/umpan balik masuk · Peserta pasif (re-engagement, dengan jeda antarpesan) · Kelas tuntas (follow-up). Tiap alur punya saklar aktif, pilihan kanal WhatsApp/Email, penerima (peserta/orang tua/keduanya), dan opsi hormati opt-out. Alur terjadwal punya **Pratinjau penerima** dan **Jalankan sekarang**.
- **Template ber-variabel:** `{nama} {peserta} {untuk} {kelas} {pertemuan} {tugas} {tenggat} {nilai} {status} {catatan} {hari} {link} {app} {institusi}` dengan pratinjau langsung (gelembung WhatsApp). Template bisa diubah, dikembalikan ke bawaan, dan dibuat khusus per jenjang.
- **Blast WhatsApp:** pilih sasaran (peran/jenjang/kelas/status WA), cek nomor terdaftar WhatsApp, batch 10/20/50, jeda acak, progres, kirim batch berikutnya, hentikan.
- **Log & Antrean:** pencarian, filter, lihat isi pesan, kirim ulang yang gagal, proses antrean manual.
- **Kontak (CRM):** KPI, filter, status WA (terdaftar/tidak/belum dicek), tanda nomor ganda/bermasalah, opt-out massal, riwayat pesan per kontak, ekspor CSV, dan "Blast ke terpilih".
- **Ingatkan:** tombol pada daftar Peserta Pasif (dashboard dan laporan) untuk admin dan pengajar (pengajar hanya peserta kelasnya).
- **Profil:** saklar "Terima pengingat & info belajar" (opt-out mandiri). **Orang tua:** kartu Riwayat Notifikasi. **Dashboard admin:** kartu Notifikasi (7 hari) dan Performa Notifikasi.

## Keputusan rancangan (dan alasannya)
1. **Kode akses tidak pernah dikirim** lewat pesan (tidak disimpan di antrean/log). Pesan sambutan hanya memberi tahu akun sudah dibuat.
2. **Dua lapis saklar:** saklar utama WhatsApp/Email (Konfigurasi) dan saklar tiap alur. Semua mati bawaan.
3. **Antrean:** aksi pengguna hanya menulis baris ke `AntreanNotif`; trigger tiap menit mengirim per batch. Jaringan dilakukan **di luar kunci tulis** sehingga pengguna lain tidak terhambat. Baris final dipindah ke `LogNotifikasi` agar antrean tetap kecil.
4. **Anti-ganda:** tiap pesan terjadwal punya kunci (`event|ref|tujuan`) yang dicek terhadap antrean dan log.
5. **Token Fonnte** hanya di Script Properties; ditampilkan sebagai topeng; dicatat sebagai "(diubah)" di audit.
6. **CRM Kontak memakai sheet `Pengguna`** sebagai satu-satunya sumber (kolom baru `opt_out`, `status_wa`, `cek_wa`), bukan salinan terpisah, agar data tidak ganda.
7. **Opt-out:** alur *Peserta pasif* dan *Kelas tuntas* menghormati opt-out; pesan penting seperti nilai/tenggat tetap dikirim.

## Sheet baru
`TemplatePesan`, `AlurCRM`, `AntreanNotif`, `LogNotifikasi`, `BlastWA`. Kolom baru pada `Pengguna`: `opt_out`, `status_wa`, `cek_wa`.

## Izin baru
`script.send_mail` (email) dan `script.external_request` (Fonnte). Setujui sekali dengan menjalankan `setupAppEnvironment`.

## Pengujian
135 uji backend notifikasi dan 62 uji tampilan (selain 139 + 115 uji sebelumnya) lulus pada simulator Apps Script dan Chrome: antrean per batch, fallback bila batch ditolak, percobaan ulang dan kirim ulang, kuota email, anti-ganda, cooldown, opt-out, blast bertahap dan hentikan, token tidak bocor, kode akses tidak terkirim, serta hak akses per peran. **Belum diuji dengan akun Fonnte dan Gmail yang asli.**
