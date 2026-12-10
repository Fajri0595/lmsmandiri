/** pages-peserta.js — Sisi peserta (dan orang tua, hanya baca): Kelas Saya, peta jalur, Ruang Pertemuan, unggah tugas, Tugas & Nilai. */

Pages.kelasSaya = function () {
  var d = K.D(), sd = K.sd(), ortu = S.me.role === 'ortu';
  if (!d) return P.head(ortu ? 'Kelas Anak' : 'Kelas Saya') + P.pesanKosong('Belum ada anak yang terhubung dengan akun Anda. Hubungi admin untuk menautkan.');
  var judul = ortu ? 'Kelas ' + d.user.nama.split(' ')[0] : (sd ? 'Kelasku' : 'Kelas Saya');
  if (!d.kelas.length) return P.head(judul) + P.pesanKosong(ortu ? 'Anak Anda belum terdaftar di kelas mana pun.' : 'Kamu belum terdaftar di kelas mana pun.');
  return P.head(judul, ortu ? 'Pilih kelas untuk melihat jalur belajar anak (hanya lihat).' : 'Pilih kelas untuk melihat jalur belajar.') + '<div class="g g3">' + d.kelas.map(function (k) {
    var pk = K.progKelas(d, k.id);
    return '<a class="card" href="#/kelas/' + esc(k.id) + '" style="display:block"><div class="row sp" style="margin-bottom:12px">' + P.kelasIkon(k) + Ui.badge(k.status) + '</div><h3>' + esc(k.nama) + '</h3><div class="sm mute" style="margin:2px 0 12px">Pengajar: ' + esc(k.pengajar_nama || '-') + '</div>' + Ui.progress(pk.pct) + '<div class="sm mute mt8">' + pk.selesai + ' dari ' + pk.total + ' pertemuan selesai</div>' + (pk.next ? '<div class="callout info mt16" style="padding:10px 12px">' + ico('play', 16) + '<div class="sm"><b>Berikutnya:</b> ' + esc(pk.next.judul) + '</div></div>' : '') + '</a>';
  }).join('') + '</div>';
};

Pages.kelasPeserta = function (parts) {
  var d = K.D();
  if (!d) return P.pesanKosong('Belum ada anak yang terhubung dengan akun Anda. Hubungi admin untuk menautkan.') + '<a class="btn sec mt16" href="#/">' + ico('arrowL', 16) + ' Beranda</a>';
  var X = K.ix(d), k = X.kelas[parts[1]];
  if (!k) return P.pesanKosong('Kelas tidak ditemukan.') + '<a class="btn sec mt16" href="#/kelas">' + ico('arrowL', 16) + ' Kembali</a>';
  var pk = K.progKelas(d, k.id), sd = K.sd();
  var daftar = pk.nodes.map(function (n) {
    var kunci = n.st === 'terkunci' || n.st === 'belum_buka';
    var syarat = (X.syarat[n.p.id] || []).map(function (id) { return X.pt[id] ? X.pt[id].urutan : ''; }).join(', ');
    var rev = (X.tugasByPt[n.p.id] || []).some(function (t) { return K.tugasStatus(d, t) === 'revisi'; });
    return '<' + (kunci ? 'div' : 'a href="#/ruang/' + esc(n.p.id) + '"') + ' class="mcard" style="' + (kunci ? 'opacity:.75' : 'cursor:pointer') + '"><div class="mnum ' + (n.st === 'selesai' ? 'ok' : n.st === 'dibuka' ? 'cur' : '') + '">' + String(n.p.urutan).padStart(2, '0') + '</div><div class="grow"><div class="b" style="font-size:15px">' + esc(n.p.judul) + '</div><div class="mmeta">' + (n.p.buka ? '<span>' + ico('calendar', 13) + ' Buka ' + esc(Wkt.tgl(n.p.buka)) + '</span>' : '') + (n.st === 'terkunci' ? '<span>' + ico('lock', 13) + ' Selesaikan pertemuan ' + esc(syarat) + ' dulu</span>' : '') + '</div></div>' + (rev ? '<span class="badge b-amb">' + ico('alert', 12) + ' Perlu revisi</span>' : '') + Ui.badge(n.st) + (kunci ? '' : ico('chevR', 18)) + '</' + (kunci ? 'div' : 'a') + '>';
  }).join('');
  var ortu = S.me.role === 'ortu', rootLbl = ortu ? 'Kelas Anak' : (sd ? 'Kelasku' : 'Kelas Saya');
  var crumb = P.crumb([[rootLbl, '#/kelas'], [k.nama]]);
  return crumb + '<div class="row wrap mb" style="gap:16px"><a class="iconbtn" style="background:var(--surface);border:1px solid var(--line)" href="#/kelas" aria-label="Kembali">' + ico('arrowL') + '</a><div class="grow"><div class="sm mute">Pengajar: ' + esc(k.pengajar_nama || '-') + '</div><h1>' + esc(k.nama) + '</h1></div><div style="min-width:180px">' + Ui.progress(pk.pct) + '</div></div>' +
    '<section class="card mb"><div class="mb"><div class="kicker">Jalur belajar</div><h2>' + (sd ? 'Peta Belajarku' : 'Peta Jalur Belajar') + '</h2></div>' + Pages.petaJalur(d, pk) + '</section><div class="col">' + (daftar || Ui.empty('video', 'Belum ada pertemuan terbit.')) + '</div>';
};

/* =================== RUANG PERTEMUAN =================== */
Pages.ruang = function (parts) {
  var d = K.D(), sd = K.sd(), ro = S.me.role !== 'peserta';
  if (!d) return P.pesanKosong('Belum ada anak yang terhubung dengan akun Anda.') + '<a class="btn sec mt16" href="#/">' + ico('arrowL', 16) + ' Beranda</a>';
  var X = K.ix(d), p = X.pt[parts[1]];
  if (!p || !X.kelas[p.kelas_id]) return P.pesanKosong('Pertemuan tidak ditemukan atau belum tersedia.') + '<a class="btn sec mt16" href="#/kelas">' + ico('arrowL', 16) + ' Kembali</a>';
  var k = X.kelas[p.kelas_id], st = K.akses(d, p), back = '<a class="iconbtn" style="background:var(--surface);border:1px solid var(--line)" href="#/kelas/' + esc(k.id) + '" aria-label="Kembali">' + ico('arrowL') + '</a>';
  var rootLbl = S.me.role === 'ortu' ? 'Kelas Anak' : (sd ? 'Kelasku' : 'Kelas Saya');
  var crumb = P.crumb([[rootLbl, '#/kelas'], [k.nama, '#/kelas/' + k.id], ['Pertemuan ' + p.urutan]]);
  if (st === 'terkunci') {
    var perlu = (X.syarat[p.id] || []).map(function (id) { return X.pt[id]; }).filter(function (q) { return q && K.akses(d, q) !== 'selesai'; });
    return crumb + '<div class="row mb">' + back + '<h1>Pertemuan ' + p.urutan + ': ' + esc(p.judul) + '</h1></div><section class="card tc" style="padding:40px 20px"><span class="ibox" style="margin:0 auto 12px;width:56px;height:56px">' + ico('lock', 28) + '</span><h2>Pertemuan ini masih terkunci</h2><p class="mute" style="margin:8px 0 16px">Selesaikan dulu pertemuan berikut:</p><div class="chips" style="justify-content:center">' + perlu.map(function (q) { return '<a class="pill" href="#/ruang/' + esc(q.id) + '">' + q.urutan + '. ' + esc(q.judul) + '</a>'; }).join('') + '</div></section>';
  }
  if (st === 'belum_buka') return crumb + '<div class="row mb">' + back + '<h1>Pertemuan ' + p.urutan + ': ' + esc(p.judul) + '</h1></div><section class="card tc" style="padding:40px 20px"><span class="ibox" style="margin:0 auto 12px;width:56px;height:56px">' + ico('clock', 28) + '</span><h2>Belum dibuka</h2><p class="mute" style="margin-top:8px">Pertemuan ini dibuka pada <b>' + esc(Wkt.fmt(p.buka)) + '</b>.</p></section>';
  if (!ro && !X.prog[p.id] && !V.dibuka[p.id]) { V.dibuka[p.id] = 1; Pages.catatBuka(p); }
  var ms = X.materiByPt[p.id] || [], ts = X.tugasByPt[p.id] || [], qs = X.kuisByPt[p.id] || [];
  var semuaKumpul = ts.every(function (t) { return K.kmpTerakhir(d, t.id); });
  var semuaKuis = qs.every(function (q) { return !!K.kuisTerbaik(d, q.id); });
  var siapSelesai = semuaKumpul && semuaKuis, selesai = st === 'selesai';
  var pk = K.progKelas(d, k.id), idx = pk.nodes.findIndex(function (n) { return n.p.id === p.id; });
  var prevN = idx > 0 ? pk.nodes[idx - 1] : null, nextN = idx >= 0 && idx < pk.nodes.length - 1 ? pk.nodes[idx + 1] : null;
  var head = crumb + '<div class="row wrap mb" style="gap:16px;align-items:flex-start">' + back + '<div class="grow"><div class="row gap8 wrap sm"><span class="pill">' + esc(k.nama) + '</span>' + Ui.badge(st) + '</div><h1 style="margin-top:6px">Pertemuan ' + p.urutan + ': ' + esc(p.judul) + '</h1></div></div>';
  var presCard = Pages.kartuPresensi ? Pages.kartuPresensi(d, p, ro) : '';
  var desk = p.deskripsi ? '<section class="card mb">' + Ui.md(p.deskripsi) + '</section>' : '';
  var mat = '<section class="card mb"><div class="chead"><span class="ibox">' + ico('folder') + '</span><h2 class="grow">' + (sd ? 'Bahan Belajar' : 'Materi') + '</h2><span class="badge b-pri">' + ico('lock', 12) + ' Hanya Lihat Live</span></div>' + (ms.length ? '<div class="g g2" style="gap:10px">' + ms.map(Pages.fileRow).join('') + '</div>' : Ui.empty('folder', 'Belum ada materi untuk pertemuan ini.')) + '</section>';
  var emb = ms.filter(function (m) { return !m.ada_file && K.embedInfo(m.url); }).map(function (m) {
    var info = K.embedInfo(m.url);
    return '<section class="card mb"><div class="row sp wrap" style="margin-bottom:10px"><h3>' + ico(info.kind === 'yt' || info.kind === 'vimeo' ? 'video' : 'filetext', 18) + ' ' + esc(m.judul) + '</h3><span class="sm mute">Tonton / baca langsung</span></div>' + Pages.embedLive(info, m.judul, true) + '</section>';
  }).join('');
  var baca = ms.filter(function (m) { return m.jenis === 'teks'; }).map(function (m) { return '<section class="card mb protected-surface" oncontextmenu="return false"><h3 style="margin-bottom:8px">' + ico('filetext', 18) + ' ' + esc(m.judul) + '</h3><div class="ink2">' + Ui.md(m.isi) + '</div>' + Pages.wmHtml() + '</section>'; }).join('');
  var tug = ts.map(function (t) { return Pages.kartuTugas(d, t, ro); }).join('');
  var kuisHtml = Pages.kartuKuis ? qs.map(function (q) { return Pages.kartuKuis(d, q, ro); }).join('') : '';
  var aksi = '';
  if (!ro) {
    var nxt = selesai && pk.next ? pk.next : null;
    var belumMsg = !semuaKumpul && !semuaKuis ? 'Kumpulkan semua tugas dan kerjakan semua kuis lebih dulu.' : (!semuaKumpul ? 'Pertemuan bisa ditandai selesai setelah semua tugas dikumpulkan.' : 'Pertemuan bisa ditandai selesai setelah semua kuis dikerjakan.');
    aksi = '<section class="card row sp wrap" style="gap:12px">' + (selesai ? '<div class="row gap8"><span class="ibox ok">' + ico('award') + '</span><div><div class="b">' + (sd ? 'Hebat! Pertemuan ini selesai' : 'Pertemuan ini sudah selesai') + '</div><div class="sm mute">' + (nxt ? 'Pertemuan berikutnya sudah terbuka.' : 'Lanjutkan ke pertemuan berikutnya dari jalur belajar.') + '</div></div></div>' + (nxt ? '<a class="btn" href="#/ruang/' + esc(nxt.id) + '">Lanjut ke pertemuan ' + nxt.urutan + ' ' + ico('arrowR', 16) + '</a>' : '<a class="btn sec" href="#/kelas/' + esc(k.id) + '">Kembali ke jalur</a>') : '<div><div class="b">' + (siapSelesai ? 'Siap menyelesaikan pertemuan ini?' : 'Selesaikan tugas & kuis dulu') + '</div><div class="sm mute">' + (siapSelesai ? 'Menandai selesai akan membuka pertemuan berikutnya.' : belumMsg) + '</div></div><button class="btn" data-act="ptSelesai" data-id="' + esc(p.id) + '"' + (siapSelesai ? '' : ' disabled') + '>' + ico('check', 16) + ' Tandai selesai</button>') + '</section>';
  }
  return head + presCard + desk + mat + emb + baca + (tug || '') + kuisHtml + aksi + P.ptNav(prevN, nextN, 'ruang');
};
V.dibuka = {};
Pages.catatBuka = function (p) {
  var d = K.D(); d.progres.push({ id: S.me.id + '|' + p.id, peserta_id: S.me.id, pertemuan_id: p.id, status: 'dibuka', diperbarui: Wkt.now() }); K.dirty();
  Api.call('peserta.buka', { pertemuan_id: p.id }, { write: true }).then(function (r) { if (!r.success) { d.progres = d.progres.filter(function (x) { return x.pertemuan_id !== p.id; }); K.dirty(); Ui.toast(r.message, 'err'); Ui.render(); } else K.save(); });
};

Pages.predikatNilai = function (n) {
  n = Math.round(Number(n) || 0);
  if (n >= 85) return ['Sangat Baik', ''];
  if (n >= 75) return ['Baik', ''];
  if (n >= 60) return ['Cukup', 'mid'];
  return ['Perlu Bimbingan', 'low'];
};
Pages.kartuTugas = function (d, t, ro) {
  var X = K.ix(d), riwayat = X.kmpByTugas[t.id] || [], last = riwayat[riwayat.length - 1], st = last ? last.status : 'belum', sd = K.sd(), isPeserta = !ro && S.me.role === 'peserta';
  var belumMulai = !!(t.mulai && Wkt.now() < t.mulai);
  var jadwal = (t.mulai ? '<span>' + ico('calendar', 13) + ' Mulai ' + esc(Wkt.fmt(t.mulai)) + '</span>' : '') + (t.tenggat ? '<span>' + ico('clock', 13) + ' Tenggat ' + esc(Wkt.fmt(t.tenggat)) + '</span>' : '');
  var panelNilai = '';
  var kkm = t.kkm == null || t.kkm === '' ? 75 : Number(t.kkm);
  var rubrik = []; try { rubrik = t.rubrik ? JSON.parse(t.rubrik) : []; } catch (e) { rubrik = []; }
  if (last && last.status === 'dinilai') {
    var skor = Math.round(last.nilai), pred = Pages.predikatNilai(skor), lulusKkm = skor >= kkm;
    var rubSkor = []; try { rubSkor = last.rubrik_skor ? JSON.parse(last.rubrik_skor) : []; } catch (e) { rubSkor = []; }
    var rubDetail = rubrik.length && rubSkor.length ? '<div class="row wrap gap8 mt8">' + rubrik.map(function (rb, i) { return '<span class="pill sm">' + esc(rb.nama) + ': <b>' + (rubSkor[i] != null ? rubSkor[i] : '-') + '</b> (' + rb.bobot + '%)</span>'; }).join('') + '</div>' : '';
    panelNilai = '<div class="grade-panel ' + (lulusKkm ? '' : 'low') + '" aria-label="Hasil penilaian tugas"><div class="grade-score"><b>' + skor + '</b><small>dari 100</small></div><div class="grow" style="min-width:180px"><div class="row gap8 wrap"><span class="b">' + (sd ? 'Nilai Tugasmu' : 'Hasil Penilaian Tugas') + '</span><span class="badge ' + (lulusKkm ? 'b-ok' : 'b-amb') + '">' + (lulusKkm ? 'Lulus KKM ' + kkm : 'Belum Tuntas (KKM ' + kkm + ')') + '</span><span class="badge b-gray">' + pred[0] + '</span></div>' + rubDetail + (last.umpan_balik ? '<div class="sm pre mt8" style="color:var(--ink)">' + ico('star', 13) + ' Catatan pengajar: “' + esc(last.umpan_balik) + '”</div>' : '<div class="sm mute mt8">Tugas ini telah selesai diperiksa dan dinilai oleh pengajar.</div>') + (last.dinilai_pada ? '<div class="sm mute" style="margin-top:4px">Dinilai pada ' + esc(Wkt.fmt(last.dinilai_pada)) + '</div>' : '') + '</div></div>';
  } else if (last && last.status === 'revisi') {
    panelNilai = '<div class="grade-panel revisi" aria-label="Catatan revisi tugas"><div class="grade-score"><b>' + ico('alert', 24) + '</b><small>Revisi</small></div><div class="grow" style="min-width:180px"><div class="row gap8 wrap"><span class="b">Tugas Perlu Revisi</span><span class="badge b-amb">Kirim ulang</span></div>' + (last.umpan_balik ? '<div class="sm pre mt8" style="color:var(--ink)">Catatan pengajar: “' + esc(last.umpan_balik) + '”</div>' : '<div class="sm mute mt8">Perbaiki tugas sesuai arahan pengajar lalu kirim ulang di bawah.</div>') + '</div></div>';
  }
  var hist = riwayat.length ? '<h3 style="margin:16px 0 8px;font-size:14px">Riwayat pengumpulan</h3><div class="col" style="gap:8px">' + riwayat.slice().reverse().map(function (c) {
    return '<div class="filechip"><span class="fico">' + ico(c.ada_file ? 'file' : 'link', 18) + '</span><div class="grow"><div class="b trunc">v' + c.versi + ' · ' + esc(c.nama_file || c.tautan || 'Tautan') + '</div><div class="sm mute">' + esc(Wkt.fmt(c.waktu)) + (c.ukuran ? ' · ' + Ui.ukuran(c.ukuran) : '') + '</div>' + (c.umpan_balik ? '<div class="sm pre" style="margin-top:4px;color:var(--ink2)">' + ico('star', 12) + ' “' + esc(c.umpan_balik) + '”</div>' : '') + '</div>' + (c.status === 'dinilai' || c.status === 'revisi' ? Pages.gradeChip(c) : Ui.badge(c.status)) + (c.ada_file ? '<button class="iconbtn" data-act="ambilFile" data-tipe="kumpul" data-id="' + esc(c.id) + '" aria-label="Unduh berkas versi ' + c.versi + '">' + ico('download', 18) + '</button>' : '') + '</div>';
  }).join('') + '</div>' : '';
  var form = '';
  if (!ro && st !== 'dinilai') {
    if (belumMulai) form = '<div class="callout mt16">' + ico('clock', 18) + '<div>Penugasan belum dimulai. Pengumpulan dibuka pada <b>' + esc(Wkt.fmt(t.mulai)) + '</b>.</div></div>';
    else form = '<div class="mt16"><input type="file" id="tkf-' + esc(t.id) + '" hidden data-ch="tkFile" data-id="' + esc(t.id) + '"><button type="button" class="dz" data-act="tkPilih" data-id="' + esc(t.id) + '" data-for="tkf-' + esc(t.id) + '" id="dz-' + esc(t.id) + '">' + ico('upload', 26) + '<div class="b" id="tkn-' + esc(t.id) + '" style="margin-top:6px">' + (sd ? 'Sentuh di sini untuk memilih file' : 'Seret file ke sini atau klik untuk memilih') + '</div><div class="hint">Format: ' + esc((t.format || '').toUpperCase().replace(/,/g, ', ')) + ' · maks ' + t.maks_mb + ' MB</div></button><div class="fld mt8"><label class="sm">Atau tempel tautan (untuk file besar)</label><input class="inp" id="tkl-' + esc(t.id) + '" placeholder="https://drive.google.com/..."></div><div class="fld mt8"><label class="sm">Catatan untuk pengajar (opsional)</label><input class="inp" id="tkc-' + esc(t.id) + '" maxlength="500"></div><button class="btn mt16" data-act="tugasKirim" data-id="' + esc(t.id) + '">' + ico('send', 16) + ' ' + (last ? 'Kirim ulang (versi ' + (last.versi + 1) + ')' : (sd ? 'Kirim tugasku' : 'Kirim tugas')) + '</button></div>';
  }
  return '<section class="card mb"><div class="chead"><span class="ibox amb">' + ico('clipboard') + '</span><div class="grow"><h2>' + esc(t.judul) + '</h2><div class="mmeta">' + jadwal + '<span>' + ico('target', 13) + ' KKM ' + kkm + '</span></div></div>' + Ui.badge(belumMulai && !last ? 'belum_buka' : st) + '</div>' + (t.instruksi ? Ui.md(t.instruksi) : '') + panelNilai + hist + form + '</section>';
};

V.up = {};
Acts.tkPilih = function (el, e) { if (e.target.tagName === 'INPUT') return; document.getElementById('tkf-' + el.dataset.id).click(); };
Acts.tkFile = function (el) {
  var id = el.dataset.id, f = el.files[0]; if (!f) return; var d = K.D(), t = K.ix(d).tugas[id], ext = (f.name.split('.').pop() || '').toLowerCase(), ok = String(t.format || '').split(',').filter(Boolean);
  if (ok.length && ok.indexOf(ext) < 0) { el.value = ''; return Ui.toast('Format .' + ext + ' tidak diizinkan. Gunakan: ' + ok.join(', ') + '.', 'err'); }
  if (f.size > t.maks_mb * 1048576) { el.value = ''; return Ui.toast('File melebihi ' + t.maks_mb + ' MB. Gunakan tautan Drive untuk file besar.', 'err'); }
  V.up[id] = f; document.getElementById('tkn-' + id).textContent = f.name + ' (' + Ui.ukuran(f.size) + ')'; document.getElementById('dz-' + id).classList.add('over');
};
Acts.tugasKirim = async function (el) {
  var id = el.dataset.id, d = K.D(), f = V.up[id], tautan = F('tkl-' + id).trim();
  if (!f && !tautan) return Ui.toast('Pilih file atau tempel tautan tugas.', 'err');
  if (!f && !/^https?:\/\//i.test(tautan)) return Ui.toast('Tautan harus diawali http:// atau https://', 'err');
  var data = { tugas_id: id, catatan: F('tkc-' + id), tautan: f ? '' : tautan };
  if (f) { data.nama_file = f.name; data.mime = f.type; data.base64 = await Ui.bacaFile(f); }
  var r = await K.aksi('tugas.kirim', data, { btn: el, label: f ? 'Mengunggah...' : 'Mengirim...' }); if (!r) return;
  d.pengumpulan.push(r.data); delete V.up[id];
  var t = K.ix(d).tugas[id]; if (t && !d.progres.some(function (x) { return x.pertemuan_id === t.pertemuan_id; })) d.progres.push({ id: S.me.id + '|' + t.pertemuan_id, peserta_id: S.me.id, pertemuan_id: t.pertemuan_id, status: 'dibuka', diperbarui: Wkt.now() });
  K.dirty(); K.save(); Ui.render();
};
Acts.ptSelesai = function (el) {
  var d = K.D(), id = el.dataset.id, X = K.ix(d), p = X.pt[id], pr = X.prog[id], lamaProg = d.progres.slice();
  K.aksi('peserta.selesai', { pertemuan_id: id }, {
    opt: function () { if (pr) { pr.status = 'selesai'; pr.diperbarui = Wkt.now(); } else d.progres.push({ id: S.me.id + '|' + id, peserta_id: S.me.id, pertemuan_id: id, status: 'selesai', diperbarui: Wkt.now() }); K.dirty(); },
    undo: function () { d.progres = lamaProg; if (pr) pr.status = 'dibuka'; K.dirty(); }
  });
};

/* =================== TUGAS & NILAI (PESERTA) =================== */
Pages.tugasSaya = function () {
  var d = K.D(), sd = K.sd(), ortu = S.me.role === 'ortu', isPeserta = S.me.role === 'peserta';
  if (!d) return P.head(ortu ? 'Tugas & Nilai Anak' : 'Tugas & Nilai') + P.pesanKosong('Belum ada anak yang terhubung dengan akun Anda. Hubungi admin untuk menautkan.');
  var X = K.ix(d);
  var rows = (d.tugas || []).map(function (t) { var p = X.pt[t.pertemuan_id], k = p && X.kelas[p.kelas_id], c = K.kmpTerakhir(d, t.id); return { t: t, p: p, k: k, c: c, st: c ? c.status : 'belum', akses: p ? K.akses(d, p) : 'terkunci' }; }).sort(function (a, b) { return (a.t.tenggat || '9') > (b.t.tenggat || '9') ? 1 : -1; });
  var ringkas = '';
  if (isPeserta && rows.length) {
    var kumpul = rows.filter(function (r) { return !!r.c; }).length;
    var dinilai = rows.filter(function (r) { return r.c && r.c.status === 'dinilai'; });
    var revisi = rows.filter(function (r) { return r.c && r.c.status === 'revisi'; }).length;
    var avg = dinilai.length ? Math.round(dinilai.reduce(function (s, r) { return s + Number(r.c.nilai || 0); }, 0) / dinilai.length) : '-';
    ringkas = '<div class="g g3 mb">' +
      P.stat('clipboard', 'Tugas Dikerjakan', kumpul + '/' + rows.length, ['Belum dikumpul', rows.length - kumpul], revisi ? ['Perlu revisi', revisi, 'bad'] : null, revisi ? 'warn' : '') +
      P.stat('circleCheck', 'Sudah Dinilai', dinilai.length, ['Menunggu nilai', Math.max(0, kumpul - dinilai.length - revisi)]) +
      P.stat('award', 'Rata-rata Nilai', avg === '-' ? '-' : avg + '/100', ['Predikat', avg === '-' ? 'Belum ada' : Pages.predikatNilai(avg)[0]], null, avg !== '-' && avg >= 75 ? 'good' : '') +
    '</div>';
  }
  var kuisRows = (d.kuis || []).map(function (q) { var p = X.pt[q.pertemuan_id], k = p && X.kelas[p.kelas_id], best = K.kuisTerbaik(d, q.id); return { q: q, p: p, k: k, best: best, akses: p ? K.akses(d, p) : 'terkunci' }; });
  var kuisTbl = kuisRows.length ? '<section class="card flush mt24"><div class="toolbar"><h2 class="grow">Kuis & Ujian (' + kuisRows.length + ')</h2></div><div class="tw"><table class="tbl"><thead><tr><th>Kuis</th><th class="hide-m">Kelas</th><th>KKM</th><th>Status</th><th>Nilai Terbaik</th><th></th></tr></thead><tbody>' + kuisRows.map(function (r) {
    var st = r.best ? (r.best.status === 'menunggu_esai' ? 'menunggu_esai' : (r.best.lulus === 'YA' ? 'lulus' : 'belum_tuntas')) : 'belum';
    return '<tr><td><div class="b">' + esc(r.q.judul) + '</div><div class="sm mute">Pertemuan ' + (r.p ? r.p.urutan : '-') + ' · ' + (r.q.jml_soal || 0) + ' soal</div></td><td class="hide-m">' + esc(r.k ? r.k.nama : '-') + '</td><td>' + (r.q.kkm == null ? 75 : r.q.kkm) + '</td><td>' + Ui.badge(st) + '</td><td><b>' + (r.best ? Math.round(r.best.nilai_akhir || 0) + '/100' : '-') + '</b></td><td class="tr">' + (r.akses === 'terkunci' || r.akses === 'belum_buka' ? '<span class="sm mute">' + ico('lock', 14) + '</span>' : '<a class="btn soft sm" href="#/ruang/' + esc(r.p.id) + '">' + (r.best || ortu ? 'Lihat' : 'Kerjakan') + '</a>') + '</td></tr>';
  }).join('') + '</tbody></table></div></section>' : '';
  var presList = d.presensi || [];
  var presHadir = presList.filter(function (x) { return x.status === 'hadir'; }).length;
  var presBar = presList.length ? '<div class="callout info mb">' + ico('calendar', 18) + '<div class="sm">Rekap Kehadiran: <b>' + presHadir + ' hadir</b> dari ' + presList.length + ' sesi tercatat (<b>' + Math.round(presHadir / presList.length * 100) + '%</b>).</div></div>' : '';
  return P.head(ortu ? 'Tugas & Nilai ' + d.user.nama.split(' ')[0] : (sd ? 'Tugas & Nilaiku' : 'Tugas & Nilai'), ortu ? 'Pantau status tugas, kuis, kehadiran, dan nilai anak (hanya lihat).' : 'Semua tugas, kuis, nilai, dan umpan balik pengajar dalam satu tempat.') + presBar + ringkas + '<div class="card flush">' + (rows.length ? '<div class="tw"><table class="tbl"><thead><tr><th>Tugas</th><th class="hide-m">Kelas</th><th>Tenggat</th><th>Status</th><th>' + (isPeserta ? 'Penilaian' : 'Nilai') + '</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
    var l = r.t.tenggat ? P.dayLabel(Wkt.selisihHari(r.t.tenggat), r.t.tenggat) : null;
    var nilaiCell = '-';
    if (r.c && r.c.status === 'dinilai') {
      var pred = Pages.predikatNilai(r.c.nilai);
      nilaiCell = '<div class="row gap8 wrap">' + Pages.gradeChip(r.c) + (isPeserta ? '<span class="sm mute b">' + pred[0] + '</span>' : '') + '</div>' + (isPeserta && r.c.umpan_balik ? '<div class="sm mute pre" style="margin-top:4px;max-width:260px">“' + esc(r.c.umpan_balik) + '”</div>' : '');
    } else if (isPeserta && r.c && r.c.status === 'revisi') {
      nilaiCell = '<span class="badge b-amb">Perlu revisi</span>' + (r.c.umpan_balik ? '<div class="sm mute pre" style="margin-top:4px;max-width:260px">“' + esc(r.c.umpan_balik) + '”</div>' : '');
    } else if (isPeserta && r.c) {
      nilaiCell = '<span class="sm mute">Menunggu penilaian</span>';
    }
    return '<tr><td><div class="b">' + esc(r.t.judul) + '</div><div class="sm mute">Pertemuan ' + (r.p ? r.p.urutan : '-') + '</div></td><td class="hide-m">' + esc(r.k ? r.k.nama : '-') + '</td><td>' + (r.t.mulai ? '<div class="sm mute">Mulai ' + esc(Wkt.tgl(r.t.mulai)) + '</div>' : '') + '<div>' + esc(r.t.tenggat ? Wkt.tgl(r.t.tenggat) : '-') + (l && !r.c ? ' <span class="badge ' + l[1] + '">' + esc(l[0]) + '</span>' : '') + '</div></td><td>' + Ui.badge(r.t.mulai && Wkt.now() < r.t.mulai && !r.c ? 'belum_buka' : r.st) + '</td><td>' + nilaiCell + '</td><td class="tr">' + (r.akses === 'terkunci' || r.akses === 'belum_buka' ? '<span class="sm mute">' + ico('lock', 14) + '</span>' : '<a class="btn soft sm" href="#/ruang/' + esc(r.p.id) + '">' + (r.c || ortu ? 'Lihat' : 'Kerjakan') + '</a>') + '</td></tr>';
  }).join('') + '</tbody></table></div>' : Ui.empty('clipboard', 'Belum ada tugas.')) + '</div>' + kuisTbl;
};
