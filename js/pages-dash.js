/** pages-dash.js — Kerangka halaman bersama + dashboard (admin/pengajar, peserta, orang tua). */
window.Pages = {}; window.Acts = {}; window.V = {};
window.P = {
  head: function (judul, sub, kanan) {
    return '<div class="row sp wrap mb" style="gap:16px"><div class="grow"><h1>' + esc(judul) + '</h1>' + (sub ? '<div class="mute">' + sub + '</div>' : '') + '</div>' + (kanan ? '<div class="row wrap gap8">' + kanan + '</div>' : '') + '</div>';
  },
  card: function (judul, icon, body, kanan, cls) {
    return '<section class="card ' + (cls || '') + '"><div class="chead"><span class="ibox">' + ico(icon || 'info') + '</span><h2 class="grow">' + esc(judul) + '</h2>' + (kanan || '') + '</div>' + body + '</section>';
  },
  stat: function (icon, label, num, a, b, tone) {
    var ib = tone === 'warn' ? ' amb' : tone === 'good' ? ' ok' : tone === 'teal' ? ' teal' : tone === 'vio' ? ' vio' : '';
    return '<div class="card stat' + (tone ? ' ' + tone : '') + '"><div class="top2"><div class="grow"><div class="mute sm b">' + esc(label) + '</div><div class="num">' + esc(num) + '</div></div><span class="ibox' + ib + '">' + ico(icon) + '</span></div><div class="foot"><span>' + esc(a[0]) + ': <b>' + esc(a[1]) + '</b></span>' + (b ? '<span>' + esc(b[0]) + ': <b class="' + (b[2] || '') + '">' + esc(b[1]) + '</b></span>' : '') + '</div></div>';
  },
  warna: { biru: ['#dbe1ff', '#004ac6'], hijau: ['#bbf7d0', '#166534'], oranye: ['#ffddb8', '#653e00'], ungu: ['#e9d5ff', '#6b21a8'] },
  kelasIkon: function (k) { var w = P.warna[k.warna] || P.warna.biru; return '<span class="ibox" style="background:' + w[0] + ';color:' + w[1] + '">' + ico('school') + '</span>'; },
  pesanKosong: function (t) { return '<div class="card">' + Ui.empty('info', t) + '</div>'; },
  dayLabel: function (sisa, tenggat) {
    if (sisa < 0) return ['Terlambat', 'b-err']; if (sisa < 1) return ['Hari ini', 'b-amb']; if (sisa < 2) return ['Besok', 'b-amb'];
    if (sisa < 7) return [Math.ceil(sisa) + ' hari lagi', 'b-pri']; return [Wkt.pendek(tenggat), 'b-gray'];
  }
};

/* ============ DASHBOARD STAF (admin & pengajar) ============ */
Pages.dashboard = function () {
  if (S.me.role === 'peserta') return Pages.dashPeserta();
  if (S.me.role === 'ortu') return Pages.dashOrtu();
  var b = S.boot, st = b.stats, adm = S.me.role === 'admin', X = K.ix(b);
  var head = P.head('Dashboard', adm ? 'Ringkasan aktivitas belajar, kelas, dan notifikasi lembaga.' : 'Ringkasan kelas, antrean penilaian, dan keaktifan peserta.');
  var kartu = '<div class="g g4 m2 mb">' +
    P.stat('school', 'Kelas', st.kelas.total, ['Aktif', st.kelas.aktif], ['Akan datang', st.kelas.akan_datang]) +
    P.stat('video', 'Pertemuan', st.pertemuan.total, ['Terbit', st.pertemuan.terbit], ['Terjadwal', st.pertemuan.terjadwal], 'teal') +
    P.stat('users', 'Peserta', st.peserta.total, ['Aktif', st.peserta.aktif], ['Baru (30 hari)', st.peserta.baru], 'vio') +
    (adm ? (NT.muatRingkas(), NT.ringkas && (NT.ringkas.waAktif || NT.ringkas.emailAktif) ? P.stat('bell', 'Notifikasi (7 hari)', NT.ringkas.terkirim, ['Terkirim', NT.ringkas.terkirim], ['Gagal', NT.ringkas.gagal, NT.ringkas.gagal ? 'bad' : ''], NT.ringkas.gagal ? 'warn' : 'good') : P.stat('bell', 'Notifikasi', '-', ['Belum aktif', 'atur di menu Notifikasi'])) : P.stat('clipboard', 'Menunggu nilai', b.antreanNilai.length, ['Peserta pasif', b.pasif.length], null, b.antreanNilai.length ? 'warn' : 'good')) + '</div>';

  V.dash = V.dash || { per: 'tahun', sel: 6 };
  var ak = b.aktivitas, per = V.dash.per, lb, sa, sb2, nA, nB;
  if (per === 'hari30') { lb = ak.harian.keys.map(function (k) { return Wkt.pendek(k + ' 00:00:00'); }); sa = ak.harian.ini; sb2 = ak.harian.lalu; nA = '30 hari terakhir'; nB = '30 hari sebelumnya'; }
  else if (per === 'enam') { lb = ak.enam.keys.map(Wkt.blnLabel); sa = ak.enam.ini; sb2 = ak.enam.lalu; nA = '6 bulan terakhir'; nB = '6 bulan sebelumnya'; }
  else { lb = Wkt.bln; sa = ak.ini; sb2 = ak.lalu; nA = 'Tahun ' + ak.tahun; nB = 'Tahun ' + (ak.tahun - 1); }
  var jum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, tA = jum(sa), tB = jum(sb2), pers = tB ? Math.round((tA - tB) / tB * 100) : null;
  var trend = pers == null ? '' : '<span class="trend ' + (pers < 0 ? 'dn' : '') + '">' + (pers >= 0 ? '+' : '') + pers + '% dari periode sebelumnya</span>';
  var area = '<section class="card"><div class="chead"><span class="ibox">' + ico('chart') + '</span><div class="grow"><div class="mute sm">Keaktifan Peserta</div><div class="row gap8 wrap"><span style="font-size:28px;font-weight:700;letter-spacing:-.02em">' + tA.toLocaleString('id-ID') + '</span>' + trend + '</div></div><select class="sel sm" data-ch="dashPer" aria-label="Periode grafik keaktifan">' + Ui.opt([['tahun', 'Tahun ini'], ['enam', '6 bulan terakhir'], ['hari30', '30 hari terakhir']], 0, 1, per) + '</select></div>' +
    (tA || tB ? Ui.areaChart({ labels: lb, a: sa, b: sb2, nameA: nA, nameB: nB, every: per === 'hari30' ? 5 : 1, aria: 'Keaktifan peserta: ' + nA }) +
      '<div class="leg mt8"><span><i style="background:#2563eb"></i>' + esc(nA) + '</span><span><i style="background:#f59e0b"></i>' + esc(nB) + '</span><span class="mute">Aktivitas = progres belajar + pengumpulan tugas</span></div>' : Ui.empty('chart', 'Belum ada aktivitas belajar pada periode ini.')) + '</section>';

  var sb = b.selesaiBulanan.slice(-V.dash.sel), bar = '<section class="card"><div class="chead"><span class="ibox teal">' + ico('target') + '</span><h2 class="grow">Penyelesaian Pertemuan</h2><select class="sel sm" data-ch="dashSel" aria-label="Rentang grafik penyelesaian">' + Ui.opt([[3, '3 bulan'], [6, '6 bulan'], [12, '12 bulan']], 0, 1, V.dash.sel) + '</select></div>' +
    (sb.some(function (x) { return x.total; }) ? Ui.barChart({ aria: 'Penyelesaian pertemuan per bulan', items: sb.map(function (x) { return { label: Wkt.blnLabel(x.bulan), pct: x.persen, tip: '<b>' + Wkt.blnLabel(x.bulan) + '</b><br>Selesai: <b>' + x.persen + '%</b> (' + x.selesai + '/' + x.total + ')' }; }) }) : Ui.empty('target', 'Belum ada data penyelesaian.')) + '</section>';

  var antre = b.antreanNilai.length ? b.antreanNilai.map(function (a) {
    return '<a class="lrow click" href="#/penilaian/' + esc(a.id) + '">' + Ui.avatar(a.peserta_nama) + '<div class="grow"><div class="t trunc">' + esc(a.peserta_nama) + '</div><div class="s trunc">' + esc(a.tugas_judul) + ' · ' + esc(a.kelas_nama) + '</div></div><div class="sm mute tr hide-m">' + esc(Wkt.rel(a.waktu)) + '</div><span class="round">' + ico('arrowR', 16) + '</span></a>';
  }).join('') : Ui.empty('circleCheck', 'Semua tugas sudah dinilai. Kerja bagus!');
  var cAntre = '<section class="card' + (b.antreanNilai.length ? ' priority' : '') + '"><div class="chead"><span class="ibox' + (b.antreanNilai.length ? ' amb' : '') + '">' + ico('clipboard') + '</span><h2 class="grow">Tugas Menunggu Penilaian</h2>' + (b.antreanNilai.length ? '<span class="badge b-amb">' + b.antreanNilai.length + ' antrean</span>' : '') + '<a class="btn gh sm" href="#/penilaian">Lihat semua</a></div>' + antre + '</section>';

  var kls = b.kelas.slice().sort(function (a, c) { return (b.ringkas[c.id] ? b.ringkas[c.id].anggota : 0) - (b.ringkas[a.id] ? b.ringkas[a.id].anggota : 0); }).slice(0, 4);
  var cTop = '<section class="card"><div class="chead"><span class="ibox teal">' + ico('book') + '</span><h2 class="grow">Kelas Teratas</h2><a class="btn gh sm" href="#/kelas">Lihat semua ' + ico('arrowR', 14) + '</a></div>' +
    (kls.length ? kls.map(function (k) { var r = b.ringkas[k.id] || {}; return '<a class="lrow click" href="#/kelas/' + esc(k.id) + '">' + P.kelasIkon(k) + '<div class="grow t trunc">' + esc(k.nama) + '</div><span class="pill">' + (r.anggota || 0) + ' peserta</span></a>'; }).join('') : Ui.empty('school', 'Belum ada kelas.', '<div class="mt8"><a class="btn sm" href="#/kelas">Buat kelas</a></div>')) + '</section>';

  var best = b.kelas.slice().filter(function (k) { return (b.ringkas[k.id] || {}).pertemuan; }).sort(function (a, c) { return b.ringkas[c.id].pct - b.ringkas[a.id].pct; }).slice(0, 10);
  var c10 = '<section class="card"><div class="chead"><span class="ibox ok">' + ico('award') + '</span><h2 class="grow">Top 10 Penyelesaian</h2></div><div class="col" style="gap:8px;max-height:330px;overflow:auto">' +
    (best.length ? best.map(function (k, i) { var pct = b.ringkas[k.id].pct; return '<a class="rank-row" href="#/kelas/' + esc(k.id) + '"><span class="rank' + (i < 3 ? ' top' : '') + '">' + String(i + 1).padStart(2, '0') + '</span><div class="grow" style="min-width:0"><div class="row sp sm"><span class="b trunc">' + esc(k.nama) + '</span><b>' + pct + '%</b></div><div class="bar' + (pct >= 80 ? ' ok' : '') + '" style="height:5px;margin-top:4px"><i style="width:' + pct + '%"></i></div></div></a>'; }).join('') : Ui.empty('award', 'Belum ada data.')) + '</div></section>';

  var cnt = { aktif: 0, selesai: 0, akan_datang: 0, draf: 0, arsip: 0 }; b.kelas.forEach(function (k) { cnt[k.status] = (cnt[k.status] || 0) + 1; });
  var segs = [['Aktif', cnt.aktif, '#1d4ed8'], ['Selesai', cnt.selesai, '#15803d'], ['Akan datang', cnt.akan_datang, '#93c5fd'], ['Draf', cnt.draf, '#d97706'], ['Arsip', cnt.arsip, '#94a3b8']];
  var cDon = '<section class="card"><div class="chead"><span class="ibox vio">' + ico('target') + '</span><h2 class="grow">Ringkasan Kelas</h2></div><div class="row gap16 wrap"><div>' + Ui.donut(segs.map(function (g) { return { v: g[1], c: g[2] }; }), b.kelas.length, 'Total') + '</div><div class="col grow" style="gap:8px">' + segs.map(function (g) { return '<div class="row sp"><span class="leg"><span><i style="background:' + g[2] + '"></i>' + g[0] + '</span></span><b>' + g[1] + '</b></div>'; }).join('') + '</div></div></section>';

  var pas = b.pasif.length ? b.pasif.slice(0, 5).map(function (p) { return '<div class="lrow">' + Ui.avatar(p.nama, 's') + '<div class="grow"><div class="t trunc">' + esc(p.nama) + '</div><div class="s">' + (p.terakhir ? 'Terakhir aktif ' + esc(Wkt.rel(p.terakhir)) : 'Belum pernah aktif') + '</div></div><span class="badge b-amb hide-m">' + (p.hari > 999 ? 'Belum mulai' : p.hari + ' hari') + '</span><button class="btn soft sm" data-act="ingatkan" data-id="' + esc(p.peserta_id) + '" aria-label="Ingatkan ' + esc(p.nama) + '">' + ico('bell', 14) + ' Ingatkan</button></div>'; }).join('') : Ui.empty('circleCheck', 'Tidak ada peserta pasif.');
  var cPas = '<section class="card' + (b.pasif.length ? ' priority' : '') + '"><div class="chead"><span class="ibox amb">' + ico('alert') + '</span><h2 class="grow">Peserta Pasif</h2>' + (b.pasif.length ? '<span class="badge b-amb">' + b.pasif.length + '</span>' : '') + (b.pasif.length > 1 ? '<button class="btn gh sm" data-act="ingatkan" data-ids="' + b.pasif.map(function (p) { return esc(p.peserta_id); }).join(',') + '">Ingatkan semua</button>' : '') + '<a class="btn gh sm" href="#/laporan">Laporan</a></div>' + pas + '</section>';

  return head + kartu + '<div class="g g21 mb">' + area + bar + '</div><div class="g g2 mb">' + cAntre + cTop + '</div><div class="g g3 mb">' + c10 + cDon + cPas + '</div>' + (adm ? '<div class="mb">' + Pages.kartuNotif() + '</div>' : '');
};

/* ============ DASHBOARD PESERTA ============ */
Pages.dashPeserta = function () {
  var d = K.D(), X = K.ix(d), sd = K.sd(), nama = S.me.nama.split(' ')[0];
  if (!d.kelas.length) return P.head(sd ? 'Halo, ' + nama + '!' : 'Selamat datang, ' + nama) + P.pesanKosong('Kamu belum terdaftar di kelas mana pun. Hubungi pengajar atau admin untuk bergabung.');
  var kid = V.dashKelas && X.kelas[V.dashKelas] ? V.dashKelas : (d.kelas.find(function (k) { return K.progKelas(d, k.id).next; }) || d.kelas[0]).id; V.dashKelas = kid;
  var k = X.kelas[kid], pk = K.progKelas(d, kid), nx = pk.next;
  var pilih = d.kelas.length > 1 ? '<select class="sel sm" data-ch="dashKelas" aria-label="Pilih kelas" style="background-color:#fff;color:var(--ink)">' + Ui.opt(d.kelas, 'id', 'nama', kid) + '</select>' : '';
  var mode = K.mode(), std = mode === 'standar', dew = mode === 'dewasa';
  var sapa = sd ? 'Halo, ' + esc(nama) + '!' : std ? 'Hai, ' + esc(nama) + '! Semangat belajar' : 'Selamat datang kembali, ' + esc(nama);
  var sub = sd ? 'Kamu sudah menyelesaikan <b>' + pk.selesai + ' dari ' + pk.total + '</b> pertemuan. Ayo lanjut belajar!' : std ? 'Kamu sudah menyelesaikan <b>' + pk.selesai + ' dari ' + pk.total + '</b> pertemuan. Terus jaga ritme belajarmu!' : 'Anda telah menyelesaikan <b>' + pk.selesai + ' dari ' + pk.total + '</b> pertemuan. Pertahankan ritme belajar Anda.';
  var kananHero;
  if (nx) {
    var tg = (X.tugasByPt[nx.id] || [])[0];
    kananHero = '<div class="next"><div class="row sp"><span class="pill">' + (sd ? 'Ayo mulai' : std ? 'Selanjutnya' : 'Langkah berikutnya') + '</span>' + (nx.tenggat ? '<span class="sm mute">' + ico('clock', 14) + ' Tenggat ' + esc(dew ? Wkt.fmt(nx.tenggat) : Wkt.pendek(nx.tenggat)) + '</span>' : '') + '</div><h3 style="margin:10px 0 4px;font-size:18px">' + esc('Pertemuan ' + nx.urutan + ': ' + nx.judul) + '</h3><p class="mute sm pre" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(nx.deskripsi || 'Pelajari materi dan kerjakan tugas pada pertemuan ini.') + '</p><div class="row sp mt16 wrap"><div class="row gap8">' + Ui.avatar(k.pengajar_nama || '?', 's') + '<div><div class="b sm">' + esc(k.pengajar_nama || '-') + '</div><div class="sm mute">Pengajar</div></div></div><a class="btn" href="#/ruang/' + esc(nx.id) + '">' + (sd ? 'Ayo belajar' : std ? 'Lanjut belajar' : 'Lanjutkan') + ' ' + ico('arrowR', 16) + '</a></div></div>';
  } else {
    var selesaiSemua = pk.total && pk.selesai === pk.total;
    kananHero = '<div class="next tc">' + ico(selesaiSemua ? 'award' : 'clock', 40, '') + '<h3 style="margin:8px 0 4px">' + (selesaiSemua ? (sd ? 'Hebat! Semua selesai' : 'Semua pertemuan selesai') : 'Belum ada pertemuan terbuka') + '</h3><p class="mute sm">' + (selesaiSemua ? 'Pantau nilai dan umpan balik Anda di bawah.' : 'Pertemuan berikutnya akan terbuka sesuai jadwal atau setelah prasyarat selesai.') + '</p></div>';
  }
  var hero = '<div class="hero mb"><div><div class="row gap8 wrap" style="margin-bottom:10px"><span class="chipw">' + esc(k.nama) + '</span>' + pilih + '</div><h1 style="font-size:28px;line-height:36px">' + sapa + '</h1><p style="opacity:.9;margin:8px 0 16px">' + sub + '</p><div class="row sp sm" style="margin-bottom:6px"><span>Kemajuan belajar</span><b>' + pk.pct + '%</b></div><div class="bar"><i style="width:' + pk.pct + '%"></i></div></div>' + kananHero + '</div>';

  var peta = '<section class="card mb"><div class="row sp wrap mb"><div><div class="kicker">' + esc(k.nama) + '</div><h2>' + (sd ? 'Peta Belajarku' : 'Peta Jalur Belajar') + '</h2></div><div class="leg"><span><i style="background:#16a34a"></i>Selesai</span><span><i style="background:var(--pri)"></i>Sedang berjalan</span><span><i style="background:var(--pri-l)"></i>Terkunci</span></div></div>' + Pages.petaJalur(d, pk) + '</section>';

  var dl = K.tenggat(d).slice(0, 4), cDl = '<section class="card"><div class="chead"><span class="ibox amb">' + ico('calendar') + '</span><h2 class="grow">' + (sd ? 'Tugas yang Harus Dikerjakan' : 'Tenggat Terdekat') + '</h2></div>' +
    (dl.length ? dl.map(function (x) { var l = P.dayLabel(x.sisa, x.t.tenggat); return '<div class="lrow" style="' + (x.sisa < 2 ? 'background:var(--warn-bg)' : '') + '"><span class="badge ' + l[1] + '">' + esc(l[0]) + '</span><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s trunc">Pertemuan ' + x.p.urutan + ' · ' + esc(Wkt.fmt(x.t.tenggat)) + '</div></div><a class="btn soft sm" href="#/ruang/' + esc(x.p.id) + '">' + (S.me.role === 'peserta' ? 'Kerjakan' : 'Lihat') + '</a></div>'; }).join('') : Ui.empty('circleCheck', sd ? 'Tidak ada tugas yang harus dikerjakan.' : 'Tidak ada tenggat yang menunggu.')) + '</section>';
  return hero + peta + (std ? Pages.pencapaian(d) : '') + '<div class="g g2 mb">' + cDl + Pages.kartuNilai(d) + '</div>';
};

/** Lencana pencapaian (mode SMP/SMA): dihitung dari data belajar, tanpa data tambahan di server. */
Pages.pencapaian = function (d) {
  var pks = d.kelas.map(function (k) { return K.progKelas(d, k.id); }), tot = pks.reduce(function (s, p) { return s + p.selesai; }, 0);
  var graded = (d.pengumpulan || []).filter(function (c) { return c.status === 'dinilai'; }), tepat = (d.pengumpulan || []).filter(function (c) { return c.status === 'terkumpul' || c.status === 'dinilai'; }).length;
  var L = [['Langkah Pertama', 'Selesaikan 1 pertemuan', tot >= 1, 'play'], ['Setengah Jalan', 'Capai 50% di satu kelas', pks.some(function (p) { return p.pct >= 50; }), 'route'], ['Tuntas!', 'Selesaikan satu kelas penuh', pks.some(function (p) { return p.total && p.pct === 100; }), 'award'], ['Nilai 90+', 'Dapat nilai 90 atau lebih', graded.some(function (c) { return c.nilai >= 90; }), 'star'], ['Tepat Waktu', 'Kumpulkan 3 tugas tepat waktu', tepat >= 3, 'clock']];
  return '<section class="card mb"><div class="chead"><span class="ibox">' + ico('award') + '</span><h2 class="grow">Pencapaianmu</h2><span class="pill">' + L.filter(function (x) { return x[2]; }).length + '/' + L.length + '</span></div><div class="g g3" style="gap:10px">' + L.map(function (x) { return '<div class="ach ' + (x[2] ? '' : 'off') + '"><span class="ibox ' + (x[2] ? 'ok' : '') + '">' + ico(x[3], 18) + '</span><div><div class="b sm">' + x[0] + '</div><div class="sm mute">' + x[1] + '</div></div></div>'; }).join('') + '</div></section>';
};
Pages.kartuNilai = function (d) {
  var sd = K.sd(), nl = K.nilaiTerbaru(d).slice(0, 4);
  return '<section class="card"><div class="chead"><span class="ibox">' + ico('star') + '</span><h2 class="grow">' + (sd ? 'Nilai & Pesan dari Guru' : 'Nilai & Umpan Balik Terbaru') + '</h2>' + (S.me.role === 'peserta' ? '<a class="btn gh sm" href="#/tugas">Semua</a>' : '') + '</div>' +
    (nl.length ? nl.map(function (x) { return '<div class="lrow"><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s pre" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">' + (x.c.umpan_balik ? '“' + esc(x.c.umpan_balik) + '”' : 'Pertemuan ' + (x.p ? x.p.urutan : '')) + '</div></div>' + Pages.gradeChip(x.c) + '</div>'; }).join('') : Ui.empty('star', 'Belum ada nilai.')) + '</section>';
};
Pages.gradeChip = function (c) {
  if (c.status === 'revisi') return '<span class="badge b-amb">Perlu revisi</span>';
  var n = Math.round(c.nilai); return '<span class="grade ' + (n >= 75 ? '' : n >= 60 ? 'mid' : 'low') + '">' + (K.sd() && n >= 90 ? ico('star', 13) + ' ' : '') + n + '/100</span>';
};

/** Peta jalur belajar: simpul per pertemuan (selesai / berjalan / terkunci). */
Pages.petaJalur = function (d, pk) {
  if (!pk.nodes.length) return Ui.empty('route', 'Belum ada pertemuan terbit.');
  var cur = pk.next ? pk.next.id : null;
  return '<div class="pmap">' + pk.nodes.map(function (n) {
    var cls = n.st === 'selesai' ? 'done' : (n.p.id === cur ? 'cur' : (n.st === 'terkunci' || n.st === 'belum_buka') ? 'lock' : ''), ic = n.st === 'selesai' ? 'check' : n.st === 'terkunci' ? 'lock' : n.st === 'belum_buka' ? 'clock' : 'play';
    var lbl = n.st === 'selesai' ? 'Selesai' : n.st === 'terkunci' ? 'Terkunci' : n.st === 'belum_buka' ? 'Dibuka ' + Wkt.pendek(n.p.buka) : (n.p.id === cur ? 'Sedang berjalan' : 'Terbuka');
    var tip = n.st === 'terkunci' ? 'Selesaikan pertemuan prasyarat lebih dulu' : '';
    var rev = (K.ix(d).tugasByPt[n.p.id] || []).some(function (t) { return K.tugasStatus(d, t) === 'revisi'; });
    var el = (n.st === 'terkunci' || n.st === 'belum_buka') ? 'div' : 'a';
    return '<' + el + ' class="pnode ' + cls + '"' + (el === 'a' ? ' href="#/ruang/' + esc(n.p.id) + '"' : '') + (tip ? ' data-tip="' + esc(tip) + '"' : '') + '><div class="circ">' + ico(ic, 22) + '</div><div class="sm ' + (cls === 'done' ? '' : 'mute') + '" style="' + (cls === 'cur' ? 'color:var(--pri);font-weight:600' : cls === 'done' ? 'color:#166534;font-weight:600' : '') + '">Pertemuan ' + n.p.urutan + '</div><div class="b" style="margin:2px 0 8px;line-height:1.3">' + esc(n.p.judul) + '</div><span class="badge ' + (cls === 'done' ? 'b-ok' : cls === 'cur' ? 'b-pri' : 'b-gray') + '">' + esc(lbl) + '</span>' + (rev ? '<div class="mt8"><span class="badge b-amb">' + ico('alert', 12) + ' Perlu revisi</span></div>' : '') + '</' + el + '>';
  }).join('') + '</div>';
};

Acts.dashKelas = function (el) { V.dashKelas = el.value; Ui.render(); };
Acts.dashPer = function (el) { V.dash.per = el.value; Ui.render(); };
Acts.dashSel = function (el) { V.dash.sel = Number(el.value); Ui.render(); };

/* ============ DASHBOARD ORANG TUA ============ */
Pages.dashOrtu = function () {
  var b = S.boot, anak = b.anak || [];
  if (!anak.length) return P.head('Selamat datang, ' + esc(S.me.nama)) + P.pesanKosong('Belum ada anak yang terhubung dengan akun Anda. Hubungi admin untuk menautkan.');
  var d = K.D(), a = d.user, X = K.ix(d);
  var chips = anak.length > 1 ? '<div class="chips mb">' + anak.map(function (x) { return '<button type="button" class="chip ' + (x.user.id === a.id ? 'on' : '') + '" data-act="pilihAnak" data-id="' + esc(x.user.id) + '">' + esc(x.user.nama) + '</button>'; }).join('') + '</div>' : '';
  var kls = d.kelas.map(function (k) { return { k: k, pk: K.progKelas(d, k.id) }; });
  var avg = kls.length ? Math.round(kls.reduce(function (s, x) { return s + x.pk.pct; }, 0) / kls.length) : 0;
  var ringC = '<section class="card"><div class="chead"><span class="ibox">' + ico('target') + '</span><h2 class="grow">Ringkasan Belajar ' + esc(a.nama.split(' ')[0]) + '</h2></div><div class="row gap16 wrap"><div>' + Ui.ring(avg, 120) + '</div><div class="grow col" style="gap:12px">' + (kls.length ? kls.map(function (x) { return '<a href="#/kelas/' + esc(x.k.id) + '" style="display:block" aria-label="Lihat kelas ' + esc(x.k.nama) + '"><div class="row sp sm"><b class="trunc">' + esc(x.k.nama) + '</b><span>' + x.pk.selesai + '/' + x.pk.total + '</span></div>' + Ui.progress(x.pk.pct) + '</a>'; }).join('') : '<span class="mute">Belum terdaftar di kelas.</span>') + '</div></div></section>';
  var dl = K.tenggat(d).slice(0, 5), cDl = '<section class="card"><div class="chead"><span class="ibox amb">' + ico('calendar') + '</span><h2 class="grow">Tenggat Terdekat</h2></div>' + (dl.length ? dl.map(function (x) { var l = P.dayLabel(x.sisa, x.t.tenggat); return '<a class="lrow click" href="#/ruang/' + esc(x.p.id) + '"><span class="badge ' + l[1] + '">' + esc(l[0]) + '</span><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s">' + esc(x.k.nama) + ' · ' + esc(Wkt.fmt(x.t.tenggat)) + '</div></div></a>'; }).join('') : Ui.empty('circleCheck', 'Tidak ada tenggat yang menunggu.')) + '</section>';
  var st = [];
  (d.tugas || []).forEach(function (t) { var p = X.pt[t.pertemuan_id]; st.push({ t: t, p: p, s: K.tugasStatus(d, t) }); });
  var cSt = '<section class="card"><div class="chead"><span class="ibox">' + ico('clipboard') + '</span><h2 class="grow">Status Tugas</h2></div>' + (st.length ? st.slice(0, 8).map(function (x) { return '<a class="lrow click" href="#/ruang/' + esc(x.p ? x.p.id : '') + '"><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s">Pertemuan ' + (x.p ? x.p.urutan : '-') + '</div></div>' + Ui.badge(x.s) + '</a>'; }).join('') : Ui.empty('clipboard', 'Belum ada tugas.')) + '</section>';
  var cNot = Pages.riwayatNotif();
  return P.head(Wkt.salam() + ', ' + esc(S.me.nama), 'Pantau perkembangan belajar anak Anda.') + chips + '<div class="g g2 mb">' + ringC + cDl + '</div><div class="g g2 mb">' + Pages.kartuNilai(d) + cSt + '</div>' + cNot;
};
Acts.pilihAnak = function (el) { S.anakId = el.dataset.id; K.save(); Ui.render(); };
