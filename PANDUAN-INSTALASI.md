# Panduan Instalasi LMS UMUM

Aplikasi terdiri dari dua bagian yang dipasang terpisah:

| Bagian | Tempatnya | Isinya |
|---|---|---|
| **Backend** | Google Apps Script (akun Google Anda) | 10 berkas: `appsscript.json`, `Config.gs`, `Core.gs`, `Db.gs`, `Auth.gs`, `Lms.gs`, `Dashboard.gs`, `Notif.gs`, `Kontak.gs`, `Sistem.gs` |
| **Frontend** | GitHub Pages | Folder ini: `index.html`, `css/`, `js/` |

Waktu pengerjaan ±40–60 menit. Yang dibutuhkan: akun Google, akun GitHub, laptop (Windows/Mac), dan koneksi internet.

---

## A. Backend (Google Apps Script)

### A1. Buat proyek Apps Script
1. Buka <https://script.google.com> → **Proyek baru** (New project).
2. Beri nama proyek: `LMS UMUM`.

### A2. Tampilkan `appsscript.json`
**Setelan Proyek** (ikon roda gigi) → centang **Tampilkan file manifes "appsscript.json" di editor**.

### A3. Tempel 10 berkas backend (urutan penting)
Berkas diberikan satu per satu di chat. Tempel **sesuai urutan ini**:

1. `appsscript.json` — sudah ada, cukup ganti isinya.
2. `Config.gs` — **jangan buat berkas baru**: ganti nama `Kode.gs` bawaan menjadi `Config` lalu ganti isinya. (Berkas ini harus berada paling atas.)
3. `Core.gs`  4. `Db.gs`  5. `Auth.gs`  6. `Lms.gs`  7. `Dashboard.gs`  8. `Notif.gs`  9. `Kontak.gs`  10. `Sistem.gs`

Untuk tiap berkas baru: klik **+** di samping **Berkas** → **Skrip** → ketik nama (tanpa `.gs`) → hapus isi bawaan → tempel isi → **Ctrl+S**.

### A4. Jalankan setup sekali
1. Di bar atas pilih fungsi **`setupAppEnvironment`** → **Jalankan**.
2. Pertama kali akan diminta izin: **Tinjau izin** → pilih akun → **Lanjutan** → **Buka LMS UMUM (tidak aman)** → **Izinkan**. (Muncul karena skrip buatan sendiri, bukan karena berbahaya.)
3. Buka **Log eksekusi**. Anda akan melihat `✅ Setup selesai.` beserta tautan spreadsheet database dan folder Drive.

### A5. Catat kata sandi darurat
Log setup mencetak **Nama pengguna: darurat** dan **Kata sandi** acak — **hanya tampil sekali**. Catat di tempat aman.
Bila terlanjur hilang: jalankan fungsi `resetAksesDarurat`.

### A6. Terbitkan sebagai Aplikasi Web
**Terapkan** (Deploy) → **Deployment baru** → ikon roda gigi → **Aplikasi web**:
- **Jalankan sebagai**: *Saya* (Me)
- **Yang memiliki akses**: *Siapa saja* (Anyone)

Klik **Terapkan**, lalu **salin URL Aplikasi Web** (berakhiran `/exec`).

### A7. Tes koneksi
Buka URL `/exec` di tab baru. Harus tampil tulisan yang diawali `{"success":true`.

---

## B. Frontend (GitHub Pages)

> **Folder kerja Anda** adalah folder hasil ekstrak ZIP yang **langsung berisi `index.html`**. Folder inilah yang di-`git init`. Tidak ada folder lain di dalamnya.

### B1. Ekstrak ZIP
Klik kanan `lms-umum-v1.2.0.zip` → **Extract All**. Pastikan Anda melihat `index.html`, `css`, dan `js` langsung di dalam folder hasil ekstrak.

### B2. Isi alamat server
Buka `js/config.js` dengan **Notepad**. Hapus semua isi, tempel (ganti dengan URL `/exec` dari A6), simpan:

```js
window.LMS_CONFIG = { API_URL: 'https://script.google.com/macros/s/XXXXXXXX/exec' };
```

### B3. Siapkan Git (sekali seumur hidup komputer)
Pasang Git (<https://git-scm.com/download/win>, klik Next sampai selesai; Mac: ketik `git --version` di Terminal). Lalu di PowerShell/Terminal:

```
git config --global user.name "Nama Anda"
git config --global user.email "email@akun-github.com"
```

### B4. Buat repository di GitHub
<https://github.com/new> → nama `lms-umum` → **Public** → **jangan** centang *Add a README file* → **Create repository**.

### B5. Kirim folder ke GitHub
Buka folder kerja di File Explorer → klik kolom alamat → ketik `powershell` → Enter. Jalankan satu per satu:

```
git init
git add .
git commit -m "LMS UMUM v1.2.0"
git branch -M main
git remote add origin https://github.com/USERNAME/lms-umum.git
git push -u origin main
```

Bila diminta login: pilih **Sign in with your browser**. Bila diminta *Password*, GitHub tidak menerima kata sandi biasa — buat **Personal Access Token** (<https://github.com/settings/tokens/new?scopes=repo>) dan tempel sebagai password.

Berhasil bila di halaman repository terlihat langsung `index.html`, `css`, `js` (**bukan** folder di dalam folder) dan tidak ada berkas `.gs`.

### B6. Aktifkan GitHub Pages
Repository → **Settings** → **Pages** → **Source: Deploy from a branch** → **Branch: main**, folder **/ (root)** → **Save**. Tunggu 1–2 menit; alamat situs muncul di bagian atas: `https://USERNAME.github.io/lms-umum/`.

---

## C. Masuk pertama dan setelan awal

1. Buka alamat situs. Di kartu masuk klik **Akses darurat** (kanan bawah), isi `darurat` dan kata sandi dari A5.
2. Menu **Pengguna → Tambah Pengguna**: buat akun **Admin** untuk Anda. Catat kode akses (tampil sekali). Keluar, lalu masuk dengan akun admin itu. (Akses darurat hanya untuk pemulihan.)
3. **Pengguna**: tambahkan pengajar dan peserta satu per satu, atau **Impor CSV** (templat tersedia di jendela impor). Daftar kode akses dapat diunduh sekali setelah impor.
4. **Jalur Belajar** → buat jalur. **Kelas** → buat kelas, pilih pengajar, tambahkan peserta.
5. Di detail kelas: tambah pertemuan, seret untuk mengurutkan, atur **prasyarat**, lalu tambah materi dan tugas. Ubah status pertemuan menjadi **Terbit** agar terlihat peserta.
6. (Opsional) Untuk mencoba dulu, jalankan `isiDataContoh` di Apps Script (akun contoh berakhiran `@contoh.id`; kodenya di Log). Hapus dengan `hapusDataContoh`.
7. (Disarankan) Jalankan `aktifkanKeepWarm` sekali agar server tetap hangat dan respons cepat.

---

### C2. Mengaktifkan notifikasi WhatsApp + Email (opsional, bisa kapan saja)

Menu **Notifikasi** (admin) memuat lima tab: *Alur & Template*, *Blast WhatsApp*, *Log & Antrean*, *Kontak (CRM)*, dan *Konfigurasi*. Semua alur **mati** secara bawaan; tidak ada pesan terkirim sebelum Anda menyalakannya.

1. **Siapkan Fonnte** (WhatsApp): daftar di <https://fonnte.com>, tambahkan perangkat (pindai kode QR dengan WhatsApp yang akan dipakai mengirim), lalu salin **token** akun. Paket berbayar; gunakan nomor khusus aplikasi, bukan nomor pribadi.
2. **Beri izin baru** (hanya sekali): v1.2.0 menambah izin *kirim email* dan *akses layanan eksternal*. Di Apps Script jalankan fungsi `setupAppEnvironment` (aman diulang) dan setujui izin yang diminta, lalu **Terapkan → Kelola deployment → Versi baru → Terapkan**.
3. Di aplikasi: **Notifikasi → Konfigurasi**. Tempel token Fonnte, nyalakan saklar **WhatsApp** (dan/atau **Email**), isi **alamat situs** (tombol "Pakai alamat ini"), pilih **jam pengingat harian**, lalu **Simpan konfigurasi**. Pengirim otomatis (trigger tiap 1 menit) terpasang sendiri; bila gagal, jalankan `aktifkanNotifikasi` di Apps Script.
4. Klik **Cek perangkat**, lalu kirim **pesan uji** WhatsApp dan email ke nomor/email Anda.
5. Tab **Alur & Template**: nyalakan alur yang Anda perlukan, sesuaikan penerima dan parameter, ubah template bila perlu (variabel seperti `{nama}`, `{kelas}`, `{tenggat}` tersedia), dan pakai **Pratinjau penerima** sebelum **Jalankan sekarang**.
6. Tab **Kontak (CRM)**: isi nomor WhatsApp pengguna (di menu Pengguna), jalankan **Cek WA**, dan tandai kontak yang ingin berhenti menerima pengingat (**opt-out**). Pengguna juga bisa mengaturnya sendiri di menu Profil.

**Catatan penting**
- **Kode akses tidak pernah dikirim** lewat WhatsApp/Email. Pesan sambutan hanya memberi tahu akun sudah dibuat.
- Pengiriman memakai **antrean per batch**; blast ke ratusan nomor aman dari batas waktu server. Gunakan jeda acak (mis. `3-8` detik) dan batch kecil untuk mengurangi risiko nomor diblokir WhatsApp.
- **Kuota email**: akun Gmail biasa ±100 penerima/hari (Workspace lebih besar). Saat habis, antrean menunggu hari berikutnya.
- Trigger tiap menit memakai sekitar 20–30 menit dari jatah 90 menit/hari trigger akun Google biasa. Alur harian berjalan sekali per hari.
- Kirim pesan hanya kepada orang yang memang berhak menerimanya, dan hormati permintaan berhenti.

---

## D. Memperbarui aplikasi

- **Backend berubah**: tempel berkas yang berubah → **Terapkan → Kelola deployment** → ikon pensil → **Versi: Versi baru** → **Terapkan**. URL `/exec` tetap sama.
- **Frontend berubah**: di PowerShell pada folder kerja: `git add .` → `git commit -m "pesan"` → `git push`. GitHub Pages memperbarui dalam ±1 menit. Bila tampilan lama masih muncul: **Ctrl+Shift+R**.

---

## D2. Memperbarui dari v1.0.0 ke v1.1.0

1. **Backend**: ganti isi 7 berkas berikut dengan versi baru — `Config.gs`, `Core.gs`, `Db.gs`, `Auth.gs`, `Lms.gs`, `Dashboard.gs`, `Sistem.gs` (`appsscript.json` tidak berubah).
2. Jalankan **`setupAppEnvironment`** sekali lagi. Aman diulang: tidak menimpa data, sandi darurat, atau kunci sesi; hanya menambah kolom `isi` pada sheet `Materi` (untuk materi berbentuk teks).
3. **Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan.** URL `/exec` tetap.
4. **Frontend**: ekstrak `lms-umum-v1.2.0.zip`, salin **isinya** menimpa folder kerja lama (biarkan `js/config.js` lama Anda, jangan ditimpa), lalu `git add .` → `git commit -m "update v1.1.0"` → `git push`.
5. Buka situs dan tekan **Ctrl+Shift+R**. Semua pengguna akan diminta masuk ulang satu kali karena sesi diperbarui.

---

## D3. Memperbarui dari v1.1.0 ke v1.2.0

1. **Backend**: ganti isi `appsscript.json`, `Config.gs`, `Core.gs`, `Db.gs`, `Auth.gs`, `Lms.gs`, `Dashboard.gs`, `Sistem.gs`, lalu **tambah dua berkas baru** `Notif.gs` dan `Kontak.gs` (letakkan sebelum `Sistem.gs`; `Config.gs` tetap paling atas).
2. Jalankan **`setupAppEnvironment`** dan setujui izin baru (email + layanan eksternal). Aman diulang: menambah sheet notifikasi, kolom pada `Pengguna`, serta template dan alur bawaan tanpa menyentuh data.
3. **Terapkan → Kelola deployment → Versi baru → Terapkan.**
4. **Frontend**: salin isi `lms-umum-v1.2.0.zip` menimpa folder kerja lama (jangan timpa `js/config.js` Anda), lalu `git add .` → `git commit` → `git push`, dan tekan Ctrl+Shift+R.

---

## E. Keamanan (ringkas)

- Rahasia (kunci sesi, sandi darurat) hanya ada di **Script Properties**; tidak ada di kode, spreadsheet, atau frontend.
- Kode akses disimpan sebagai hash + salt di sheet tersembunyi `Kredensial`. Jangan dibagikan/diekspor.
- Tiap salah masuk menambah jeda (progresif) tanpa mengunci pemilik akun yang sah; kode yang benar tetap bisa masuk. Sesi 12 jam. Ganti kode akses langsung mengeluarkan perangkat lain. Admin bisa membuat kode baru dan menonaktifkan akun (semua perangkat langsung keluar).
- Peserta hanya bisa membaca data miliknya; pengajar hanya kelasnya; semua dicek **di server**.
- Token Fonnte hanya di **Script Properties** (ditampilkan sebagai topeng, tidak pernah dikirim ke browser maupun dicatat di sheet/log). Pengiriman jaringan dilakukan di luar kunci tulis sehingga tidak memperlambat pengguna lain.
- Berkas tugas tidak dibuka publik di Drive; diunduh lewat API setelah dicek hak aksesnya.
- Spreadsheet database sebaiknya **tidak dibagikan** ke siapa pun selain admin.

---

## F. Troubleshooting

| Gejala | Penyebab / solusi |
|---|---|
| Situs 404 | Folder yang di-push salah. Di GitHub harus terlihat `index.html` langsung di root. Lihat B5. |
| "URL API belum diatur" | `js/config.js` masih berisi contoh. Ulangi B2 lalu `git add . / commit / push`. |
| "Tidak dapat terhubung ke server" | URL tidak berakhiran `/exec`, atau akses belum *Siapa saja*. Ulangi A6–A7. |
| Error `… is not defined` saat Jalankan | Ada berkas belum ditempel/disimpan. Periksa 10 berkas A3; `Config.gs` harus yang pertama. |
| "Aplikasi belum disetup" | Jalankan `setupAppEnvironment` (A4). |
| Perubahan backend tidak terasa | Buat **Versi baru** di Kelola deployment (bagian D). |
| `git push` ditolak "Password authentication…" | Gunakan Personal Access Token (B5). |
| Peserta tidak bisa membuka pertemuan | Pertemuan berstatus Draf, belum tanggal buka, atau prasyaratnya belum selesai. |
| Unggah tugas gagal | Format tidak diizinkan atau > batas (maks 10 MB). Untuk file besar gunakan tautan Drive. |
| WhatsApp tidak terkirim | Cek tab *Log & Antrean* (kolom Respon). Penyebab umum: perangkat Fonnte tidak tersambung, paket habis, atau nomor tujuan tidak terdaftar WhatsApp. Gunakan **Cek perangkat** dan **Kirim ulang**. |
| Antrean tidak berjalan sendiri | Pastikan *Pengirim otomatis* berstatus Terpasang (tab Konfigurasi). Bila belum, jalankan `aktifkanNotifikasi` di Apps Script, atau klik **Proses antrean** di tab Log. |
| Email tidak terkirim | Kuota harian habis, atau izin email belum disetujui (jalankan ulang `setupAppEnvironment`). |
| Pesan muncul dua kali | Tidak seharusnya terjadi: setiap pesan memakai kunci anti-ganda. Laporkan bila terjadi. |
| Lupa kode akses pengguna | Admin: Pengguna → ikon kunci → buat kode baru. (Pemulihan mandiri lewat email menyusul di tahap 3.) |
| Lupa sandi darurat | Jalankan `resetAksesDarurat`. |

---

## G. Glosarium

- **Apps Script**: layanan Google untuk menjalankan kode di server Google.
- **Web App / `/exec`**: alamat publik backend yang dipanggil frontend.
- **Script Properties**: brankas pengaturan rahasia milik proyek Apps Script.
- **Deploy**: menerbitkan versi kode agar bisa diakses lewat URL.
- **Repository**: folder proyek di GitHub. **Commit/Push**: menyimpan lalu mengirim perubahan.
- **GitHub Pages**: layanan GitHub yang menayangkan situs statis dari repository.

## H. Belum termasuk

Pemulihan kode akses lewat OTP email, kode gabung kelas, penambahan peserta massal ke kelas, kuis otomatis, dan diskusi kelas (Tahap Revisi 3 pada daftar audit selain notifikasi).
