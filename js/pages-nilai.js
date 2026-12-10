/** pages-nilai.js — Tugas & Penilaian (staf) dan Laporan (grafik, tabel, filter, urut kolom, ekspor Excel/PDF). */

/* =================== TUGAS & PENILAIAN =================== */
var MOBILE_MAX = 900;
Pages.nilaiPending = function (r) { return r.status === 'terkumpul' || r.status === 'terlambat'; };
Pages.penilaian = function (parts) {
  var head = P.head('Tugas & Penilaian', 'Periksa pengumpulan peserta, beri nilai, dan umpan balik.');
  if (!S.nilai) { Sync.muatBerat('nilai'); return head + '<div class="nilai-grid">' + '<div class="card">' + Ui.skel(5, 56) + '</div><div class="card">' + Ui.skel(4, 52) + '</div></div>'; }
  if (S.nilaiVer !== S.boot.versi && V.nlReq !== S.boot.versi) { V.nlReq = S.boot.versi; Sync.muatBerat('nilai'); }
  V.nl = V.nl || { st: 'perlu', kelas: '', q: '', sel: null, penuh: {}, ver: null, lim: 60, fromHash: '' };
  if (V.nl.ver !== S.nilaiVer) { V.nl.ver = S.nilaiVer; V.nl.penuh = {}; }
  if (parts[1] && V.nl.fromHash !== parts[1]) { V.nl.fromHash = parts[1]; V.nl.sel = parts[1]; V.nl.st = 'semua'; }
  if (!parts[1] && V.nl.fromHash) V.nl.fromHash = '';
  var b = S.boot, dasar = S.nilai.filter(function (r) { return r.terbaru && (!V.nl.kelas || r.kelas_id === V.nl.kelas); });
  var cnt = { perlu: dasar.filter(Pages.nilaiPending).length, dinilai: dasar.filter(function (r) { return r.status === 'dinilai'; }).length, revisi: dasar.filter(function (r) { return r.status === 'revisi'; }).length, semua: dasar.length };
  var tabs = [['perlu', 'Perlu dinilai'], ['dinilai', 'Sudah dinilai'], ['revisi', 'Revisi'], ['semua', 'Semua']];
  var list = Pages.nilaiFiltered();
  if (!V.nl.sel || !list.some(function (r) { return r.id === V.nl.sel; })) V.nl.sel = list[0] ? list[0].id : null;
  var terpotong = S.nilai.length >= 1500 && !V.nl.kelas ? '<div class="callout info mb">' + ico('info', 18) + '<div class="sm">Menampilkan 1.500 pengumpulan terbaru. Pilih kelas untuk memuat seluruh data kelas itu.</div></div>' : '';
  var bar = '<div class="nilai-bar mb">' +
    '<div class="tabs" role="tablist" aria-label="Status penilaian">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (V.nl.st === t[0]) + '" class="' + (V.nl.st === t[0] ? 'on' : '') + '" data-act="nilTab" data-t="' + t[0] + '">' + t[1] + '<span class="cnt">' + cnt[t[0]] + '</span></button>'; }).join('') + '</div>' +
    '<div class="nilai-filters"><div class="iw grow"><span aria-hidden="true">' + ico('search', 16) + '</span><input class="inp sm" style="width:100%;padding-left:38px" placeholder="Cari peserta atau tugas" aria-label="Cari peserta atau tugas" value="' + esc(V.nl.q) + '" data-in="nilQ"></div><select class="sel sm" aria-label="Filter kelas" data-ch="nilKelas">' + Ui.opt(b.kelas, 'id', 'nama', V.nl.kelas, 'Semua kelas') + '</select></div>' +
  '</div>';
  var kiri = '<section class="card flush nilai-list-card"><div class="nilai-head"><span class="b sm">Daftar Pengumpulan</span><span class="pill" id="nil-cnt">' + list.length + ' item</span></div><div id="nil-list" class="nilai-list">' + Pages.nilaiList(list) + '</div></section>';
  return head + bar + terpotong + '<div class="nilai-grid">' + kiri + '<div id="nilai-detail" class="nilai-detail-wrap">' + (innerWidth < MOBILE_MAX ? '' : Pages.nilaiDetail()) + '</div></div>';
};
Pages.nilaiFiltered = function () {
  var f = V.nl, q = f.q.toLowerCase();
  return (S.nilai || []).filter(function (r) { return r.terbaru; }).filter(function (r) {
    if (f.st === 'perlu' && !Pages.nilaiPending(r)) return false;
    if (f.st === 'dinilai' && r.status !== 'dinilai') return false; if (f.st === 'revisi' && r.status !== 'revisi') return false;
    if (f.kelas && r.kelas_id !== f.kelas) return false;
    return !q || (r.peserta_nama + ' ' + r.tugas_judul).toLowerCase().indexOf(q) > -1;
  });
};
Pages.nilaiList = function (list) {
  if (!list.length) return Ui.empty('circleCheck', V.nl.st === 'perlu' ? 'Tidak ada tugas yang menunggu penilaian.' : 'Tidak ada data.');
  var lim = (V.nl && V.nl.lim) || 60;
  return list.slice(0, lim).map(function (r) {
    return '<button type="button" class="lrow click ' + (r.id === V.nl.sel ? 'sel' : '') + '" data-act="nilSel" data-id="' + esc(r.id) + '" aria-pressed="' + (r.id === V.nl.sel) + '">' + Ui.avatar(r.peserta_nama) + '<div class="grow"><div class="t trunc">' + esc(r.peserta_nama) + '</div><div class="s trunc">' + esc(r.tugas_judul) + ' · ' + esc(r.kelas_nama) + '</div></div><div class="tr"><div class="sm mute">' + esc(Wkt.rel(r.waktu)) + '</div>' + (r.status === 'dinilai' ? '<b>' + Math.round(r.nilai) + '</b>' : Ui.badge(r.status)) + '</div></button>';
  }).join('') + (list.length > lim ? '<div class="tc sm mute" style="padding:10px"><button type="button" class="btn soft sm" data-act="nilLebih">Tampilkan lebih banyak (' + lim + ' / ' + list.length + ')</button></div>' : '');
};
Acts.nilLebih = function () { V.nl.lim = ((V.nl && V.nl.lim) || 60) + 60; var l = Pages.nilaiFiltered(); var el = document.getElementById('nil-list'); if (el) el.innerHTML = Pages.nilaiList(l); };
/** Ada perubahan nilai/umpan balik yang belum disimpan pada form yang sedang terbuka? */
Pages.nilaiDirty = function () {
  var n = document.getElementById('nl-nilai'), fb = document.getElementById('nl-fb'); if (!n || !fb) return false;
  var r = (S.nilai || []).find(function (x) { return x.id === V.nl.sel; }); if (!r) return false;
  return n.value !== (r.status === 'dinilai' ? String(Math.round(r.nilai)) : '') || fb.value !== (r.umpan_balik || '');
};
function bersihkanHashNilai() {
  if (location.hash.indexOf('#/penilaian/') === 0 && history.replaceState) {
    history.replaceState(null, '', '#/penilaian');
  }
}
Acts.nilTab = async function (el) { if (Pages.nilaiDirty() && !await Ui.konfirmasi('Penilaian yang sedang Anda ketik belum disimpan. Pindah tab dan buang perubahan?', 'Pindah', true, 'Perubahan belum disimpan')) return; V.nl.st = el.dataset.t; V.nl.lim = 60; bersihkanHashNilai(); Ui.render(); };
Acts.nilQ = Ui.debounce(function (el) { V.nl.q = el.value; V.nl.lim = 60; var l = Pages.nilaiFiltered(); document.getElementById('nil-list').innerHTML = Pages.nilaiList(l); var c = document.getElementById('nil-cnt'); if (c) c.textContent = l.length + ' item'; }, 120);
Acts.nilKelas = async function (el) {
  if (Pages.nilaiDirty() && !await Ui.konfirmasi('Penilaian yang sedang Anda ketik belum disimpan. Ganti kelas dan buang perubahan?', 'Ganti kelas', true, 'Perubahan belum disimpan')) { el.value = V.nl.kelas; return; }
  V.nl.kelas = el.value; V.nl.lim = 60; bersihkanHashNilai(); Ui.render();
  if (el.value && S.nilai && S.nilai.length >= 1500 && !V.nl.penuh[el.value]) {   // data dipotong 1.500 baris → muat lengkap per kelas
    var r = await Api.call('nilai.daftar', { kelas_id: el.value });
    if (r.success) { V.nl.penuh[el.value] = 1; S.nilai = S.nilai.filter(function (x) { return x.kelas_id !== el.value; }).concat(r.data).sort(function (a, c) { return a.waktu < c.waktu ? 1 : -1; }); Ui.safeRender(); }
  }
};
Acts.nilSel = async function (el) {
  var id = el.dataset.id; if (id === V.nl.sel && innerWidth >= MOBILE_MAX) return;
  if (Pages.nilaiDirty() && !await Ui.konfirmasi('Penilaian untuk peserta ini belum disimpan. Pindah ke peserta lain dan buang perubahan?', 'Pindah', true, 'Perubahan belum disimpan')) return;
  V.nl.sel = id; bersihkanHashNilai();
  if (innerWidth < MOBILE_MAX) Pages.nilaiModal(); else Ui.render();
};
/** Layar kecil: panel pemeriksaan dibuka sebagai drawer agar posisi gulir daftar antrean tidak berubah. */
Pages.nilaiModal = function () { Ui.modal({ title: 'Periksa Tugas', drawer: true, body: Pages.nilaiDetail(true), noFocus: true }); };
Pages.nilaiDetail = function (dalamModal) {
  var r = (S.nilai || []).find(function (x) { return x.id === V.nl.sel; });
  var bungkus = function (isi, kosong) { return dalamModal ? '<div>' + isi + '</div>' : '<section class="card nilai-detail-card' + (kosong ? ' empty-box' : '') + '">' + isi + '</section>'; };
  if (!r) return bungkus(Ui.empty('clipboard', 'Pilih pengumpulan di sebelah kiri untuk memeriksa dan memberi nilai.'), true);
  var riwayat = S.nilai.filter(function (x) { return x.tugas_id === r.tugas_id && x.peserta_id === r.peserta_id; }).sort(function (a, c) { return a.versi - c.versi; });
  var rUrl = Ui.safeUrl(r.tautan);
  var berkas = r.ada_file ? '<div class="filechip"><span class="fico">' + ico('file', 20) + '</span><div class="grow"><div class="b trunc">' + esc(r.nama_file) + '</div><div class="sm mute">' + Ui.ukuran(r.ukuran) + ' · versi ' + r.versi + '</div></div><div class="row gap8"><button type="button" class="btn soft sm" data-act="kumpulLihat" data-id="' + esc(r.id) + '" data-nama="' + esc(r.nama_file || 'Berkas Tugas') + '">' + ico('eye', 14) + ' Pratinjau</button><button type="button" class="btn sec sm" data-act="ambilFile" data-tipe="kumpul" data-id="' + esc(r.id) + '">' + ico('download', 14) + ' Unduh</button></div></div>' : (rUrl ? '<div class="filechip"><span class="fico">' + ico('link', 20) + '</span><div class="grow"><div class="b trunc">' + esc(rUrl) + '</div><div class="sm mute">Tautan dari peserta</div></div><a class="btn soft sm" href="' + esc(rUrl) + '" target="_blank" rel="noopener noreferrer">' + ico('link', 14) + ' Buka</a></div>' : '');
  // riwayat versi: setiap versi bisa dipratinjau/diunduh untuk membandingkan revisi
  var tl = riwayat.map(function (x) {
    var xUrl = Ui.safeUrl(x.tautan);
    var aksi = x.ada_file ? '<button type="button" class="btn soft sm" data-act="kumpulLihat" data-id="' + esc(x.id) + '" data-nama="' + esc(x.nama_file || 'Berkas v' + x.versi) + '">' + ico('eye', 14) + ' Pratinjau</button> <button type="button" class="btn sec sm" data-act="ambilFile" data-tipe="kumpul" data-id="' + esc(x.id) + '">' + ico('download', 14) + ' Unduh</button>' : (xUrl ? '<a class="btn soft sm" href="' + esc(xUrl) + '" target="_blank" rel="noopener noreferrer">' + ico('link', 14) + ' Buka</a>' : '');
    return '<div class="stp ' + (x.id === r.id ? 'cur' : 'done') + '"><div class="dotp" style="font-size:11px;font-weight:700">v' + x.versi + '</div><div class="grow"><div class="t">' + esc(Wkt.fmt(x.waktu)) + ' ' + Ui.badge(x.status) + '</div><div class="s">' + (x.status === 'dinilai' ? 'Nilai ' + Math.round(x.nilai) + ' · ' : '') + (x.nama_file ? esc(x.nama_file) : 'Tautan') + '</div>' + (x.umpan_balik ? '<div class="s pre" style="color:var(--ink2);margin-top:2px">“' + esc(x.umpan_balik) + '”</div>' : '') + (aksi ? '<div class="mt8">' + aksi + '</div>' : '') + '</div></div>';
  }).join('');
  var pending = Pages.nilaiPending(r);
  var kkm = r.kkm == null || r.kkm === '' ? 75 : Number(r.kkm);
  var rubrik = []; try { rubrik = r.rubrik ? JSON.parse(r.rubrik) : []; } catch (e) { rubrik = []; }
  var rubSkor = []; try { rubSkor = r.rubrik_skor ? JSON.parse(r.rubrik_skor) : []; } catch (e) { rubSkor = []; }
  var rubHtml = '';
  if (rubrik.length) {
    rubHtml = '<div class="rubrik-box mt8"><div class="row sp sm" style="margin-bottom:8px"><b>Rubrik Penilaian</b><span class="mute">Isi skor tiap kriteria (0–100) · total dihitung otomatis</span></div>' +
      rubrik.map(function (it, idx) {
        var sv = rubSkor[idx] != null ? rubSkor[idx] : '';
        return '<div class="row sp gap8 rubrik-row"><div class="grow"><div class="sm b">' + esc(it.nama) + '</div><div class="sm mute">Bobot ' + it.bobot + '%</div></div><input type="number" min="0" max="100" class="inp sm rub-inp" style="width:92px" data-bobot="' + it.bobot + '" data-in="rubHitung" value="' + esc(sv) + '" placeholder="0–100" aria-label="Skor ' + esc(it.nama) + '"></div>';
      }).join('') + '</div>';
  }
  var kkmChip = r.status === 'dinilai' ? (Math.round(r.nilai) >= kkm ? ' <span class="badge b-ok">Lulus KKM (' + kkm + ')</span>' : ' <span class="badge b-amb">Belum Tuntas (KKM ' + kkm + ')</span>') : ' <span class="badge b-gray">KKM: ' + kkm + '</span>';
  return bungkus('<div class="row sp wrap" style="margin-bottom:14px"><div class="row">' + Ui.avatar(r.peserta_nama, 'l') + '<div><h2>' + esc(r.peserta_nama) + '</h2><div class="sm mute">' + esc(r.peserta_email) + '</div></div></div><div>' + Ui.badge(r.status) + kkmChip + '</div></div>' +
    '<div class="g g2" style="gap:12px;margin-bottom:14px"><div><div class="sm mute">Kelas</div><div class="b">' + esc(r.kelas_nama) + '</div></div><div><div class="sm mute">Pertemuan</div><div class="b">' + esc(r.pertemuan_judul) + '</div></div><div><div class="sm mute">Tugas</div><div class="b">' + esc(r.tugas_judul) + '</div></div><div><div class="sm mute">Dikirim</div><div class="b">' + esc(Wkt.fmt(r.waktu)) + (r.status === 'terlambat' ? ' <span class="badge b-err">Terlambat</span>' : '') + '</div></div></div>' + berkas +
    (r.catatan ? '<div class="callout info mt16">' + ico('info', 18) + '<div><b>Catatan peserta</b><br><span class="pre">' + esc(r.catatan) + '</span></div></div>' : '') +
    (riwayat.length > 1 ? '<h3 style="margin:18px 0 10px">Riwayat versi</h3><div class="step-wrap">' + tl + '</div>' : '') +
    '<h3 style="margin:18px 0 10px">Penilaian</h3>' + rubHtml + '<div class="fld mt8"><label for="nl-nilai">Nilai Akhir (0–100 · KKM ' + kkm + ')</label><input type="number" min="0" max="100" class="inp" id="nl-nilai" value="' + (r.status === 'dinilai' ? Math.round(r.nilai) : '') + '" placeholder="Contoh: 85"></div><div class="fld mt8"><label for="nl-fb">Umpan balik</label><textarea class="txt" id="nl-fb" maxlength="1000" placeholder="Tulis masukan yang membangun...">' + esc(r.umpan_balik || '') + '</textarea></div>' +
    '<div class="row wrap mt16" style="gap:10px"><button class="btn sec" data-act="nilSimpan" data-st="revisi" data-id="' + esc(r.id) + '">Minta revisi</button><button class="btn" data-act="nilSimpan" data-st="dinilai" data-id="' + esc(r.id) + '">' + ico('check', 16) + ' Simpan nilai</button>' + (pending ? '<button class="btn soft" data-act="nilSimpan" data-st="dinilai" data-next="1" data-id="' + esc(r.id) + '">' + ico('skip', 16) + ' Simpan & berikutnya</button>' : '') + '</div>');
};
Acts.rubHitung = function () {
  var inps = document.querySelectorAll('.rub-inp'); if (!inps.length) return;
  var totB = 0, totS = 0, ada = false;
  inps.forEach(function (el) {
    var b = Number(el.dataset.bobot) || 0;
    totB += b;
    if (el.value !== '') { ada = true; totS += Math.max(0, Math.min(100, Number(el.value) || 0)) * b; }
  });
  var nf = document.getElementById('nl-nilai');
  if (nf && ada && totB > 0) nf.value = String(Math.round(totS / totB));
};
/** Pratinjau live berkas tugas peserta langsung di halaman Penilaian tanpa wajib mengunduh. */
Acts.kumpulLihat = async function (el) {
  var id = el.dataset.id, nama = el.dataset.nama || 'Berkas Tugas';
  Ui.sibuk(el, true, 'Memuat...');
  var r = await Api.call('file.ambil', { tipe: 'kumpul', id: id });
  Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message || 'Gagal memuat berkas.', 'err');
  var mime = String(r.data.mime || '').toLowerCase(), ext = (String(r.data.nama || nama).split('.').pop() || '').toLowerCase(), blobUrl = '';
  var tutup = '<button type="button" class="btn sec" data-act="ambilFile" data-tipe="kumpul" data-id="' + esc(id) + '">' + ico('download', 15) + ' Unduh</button><button type="button" class="btn" data-act="modalX">Tutup</button>';
  var cleanup = function () {
    if (V.pdf) { V.pdf.runId = (V.pdf.runId || 0) + 1; if (V.pdf.obs) { try { V.pdf.obs.disconnect(); } catch (e) { } } if (V.pdf.doc && V.pdf.doc.destroy) { try { V.pdf.doc.destroy(); } catch (e) { } } V.pdf = null; }
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  };
  if (ext === 'pdf' || mime.indexOf('pdf') > -1) {
    Ui.modal({ title: 'Pratinjau: ' + nama, size: 'lg', body: '<div class="live-stage"><div class="live-bar"><span class="sm b" id="pdf-info">Memuat halaman...</span><div class="row gap8"><button type="button" class="btn soft sm" data-act="pdfZoom" data-d="-0.15" aria-label="Perkecil">-</button><span class="sm b" id="pdf-zlbl">115%</span><button type="button" class="btn soft sm" data-act="pdfZoom" data-d="0.15" aria-label="Perbesar">+</button></div></div><div id="pdf-pages" class="pdf-pages">' + Ui.skel(2, 260) + '</div></div>', foot: tutup, onClose: cleanup });
    Pages.renderPdfLive(r.data.base64, false);
    return;
  }
  if (mime.indexOf('image/') === 0 || ['jpg', 'jpeg', 'png', 'gif', 'webp'].indexOf(ext) > -1) {
    Ui.modal({ title: 'Pratinjau: ' + nama, size: 'lg', body: '<div class="live-stage"><div class="live-img-box"><canvas id="live-img-cv" class="live-img-cv" aria-label="' + esc(nama) + '"></canvas></div></div>', foot: tutup, onClose: cleanup });
    Pages.renderImgLive(r.data.mime, r.data.base64, false);
    return;
  }
  if (mime.indexOf('video/') === 0 || ['mp4', 'webm', 'mov'].indexOf(ext) > -1) {
    blobUrl = URL.createObjectURL(Pages.blobB64(r.data.mime, r.data.base64));
    Ui.modal({ title: 'Pratinjau: ' + nama, size: 'lg', body: '<div class="live-stage"><div class="live-media-wrap"><video class="live-video" src="' + blobUrl + '" controls playsinline></video></div></div>', foot: tutup, onClose: cleanup });
    return;
  }
  if (mime.indexOf('audio/') === 0 || ['mp3', 'wav', 'm4a', 'ogg'].indexOf(ext) > -1) {
    blobUrl = URL.createObjectURL(Pages.blobB64(r.data.mime, r.data.base64));
    Ui.modal({ title: 'Pratinjau: ' + nama, size: 'lg', body: '<div class="live-stage"><div class="live-audio-box"><span class="ibox" style="width:52px;height:52px">' + ico('music', 24) + '</span><div class="grow"><div class="b">' + esc(nama) + '</div><audio class="live-audio" src="' + blobUrl + '" controls></audio></div></div></div>', foot: tutup, onClose: cleanup });
    return;
  }
  if (mime.indexOf('text/') === 0 || mime === 'application/json' || ['txt', 'md', 'csv', 'json', 'js', 'py', 'java', 'c', 'cpp', 'html', 'css', 'sql'].indexOf(ext) > -1) {
    var txt = ''; try { txt = new TextDecoder('utf-8').decode(Pages.bytesB64(r.data.base64)); } catch (e) { txt = atob(r.data.base64); }
    Ui.modal({ title: 'Pratinjau: ' + nama, size: 'lg', body: '<div class="live-stage"><pre class="live-code">' + esc(txt) + '</pre></div>', foot: tutup, onClose: cleanup });
    return;
  }
  Ui.modal({ title: nama, body: '<div class="callout info">' + ico('info', 18) + '<div>Format berkas (.' + esc(ext || '?') + ') belum mendukung pratinjau langsung di browser. Klik tombol <b>Unduh</b> di bawah untuk membukanya.</div></div>', foot: tutup, onClose: cleanup });
};
Acts.nilSimpan = function (el) {
  var id = el.dataset.id, st = el.dataset.st, maju = el.dataset.next === '1', row = S.nilai.find(function (x) { return x.id === id; }), nilai = Number(F('nl-nilai')), fb = F('nl-fb');
  if (st === 'dinilai' && (F('nl-nilai') === '' || !isFinite(nilai) || nilai < 0 || nilai > 100)) return Ui.toast('Isi nilai antara 0 dan 100.', 'err');
  var rubInps = document.querySelectorAll('.rub-inp'), rubSkor = rubInps.length ? Array.prototype.map.call(rubInps, function (x) { return Number(x.value) || 0; }) : undefined;
  var list = Pages.nilaiFiltered(), idx = list.findIndex(function (x) { return x.id === id; }), nxt = list[idx + 1] || null;
  var lama = Object.assign({}, row), b = S.boot, antre = b.antreanNilai.slice(), kid = row.kelas_id, wasPending = Pages.nilaiPending(row), modal = Ui.isModalOpen();
  K.aksi('nilai.simpan', { id: id, nilai: nilai, umpan_balik: fb, status: st, rubrik_skor: rubSkor }, {
    opt: function () {
      Object.assign(row, { status: st, nilai: st === 'dinilai' ? nilai : 0, umpan_balik: fb, dinilai_pada: Wkt.now(), rubrik_skor: rubSkor ? JSON.stringify(rubSkor) : '' }); b.antreanNilai = b.antreanNilai.filter(function (a) { return a.id !== id; }); if (wasPending && b.ringkas[kid]) b.ringkas[kid].menunggu = Math.max(0, b.ringkas[kid].menunggu - 1);
      if (maju && nxt) V.nl.sel = nxt.id;
      if (modal) { Ui.closeModal(); if (maju && nxt) setTimeout(Pages.nilaiModal, 0); }
    },
    undo: function () { Object.assign(row, lama); b.antreanNilai = antre; if (wasPending && b.ringkas[kid]) b.ringkas[kid].menunggu++; },
    ok: function (d) { Object.assign(row, d); }
  });
};

/* =================== LAPORAN =================== */
var LAP = [['progres', 'Progres Peserta', 'users'], ['presensi', 'Kehadiran', 'calendar'], ['kuis', 'Hasil Kuis', 'award'], ['nilai', 'Pengumpulan & Nilai', 'clipboard'], ['retensi', 'Keaktifan & Retensi', 'chart'], ['pasif', 'Peserta Pasif', 'alert'], ['notif', 'Performa Notifikasi', 'bell']];
Pages.laporan = function () {
  var head = P.head('Laporan', 'Pantau progres, keaktifan, dan hasil belajar. Unduh sebagai Excel atau PDF.');
  if (!S.lap) { Sync.muatBerat('lap'); return head + '<div class="card">' + Ui.skel(5, 56) + '</div>'; }
  if (S.lapVer !== S.boot.versi && V.lapReq !== S.boot.versi) { V.lapReq = S.boot.versi; Sync.muatBerat('lap'); }
  V.lp = V.lp || { jenis: 'progres', q: '', kelas: '', jenjang: '', pertemuan: '', status: '', dari: '', sampai: '', hariMin: '', page: 1 };
  var lapList = S.me.role === 'admin' ? LAP : LAP.filter(function (l) { return l[0] !== 'notif'; });
  if (V.lp.jenis === 'notif' && S.me.role !== 'admin') V.lp.jenis = 'progres';
  var sel = '<div class="lap-grid mb" data-cols="' + lapList.length + '">' + lapList.map(function (l) { return '<button type="button" class="card tc lap-card' + (V.lp.jenis === l[0] ? ' on' : '') + '" data-act="lapJenis" data-j="' + l[0] + '" aria-pressed="' + (V.lp.jenis === l[0]) + '"><span class="ibox" style="margin:0 auto 8px">' + ico(l[2]) + '</span><div class="b sm">' + l[1] + '</div></button>'; }).join('') + '</div>';
  return head + sel + '<div id="lap-body">' + Pages.lapBody() + '</div>';
};
Acts.lapJenis = function (el) { V.lp = { jenis: el.dataset.j, q: '', kelas: '', jenjang: '', pertemuan: '', status: '', dari: '', sampai: '', hariMin: '', page: 1 }; Ui.render(); };
/** Data tabel laporan: baris tampilan (rows) + nilai mentah untuk urut (raw). Semua filter memakai ID. */
Pages.lapData = function () {
  var L = S.lap, f = V.lp, q = f.q.toLowerCase(), j = f.jenis, head, items = [];
  if (j === 'progres') {
    head = ['Kelas', 'Peserta', 'Email', 'Jenjang', 'Pertemuan selesai', 'Penyelesaian (%)', 'Tugas terkumpul', 'Rata-rata nilai', 'Aktif terakhir'];
    L.progres.filter(function (r) { return (!f.kelas || r.kelas_id === f.kelas) && (!f.jenjang || r.jenjang_id === f.jenjang) && (!q || (r.peserta + ' ' + r.kelas).toLowerCase().indexOf(q) > -1); }).forEach(function (r) { items.push({ d: [r.kelas, r.peserta, r.email, r.jenjang, r.selesai + '/' + r.total, r.persen, r.tugas_terkumpul + '/' + r.tugas_total, r.rata_nilai == null ? '-' : r.rata_nilai, r.terakhir_aktif ? Wkt.fmt(r.terakhir_aktif) : '-'], r: [r.kelas, r.peserta, r.email, r.jenjang, r.selesai, r.persen, r.tugas_terkumpul, r.rata_nilai == null ? -1 : r.rata_nilai, r.terakhir_aktif || ''] }); });
  } else if (j === 'nilai') {
    head = ['Kelas', 'Pertemuan', 'Tugas', 'Peserta', 'Dikirim', 'Status', 'Nilai', 'Versi'];
    L.nilai.filter(function (r) { var tgl = (r.waktu || '').slice(0, 10); return (!f.kelas || r.kelas_id === f.kelas) && (!f.jenjang || r.jenjang_id === f.jenjang) && (!f.pertemuan || r.pertemuan_id === f.pertemuan) && (!f.status || r.status === f.status) && (!f.dari || tgl >= f.dari) && (!f.sampai || tgl <= f.sampai) && (!q || (r.peserta + ' ' + r.tugas).toLowerCase().indexOf(q) > -1); }).forEach(function (r) { items.push({ d: [r.kelas, r.pertemuan, r.tugas, r.peserta, Wkt.fmt(r.waktu), r.status, r.nilai == null ? '-' : Math.round(r.nilai), r.versi], r: [r.kelas, r.pertemuan, r.tugas, r.peserta, r.waktu, r.status, r.nilai == null ? -1 : r.nilai, r.versi] }); });
  } else if (j === 'presensi') {
    head = ['Kelas', 'Peserta', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Total Sesi', 'Kehadiran (%)'];
    (L.presensi || []).filter(function (r) { return (!f.kelas || r.kelas_id === f.kelas) && (!f.jenjang || r.jenjang_id === f.jenjang) && (!q || (r.peserta + ' ' + r.kelas).toLowerCase().indexOf(q) > -1); }).forEach(function (r) { items.push({ d: [r.kelas, r.peserta, r.hadir, r.izin, r.sakit, r.alpa, r.total, r.persen], r: [r.kelas, r.peserta, r.hadir, r.izin, r.sakit, r.alpa, r.total, r.persen] }); });
  } else if (j === 'kuis') {
    head = ['Kelas', 'Pertemuan', 'Kuis', 'Peserta', 'Nilai', 'KKM', 'Status', 'Waktu'];
    (L.kuis || []).filter(function (r) { return (!f.kelas || r.kelas_id === f.kelas) && (!f.jenjang || r.jenjang_id === f.jenjang) && (!q || (r.peserta + ' ' + r.kuis + ' ' + r.kelas).toLowerCase().indexOf(q) > -1); }).forEach(function (r) { var st = r.status === 'menunggu_esai' ? 'menunggu_esai' : (r.lulus ? 'lulus' : 'belum_tuntas'); items.push({ d: [r.kelas, r.pertemuan, r.kuis, r.peserta, r.nilai, r.kkm, st, Wkt.fmt(r.waktu)], r: [r.kelas, r.pertemuan, r.kuis, r.peserta, r.nilai, r.kkm, st, r.waktu || ''] }); });
  } else if (j === 'pasif') {
    head = ['Peserta', 'Email', 'Aktif terakhir', 'Hari tidak aktif'];
    var min = Number(f.hariMin) || 0;
    L.pasif.filter(function (r) { return (!f.kelas || (r.kelas_ids || []).indexOf(f.kelas) > -1) && r.hari >= min && (!q || r.nama.toLowerCase().indexOf(q) > -1); }).forEach(function (r) { items.push({ id: r.peserta_id, d: [r.nama, r.email, r.terakhir ? Wkt.fmt(r.terakhir) : 'Belum pernah', r.hari > 999 ? 'Belum mulai' : r.hari], r: [r.nama, r.email, r.terakhir || '', r.hari] }); });
  } else {
    head = ['Bulan', 'Peserta aktif', 'Peserta baru', 'Total peserta'];
    L.retensi.forEach(function (r) { items.push({ d: [r.bulan, r.aktif, r.baru, r.total], r: [r.bulan, r.aktif, r.baru, r.total] }); });
  }
  var st = (V.sort || {}).lap;
  if (st && st.k != null && j !== 'retensi') items = items.slice().sort(function (a, c) { var x = a.r[st.k], y = c.r[st.k]; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true })) * st.d; });
  return { head: head, rows: items.map(function (i) { return i.d; }), ids: j === 'pasif' ? items.map(function (i) { return i.id; }) : null };
};
Pages.lapBody = function () {
  var f = V.lp, j = f.jenis, L = S.lap, b = S.boot;
  if (j === 'notif') { NT.muatRingkas(); return Pages.kartuNotif() + '<div class="row wrap gap8 mt16"><a class="btn sec sm" href="#/notifikasi/alur">' + ico('route', 14) + ' Kelola Alur & Template</a><a class="btn sec sm" href="#/notifikasi/konfigurasi">' + ico('settings', 14) + ' Konfigurasi Kanal</a></div>'; }
  var D = Pages.lapData(), pg = Ui.slice(D.rows, f.page, 12), ringkas = '', grafik = ''; D.pgIds = D.ids ? Ui.slice(D.ids, f.page, 12) : null;
  if (j === 'progres') { var rs = L.progres.filter(function (r) { return (!f.kelas || r.kelas_id === f.kelas) && (!f.jenjang || r.jenjang_id === f.jenjang); }), avg = rs.length ? Math.round(rs.reduce(function (s, r) { return s + r.persen; }, 0) / rs.length) : 0, nn = rs.filter(function (r) { return r.rata_nilai != null; }), an = nn.length ? Math.round(nn.reduce(function (s, r) { return s + r.rata_nilai; }, 0) / nn.length) : '-'; ringkas = '<div id="lap-ringkas" class="g g3 mb"><div class="card stat"><div class="top2"><span class="ibox">' + ico('users') + '</span><div><div class="mute">Peserta</div><div class="num">' + rs.length + '</div></div></div></div><div class="card stat"><div class="top2"><span class="ibox ok">' + ico('target') + '</span><div><div class="mute">Rata-rata penyelesaian</div><div class="num">' + avg + '%</div></div></div></div><div class="card stat"><div class="top2"><span class="ibox amb">' + ico('star') + '</span><div><div class="mute">Rata-rata nilai</div><div class="num">' + an + '</div></div></div></div></div>'; }
  if (j === 'retensi') grafik = '<section class="card mb"><div class="chead"><span class="ibox">' + ico('chart') + '</span><h2 class="grow">Keaktifan Peserta 12 Bulan Terakhir</h2></div>' + Ui.areaChart({ labels: L.retensi.map(function (r) { return Wkt.blnLabel(r.bulan); }), a: L.retensi.map(function (r) { return r.aktif; }), b: L.retensi.map(function (r) { return r.baru; }), nameA: 'Peserta aktif', nameB: 'Peserta baru', aria: 'Keaktifan dan peserta baru' }) + '<div class="leg mt8"><span><i style="background:#2563eb"></i>Peserta aktif</span><span><i style="background:#f59e0b"></i>Peserta baru</span></div></section>';
  var kls = '<select class="sel sm" aria-label="Filter kelas" data-ch="lapF" data-k="kelas">' + Ui.opt(b.kelas, 'id', 'nama', f.kelas, 'Semua kelas') + '</select>';
  var jnj = '<select class="sel sm" aria-label="Filter jenjang" data-ch="lapF" data-k="jenjang">' + Ui.opt(b.jenjang, 'id', 'nama', f.jenjang, 'Semua jenjang') + '</select>';
  var ptOpt = b.pertemuan.filter(function (p) { return !f.kelas || p.kelas_id === f.kelas; }).sort(function (a, c) { return a.kelas_id === c.kelas_id ? a.urutan - c.urutan : (a.kelas_id < c.kelas_id ? -1 : 1); });
  var filt = '<div class="toolbar"><div class="iw grow" style="min-width:160px"><span>' + ico('search', 16) + '</span><input class="inp sm" style="width:100%;padding-left:38px" placeholder="Cari..." aria-label="Cari di laporan" value="' + esc(f.q) + '" data-in="lapQ"></div>' +
    ((j === 'progres' || j === 'nilai' || j === 'presensi' || j === 'kuis') ? kls + jnj : '') + (j === 'pasif' ? kls + '<input type="number" min="0" class="inp sm" style="width:130px" placeholder="Min. hari pasif" aria-label="Minimal hari tidak aktif" value="' + esc(f.hariMin) + '" data-in="lapHari">' : '') +
    (j === 'nilai' ? '<select class="sel sm" aria-label="Filter pertemuan" data-ch="lapF" data-k="pertemuan">' + Ui.opt(ptOpt, 'id', function (p) { return (f.kelas ? '' : (K.ix(b).kelas[p.kelas_id] || {}).nama + ' · ') + 'P' + p.urutan + ' ' + p.judul; }, f.pertemuan, 'Semua pertemuan') + '</select><select class="sel sm" aria-label="Filter status" data-ch="lapF" data-k="status">' + Ui.opt([['terkumpul', 'Terkumpul'], ['terlambat', 'Terlambat'], ['dinilai', 'Dinilai'], ['revisi', 'Revisi']], 0, 1, f.status, 'Semua status') + '</select><label class="row gap8 sm">Dari <input type="date" class="inp sm" value="' + esc(f.dari) + '" data-ch="lapF" data-k="dari" aria-label="Tanggal awal"></label><label class="row gap8 sm">Sampai <input type="date" class="inp sm" value="' + esc(f.sampai) + '" data-ch="lapF" data-k="sampai" aria-label="Tanggal akhir"></label>' : '') +
    '<button class="btn sec sm" data-act="lapExp" data-f="xlsx">' + ico('download', 14) + ' Excel</button><button class="btn sec sm" data-act="lapExp" data-f="pdf">' + ico('filetext', 14) + ' PDF</button></div>';
  return ringkas + grafik + '<section class="card flush">' + filt + '<div id="lap-tbl">' + Pages.lapTbl(D, pg) + '</div></section>';
};
Pages.lapTbl = function (D, pg) {
  if (!D.rows.length) return Ui.empty('filetext', 'Tidak ada data untuk filter ini.');
  var sortable = V.lp.jenis !== 'retensi', aksi = V.lp.jenis === 'pasif', pgIds = D.ids ? Ui.slice(D.ids, V.lp.page, 12) : [];
  return '<div class="tw"><table class="tbl"><thead><tr>' + D.head.map(function (h, i) { return sortable ? Ui.th(h, 'lap', i) : '<th>' + esc(h) + '</th>'; }).join('') + (aksi ? '<th></th>' : '') + '</tr></thead><tbody>' + pg.map(function (r, ri) { return '<tr>' + r.map(function (c, i) { return '<td>' + (D.head[i] === 'Penyelesaian (%)' || D.head[i] === 'Kehadiran (%)' ? Ui.progress(c) : D.head[i] === 'Status' ? Ui.badge(c) : esc(c)) + '</td>'; }).join('') + (aksi ? '<td class="tr"><button class="btn soft sm" data-act="ingatkan" data-id="' + esc(pgIds[ri]) + '">' + ico('bell', 14) + ' Ingatkan</button></td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>' + Ui.pager(D.rows.length, V.lp.page, 12, 'lapPg');
};
Acts.lapRefresh = function () { var D = Pages.lapData(), t = document.getElementById('lap-tbl'); if (t) t.innerHTML = Pages.lapTbl(D, Ui.slice(D.rows, V.lp.page, 12)); };
Pages.refresh = Pages.refresh || {}; Pages.refresh.lap = Acts.lapRefresh;
Acts.lapQ = Ui.debounce(function (el) { V.lp.q = el.value; V.lp.page = 1; Acts.lapRefresh(); }, 150);
Acts.lapHari = Ui.debounce(function (el) { V.lp.hariMin = el.value; V.lp.page = 1; Acts.lapRefresh(); }, 150);
Acts.lapF = function (el) { V.lp[el.dataset.k] = el.value; if (el.dataset.k === 'kelas') V.lp.pertemuan = ''; V.lp.page = 1; Ui.render(); };
Acts.lapPg = function (el) { V.lp.page = Number(el.dataset.p); Acts.lapRefresh(); };
Acts.lapExp = function (el) {
  var D = Pages.lapData(), nama = (LAP.find(function (l) { return l[0] === V.lp.jenis; }) || [0, 'Laporan'])[1];
  if (el.dataset.f === 'pdf') Ui.cetakPdf('Laporan ' + nama, D.head, D.rows); else Ui.unduhExcel('laporan-' + V.lp.jenis, D.head, D.rows);
};
