/** pages-dash.js: Kerangka halaman bersama + dashboard (admin/pengajar, peserta, orang tua). */
window.Pages = {}; window.Acts = {}; window.V = {};
window.P = {
  head: function (judul, sub, kanan) {
    return '<div class="row sp wrap mb" style="gap:16px"><div class="grow"><h1>' + esc(judul) + '</h1>' + (sub ? '<div class="mute">' + sub + '</div>' : '') + '</div>' + (kanan ? '<div class="row wrap gap8">' + kanan + '</div>' : '') + '</div>';
  },
  crumb: function (items) {
    return '<nav class="crumb" aria-label="Navigasi lokasi">' + items.map(function (it, i) {
      var last = i === items.length - 1;
      var sep = i ? '<span class="crumb-sep" aria-hidden="true">' + ico('chevR', 14) + '</span>' : '';
      return sep + (last || !it[1] ? '<span class="crumb-cur" aria-current="page">' + esc(it[0]) + '</span>' : '<a href="' + esc(it[1]) + '">' + esc(it[0]) + '</a>');
    }).join('') + '</nav>';
  },
  ptNav: function (prev, next, mode) {
    if (!prev && !next) return '';
    var pref = mode === 'ruang' ? '#/ruang/' : '#/pertemuan/';
    var item = function (n, dir) {
      if (!n) return '<div></div>';
      var p = n.p, locked = mode === 'ruang' && (n.st === 'terkunci' || n.st === 'belum_buka');
      var lbl = dir === 'prev' ? 'Pertemuan sebelumnya' : 'Pertemuan berikutnya';
      var sub = locked ? (n.st === 'terkunci' ? 'Terkunci (selesaikan prasyarat)' : 'Dibuka ' + Wkt.pendek(p.buka)) : ('Pertemuan ' + p.urutan + ': ' + p.judul);
      var ic = locked ? ico(n.st === 'terkunci' ? 'lock' : 'clock', 18) : ico(dir === 'prev' ? 'arrowL' : 'arrowR', 18);
      var body = (dir === 'prev' ? '<span class="pt-nav-ic">' + ic + '</span>' : '') +
        '<div class="grow" style="min-width:0"><div class="pt-nav-lbl">' + lbl + '</div><div class="pt-nav-ttl trunc">' + esc(sub) + '</div></div>' +
        (dir === 'next' ? '<span class="pt-nav-ic">' + ic + '</span>' : '');
      return locked
        ? '<div class="pt-nav-btn ' + dir + ' is-lock" aria-disabled="true">' + body + '</div>'
        : '<a class="pt-nav-btn ' + dir + '" href="' + pref + esc(p.id) + '">' + body + '</a>';
    };
    return '<nav class="pt-nav mt16" aria-label="Navigasi antar pertemuan">' + item(prev, 'prev') + item(next, 'next') + '</nav>';
  },
  card: function (judul, icon, body, kanan, cls) {
    return '<section class="card ' + (cls || '') + '"><div class="chead"><span class="ibox">' + ico(icon || 'info') + '</span><h2 class="grow">' + esc(judul) + '</h2>' + (kanan || '') + '</div>' + body + '</section>';
  },
  stat: function (icon, label, num, a, b, tone) {
    var ib = tone === 'warn' ? ' amb' : tone === 'good' ? ' ok' : tone === 'teal' ? ' teal' : tone === 'vio' ? ' vio' : '';
    return '<div class="card stat' + (tone ? ' ' + tone : '') + '"><div class="top2"><div class="grow"><div class="mute sm b">' + esc(label) + '</div><div class="num">' + esc(num) + '</div></div><span class="ibox' + ib + '">' + ico(icon) + '</span></div><div class="foot"><span>' + esc(a[0]) + ': <b>' + esc(a[1]) + '</b></span>' + (b ? '<span>' + esc(b[0]) + ': <b class="' + (b[2] || '') + '">' + esc(b[1]) + '</b></span>' : '') + '</div></div>';
  },
  /** Kartu KPI bergaya referensi: kotak ikon pastel di kiri, angka & sub-label berwarna di kanan. */
  kpi: function (tone, icon, label, num, sub, href) {
    var tag = href ? 'a href="' + esc(href) + '"' : 'div', end = href ? '</a>' : '</div>';
    return '<' + tag + ' class="kpi kpi-' + tone + '"><span class="kpi-ic">' + ico(icon, 22) + '</span><div class="kpi-body"><div class="kpi-lbl">' + esc(label) + '</div><div class="kpi-num">' + esc(num) + '</div><div class="kpi-sub">' + esc(sub) + '</div></div>' + end;
  },
  /** Ilustrasi vektor akademik ringkas (tumpukan buku & tunas tanaman) untuk banner sapaan. */
  bannerArt: function () {
    return '<svg class="db-art" viewBox="0 0 260 116" width="260" height="116" fill="none" aria-hidden="true">' +
      '<ellipse cx="146" cy="103" rx="92" ry="7" fill="currentColor" opacity=".08"/>' +
      /* Pot & tanaman tunas */
      '<path d="M74 72c-12-8-16-22-9-30 11 1 20 11 20 26" fill="#22c55e"/>' +
      '<path d="M84 70c10-12 10-28 1-35-10 4-15 16-11 33" fill="#16a34a"/>' +
      '<path d="M81 71c9-4 17-12 17-20-9-1-17 5-19 18" fill="#4ade80"/>' +
      '<rect x="65" y="70" width="32" height="7" rx="3" fill="#e2e8f0"/>' +
      '<path d="M68 77h26l-3 24a4 4 0 0 1-4 3H75a4 4 0 0 1-4-3l-3-24z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>' +
      /* Tumpukan 3 buku akademik */
      '<rect x="112" y="81" width="114" height="20" rx="5" fill="#1d4ed8"/>' +
      '<rect x="118" y="85" width="96" height="12" rx="2" fill="#eff6ff"/>' +
      '<rect x="112" y="81" width="16" height="20" rx="4" fill="#1e3a8a"/>' +
      '<rect x="122" y="61" width="108" height="20" rx="5" fill="#f59e0b"/>' +
      '<rect x="128" y="65" width="90" height="12" rx="2" fill="#fffbeb"/>' +
      '<rect x="122" y="61" width="16" height="20" rx="4" fill="#d97706"/>' +
      '<rect x="132" y="41" width="98" height="20" rx="5" fill="#2563eb"/>' +
      '<rect x="138" y="45" width="80" height="12" rx="2" fill="#dbeafe"/>' +
      '<rect x="132" y="41" width="16" height="20" rx="4" fill="#1d4ed8"/>' +
      /* Aksen kecil awan / burung */
      '<path d="M226 30c3-3 6-3 8 0 2-3 5-3 8 0" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>' +
      '<path d="M210 22c2-2 4-2 6 0 2-2 4-2 6 0" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>' +
    '</svg>';
  },
  warna: { biru: ['#dbeafe', '#1d4ed8'], hijau: ['#dcfce7', '#15803d'], oranye: ['#fef3c7', '#b45309'], ungu: ['#ede9fe', '#6d28d9'] },
  kelasIkon: function (k) { var w = P.warna[k.warna] || P.warna.biru; return '<span class="ibox" style="background:' + w[0] + ';color:' + w[1] + ';border-color:transparent">' + ico('school') + '</span>'; },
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
  var b = S.boot, st = b.stats, adm = S.me.role === 'admin';
  if (adm) NT.muatRingkas();

  /* 1. Banner sapaan */
  var banner = '<section class="dash-banner mb"><div class="db-text"><div class="db-greet">' + Wkt.salam() + ',</div><h1>' + esc(S.me.nama) + '!</h1><p class="db-sub">' + (adm ? 'Pantau progres kelas, aktivitas peserta, dan performa lembaga hari ini.' : 'Pantau progres kelas, antrean penilaian, dan keaktifan peserta Anda.') + '</p></div>' + P.bannerArt() + '</section>';

  /* 1b. Checklist onboarding 4 langkah (khusus Admin saat lembaga baru mulai; otomatis hilang jika 4/4 selesai) */
  var onboard = '';
  if (adm) {
    var hasPgj = (b.users || []).some(function (u) { return u.role === 'pengajar' && u.status === 'aktif'; });
    var hasPst = st.peserta.total > 0;
    var hasKls = st.kelas.total > 0;
    var hasPt = st.pertemuan.terbit > 0;
    var steps = [
      { done: hasPgj, t: 'Tambah Pengajar', s: 'Buat akun pengajar agar dapat mengampu kelas.', href: '#/pengguna', cta: 'Kelola Pengguna' },
      { done: hasPst, t: 'Tambah Peserta', s: 'Daftarkan peserta secara satuan atau impor CSV.', href: '#/pengguna', cta: 'Tambah Peserta' },
      { done: hasKls, t: 'Buat Kelas Pertama', s: 'Tentukan jenjang, pengajar, dan masukkan peserta.', href: '#/kelas', cta: 'Buat Kelas' },
      { done: hasPt, t: 'Terbitkan Pertemuan', s: 'Susun materi live dan tugas lalu ubah status menjadi Terbit.', href: hasKls ? '#/kelas/' + b.kelas[0].id : '#/kelas', cta: 'Atur Pertemuan' }
    ];
    var doneN = steps.filter(function (s) { return s.done; }).length;
    if (doneN < steps.length) {
      var pctOn = Math.round(doneN / steps.length * 100);
      onboard = '<section class="card d-card ob-card mb">' +
        '<div class="d-head"><div><div class="kicker">Panduan Mulai Cepat</div><h2>Siapkan Lembaga dalam 4 Langkah</h2></div><span class="badge b-pri">' + doneN + ' / ' + steps.length + ' selesai</span></div>' +
        '<div class="mb" style="margin-bottom:14px">' + Ui.progress(pctOn, false) + '</div>' +
        '<div class="ob-grid">' + steps.map(function (s, i) {
          return '<a class="ob-step' + (s.done ? ' is-done' : '') + '" href="' + esc(s.href) + '">' +
            '<span class="ob-num">' + (s.done ? ico('check', 15) : (i + 1)) + '</span>' +
            '<div class="grow" style="min-width:0"><div class="b sm">' + esc(s.t) + '</div><div class="sm mute">' + esc(s.s) + '</div></div>' +
            (s.done ? '<span class="badge b-ok">Selesai</span>' : '<span class="ob-go">' + ico('chevR', 16) + '</span>') +
          '</a>';
        }).join('') + '</div></section>';
    }
  }

  /* 2. Strip 5 KPI pastel (mengikuti ritme referensi) */
  var kartu = '<div class="kpi-grid mb">' +
    P.kpi('blue', 'school', 'Total Kelas', st.kelas.total, st.kelas.aktif + ' aktif · ' + st.kelas.akan_datang + ' akan datang', '#/kelas') +
    P.kpi('green', 'video', 'Pertemuan', st.pertemuan.total, st.pertemuan.terbit + ' terbit · ' + st.pertemuan.terjadwal + ' terjadwal', '#/pertemuan') +
    P.kpi('purple', 'users', 'Total Peserta', st.peserta.total, st.peserta.aktif + ' aktif · ' + st.peserta.baru + ' baru', adm ? '#/pengguna' : '#/laporan') +
    P.kpi('amber', 'clipboard', 'Menunggu Nilai', b.antreanNilai.length, b.antreanNilai.length ? 'Perlu diperiksa' : 'Semua dinilai', '#/penilaian') +
    P.kpi('rose', 'alert', 'Peserta Pasif', b.pasif.length, b.pasif.length ? 'Perlu diingatkan' : 'Semua aktif', '#/laporan') +
  '</div>';

  /* 3. Baris tengah: Tugas Menunggu Penilaian (kiri, tabel rapi) + Peserta Pasif (kanan, gaya Notice Board) */
  var antreBody = b.antreanNilai.length ? '<div class="tw"><table class="tbl d-tbl"><thead><tr><th>Peserta</th><th>Tugas</th><th class="hide-m">Kelas</th><th class="hide-m">Dikirim</th><th></th></tr></thead><tbody>' + b.antreanNilai.slice(0, 6).map(function (a) {
    return '<tr class="click" data-href="#/penilaian/' + esc(a.id) + '"><td><div class="row gap8">' + Ui.avatar(a.peserta_nama, 's') + '<span class="b trunc">' + esc(a.peserta_nama) + '</span></div></td><td class="trunc" style="max-width:210px">' + esc(a.tugas_judul) + '</td><td class="hide-m sm mute trunc">' + esc(a.kelas_nama) + '</td><td class="hide-m sm mute">' + esc(Wkt.rel(a.waktu)) + '</td><td class="tr"><a class="btn soft sm" href="#/penilaian/' + esc(a.id) + '">Nilai</a></td></tr>';
  }).join('') + '</tbody></table></div>' : Ui.empty('circleCheck', 'Semua tugas sudah dinilai.');
  var cAntre = '<section class="card d-card"><div class="d-head"><h2>Tugas Menunggu Penilaian</h2><a class="d-link" href="#/penilaian">Lihat semua</a></div>' + antreBody + '</section>';

  var pasBody = b.pasif.length ? '<div class="col" style="gap:10px">' + b.pasif.slice(0, 4).map(function (p) {
    return '<div class="notice-row"><span class="n-ic">' + ico('bell', 18) + '</span><div class="grow" style="min-width:0"><div class="b trunc">' + esc(p.nama) + '</div><div class="sm mute">' + (p.terakhir ? 'Terakhir aktif ' + esc(Wkt.rel(p.terakhir)) : 'Belum pernah membuka materi') + '</div><div class="n-meta">' + (p.hari > 999 ? 'Belum mulai' : p.hari + ' hari tidak aktif') + '</div></div><button class="btn soft sm" data-act="ingatkan" data-id="' + esc(p.peserta_id) + '" aria-label="Ingatkan ' + esc(p.nama) + '">Ingatkan</button></div>';
  }).join('') + '</div>' : Ui.empty('circleCheck', 'Tidak ada peserta pasif saat ini.');
  var cPas = '<section class="card d-card"><div class="d-head"><h2>Peserta Pasif</h2><div class="row gap8">' + (b.pasif.length > 1 ? '<button class="d-link" data-act="ingatkan" data-ids="' + b.pasif.map(function (p) { return esc(p.peserta_id); }).join(',') + '">Ingatkan semua</button>' : '') + '<a class="d-link" href="#/laporan">Laporan</a></div></div>' + pasBody + '</section>';

  /* 4. Baris analitik (grafik area & batang dipertahankan penuh) */
  V.dash = V.dash || { per: 'tahun', sel: 6 };
  var ak = b.aktivitas, per = V.dash.per, lb, sa, sb2, nA, nB;
  if (per === 'hari30') { lb = ak.harian.keys.map(function (k) { return Wkt.pendek(k + ' 00:00:00'); }); sa = ak.harian.ini; sb2 = ak.harian.lalu; nA = '30 hari terakhir'; nB = '30 hari sebelumnya'; }
  else if (per === 'enam') { lb = ak.enam.keys.map(Wkt.blnLabel); sa = ak.enam.ini; sb2 = ak.enam.lalu; nA = '6 bulan terakhir'; nB = '6 bulan sebelumnya'; }
  else { lb = Wkt.bln; sa = ak.ini; sb2 = ak.lalu; nA = 'Tahun ' + ak.tahun; nB = 'Tahun ' + (ak.tahun - 1); }
  var jum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, tA = jum(sa), tB = jum(sb2), pers = tB ? Math.round((tA - tB) / tB * 100) : null;
  var trend = pers == null ? '' : '<span class="trend ' + (pers < 0 ? 'dn' : '') + '">' + (pers >= 0 ? '+' : '') + pers + '% dari periode sebelumnya</span>';
  var area = '<section class="card d-card"><div class="d-head"><div><h2>Keaktifan Peserta</h2><div class="row gap8 wrap" style="margin-top:4px"><span class="kpi-num" style="font-size:24px">' + tA.toLocaleString('id-ID') + '</span>' + trend + '</div></div><select class="sel sm" data-ch="dashPer" aria-label="Periode grafik keaktifan">' + Ui.opt([['tahun', 'Tahun ini'], ['enam', '6 bulan terakhir'], ['hari30', '30 hari terakhir']], 0, 1, per) + '</select></div>' +
    (tA || tB ? Ui.areaChart({ labels: lb, a: sa, b: sb2, nameA: nA, nameB: nB, every: per === 'hari30' ? 5 : 1, aria: 'Keaktifan peserta: ' + nA }) +
      '<div class="leg mt8"><span><i style="background:var(--pri)"></i>' + esc(nA) + '</span><span><i style="background:var(--amb)"></i>' + esc(nB) + '</span><span class="mute">Progres belajar + pengumpulan tugas</span></div>' : Ui.empty('chart', 'Belum ada aktivitas belajar pada periode ini.')) + '</section>';

  var sb = b.selesaiBulanan.slice(-V.dash.sel), bar = '<section class="card d-card"><div class="d-head"><h2>Penyelesaian Pertemuan</h2><select class="sel sm" data-ch="dashSel" aria-label="Rentang grafik penyelesaian">' + Ui.opt([[3, '3 bulan'], [6, '6 bulan'], [12, '12 bulan']], 0, 1, V.dash.sel) + '</select></div>' +
    (sb.some(function (x) { return x.total; }) ? Ui.barChart({ aria: 'Penyelesaian pertemuan per bulan', items: sb.map(function (x) { return { label: Wkt.blnLabel(x.bulan), pct: x.persen, tip: '<b>' + Wkt.blnLabel(x.bulan) + '</b><br>Selesai: <b>' + x.persen + '%</b> (' + x.selesai + '/' + x.total + ')' }; }) }) : Ui.empty('target', 'Belum ada data penyelesaian.')) + '</section>';

  /* 5. Baris bawah 3 kolom (Kelas & Top Penyelesaian | Akses Cepat 6 ubin | Ringkasan Kelas Donut) */
  var best = b.kelas.slice().filter(function (k) { return (b.ringkas[k.id] || {}).pertemuan; }).sort(function (a, c) { return b.ringkas[c.id].pct - b.ringkas[a.id].pct; }).slice(0, 6);
  var klsList = best.length ? best : b.kelas.slice().sort(function (a, c) { return (b.ringkas[c.id] ? b.ringkas[c.id].anggota : 0) - (b.ringkas[a.id] ? b.ringkas[a.id].anggota : 0); }).slice(0, 5);
  var cTop = '<section class="card d-card"><div class="d-head"><h2>' + (best.length ? 'Top Penyelesaian Kelas' : 'Kelas Teratas') + '</h2><a class="d-link" href="#/kelas">Lihat semua</a></div><div class="col" style="gap:8px;max-height:260px;overflow:auto">' +
    (klsList.length ? klsList.map(function (k, i) {
      var r = b.ringkas[k.id] || {}, pct = r.pct || 0;
      return '<a class="rank-row" href="#/kelas/' + esc(k.id) + '"><span class="rank' + (i < 3 ? ' top' : '') + '">' + String(i + 1).padStart(2, '0') + '</span><div class="grow" style="min-width:0"><div class="row sp sm"><span class="b trunc">' + esc(k.nama) + '</span><b>' + (best.length ? pct + '%' : (r.anggota || 0) + ' pst') + '</b></div>' + (best.length ? '<div class="bar' + (pct >= 80 ? ' ok' : '') + '" style="height:5px;margin-top:4px"><i style="width:' + pct + '%"></i></div>' : '<div class="sm mute">' + (r.pertemuan || 0) + ' pertemuan terbit</div>') + '</div></a>';
    }).join('') : Ui.empty('school', 'Belum ada kelas.', '<div class="mt8"><a class="btn sm" href="#/kelas">Buat kelas</a></div>')) + '</div></section>';

  var qaItems = adm
    ? [['#/kelas', 'school', 'Kelas', 'blue'], ['#/jalur', 'route', 'Jalur Belajar', 'green'], ['#/pertemuan', 'video', 'Materi', 'purple'], ['#/penilaian', 'clipboard', 'Penilaian', 'amber'], ['#/pengguna', 'users', 'Pengguna', 'sky'], ['#/notifikasi', 'bell', 'Notifikasi', 'rose']]
    : [['#/kelas', 'school', 'Kelas', 'blue'], ['#/jalur', 'route', 'Jalur Belajar', 'green'], ['#/pertemuan', 'video', 'Materi', 'purple'], ['#/penilaian', 'clipboard', 'Penilaian', 'amber'], ['#/laporan', 'chart', 'Laporan', 'sky'], ['#/profil', 'user', 'Profil', 'rose']];
  var cQa = '<section class="card d-card"><div class="d-head"><h2>Akses Cepat</h2></div><div class="qa-grid">' + qaItems.map(function (q) {
    return '<a class="qa-tile qa-' + q[3] + '" href="' + q[0] + '"><span class="qa-ic">' + ico(q[1], 22) + '</span><span>' + esc(q[2]) + '</span></a>';
  }).join('') + '</div></section>';

  var cnt = { aktif: 0, selesai: 0, akan_datang: 0, draf: 0, arsip: 0 }; b.kelas.forEach(function (k) { cnt[k.status] = (cnt[k.status] || 0) + 1; });
  var segs = [['Aktif', cnt.aktif, '#2563eb'], ['Selesai', cnt.selesai, '#16a34a'], ['Akan datang', cnt.akan_datang, '#f59e0b'], ['Draf', cnt.draf, '#a855f7'], ['Arsip', cnt.arsip, '#94a3b8']];
  var cDon = '<section class="card d-card"><div class="d-head"><h2>Ringkasan Kelas</h2><a class="d-link" href="#/kelas">Detail</a></div><div class="row gap16 wrap" style="align-items:center"><div>' + Ui.donut(segs.map(function (g) { return { v: g[1], c: g[2] }; }), b.kelas.length, 'Kelas') + '</div><div class="col grow" style="gap:9px">' + segs.map(function (g) { return '<div class="row sp sm"><span class="leg"><span><i style="background:' + g[2] + '"></i>' + g[0] + '</span></span><b>' + g[1] + '</b></div>'; }).join('') + '</div></div></section>';

  return banner + onboard + kartu + '<div class="g g75 mb">' + cAntre + cPas + '</div><div class="g g21 mb">' + area + bar + '</div><div class="g g3 mb">' + cTop + cQa + cDon + '</div>' + (adm ? '<div class="mb">' + Pages.kartuNotif() + '</div>' : '');
};

/* ============ DASHBOARD PESERTA ============ */
Pages.dashPeserta = function () {
  var d = K.D(), X = K.ix(d), sd = K.sd(), nama = S.me.nama.split(' ')[0];
  if (!d.kelas.length) return '<section class="dash-banner mb"><div class="db-text"><div class="db-greet">' + Wkt.salam() + ',</div><h1>' + esc(nama) + '!</h1><p class="db-sub">Kamu belum terdaftar di kelas mana pun. Hubungi pengajar atau admin untuk bergabung.</p></div>' + P.bannerArt() + '</section>';
  var kid = V.dashKelas && X.kelas[V.dashKelas] ? V.dashKelas : (d.kelas.find(function (k) { return K.progKelas(d, k.id).next; }) || d.kelas[0]).id; V.dashKelas = kid;
  var k = X.kelas[kid], pk = K.progKelas(d, kid), nx = pk.next;
  var pilih = d.kelas.length > 1 ? '<select class="sel sm" data-ch="dashKelas" aria-label="Pilih kelas">' + Ui.opt(d.kelas, 'id', 'nama', kid) + '</select>' : '';
  var mode = K.mode(), std = mode === 'standar', dew = mode === 'dewasa';
  var sub = sd ? 'Kamu sudah menyelesaikan <b>' + pk.selesai + ' dari ' + pk.total + '</b> pertemuan di kelas ' + esc(k.nama) + '.' : 'Anda telah menyelesaikan <b>' + pk.selesai + ' dari ' + pk.total + '</b> pertemuan (' + pk.pct + '%) di kelas <b>' + esc(k.nama) + '</b>.';

  var banner = '<section class="dash-banner mb"><div class="db-text"><div class="row gap8 wrap" style="margin-bottom:6px"><span class="badge b-pri">' + esc(k.nama) + '</span>' + pilih + '</div><div class="db-greet">' + Wkt.salam() + ',</div><h1>' + esc(S.me.nama) + '!</h1><p class="db-sub">' + sub + '</p><div style="max-width:360px;margin-top:12px">' + Ui.progress(pk.pct, pk.pct === 100) + '</div></div>' + P.bannerArt() + '</section>';

  /* Strip KPI ringkas peserta */
  var allTugas = d.tugas || [], kumpulN = allTugas.filter(function (t) { return !!K.kmpTerakhir(d, t.id); }).length;
  var dinilaiList = (d.pengumpulan || []).filter(function (c) { return c.status === 'dinilai'; });
  var avgNilai = dinilaiList.length ? Math.round(dinilaiList.reduce(function (s, c) { return s + Number(c.nilai || 0); }, 0) / dinilaiList.length) : '-';
  var dlAll = K.tenggat(d);
  var kpi = '<div class="kpi-grid kpi-4 mb">' +
    P.kpi('blue', 'school', 'Kelas Diikuti', d.kelas.length, 'Aktif diikuti', '#/kelas') +
    P.kpi('green', 'circleCheck', 'Progres Kelas', pk.pct + '%', pk.selesai + ' dari ' + pk.total + ' pertemuan', '#/kelas/' + k.id) +
    P.kpi('purple', 'clipboard', 'Tugas Dikumpul', kumpulN + '/' + allTugas.length, dlAll.length ? dlAll.length + ' menunggu' : 'Semua terkumpul', '#/tugas') +
    P.kpi('amber', 'award', 'Rata-rata Nilai', avgNilai === '-' ? '-' : avgNilai + '/100', dinilaiList.length ? dinilaiList.length + ' tugas dinilai' : 'Belum ada nilai', '#/tugas') +
  '</div>';

  /* Langkah berikutnya */
  var nextCard;
  if (nx) {
    nextCard = '<section class="card d-card mb"><div class="d-head"><div class="row gap8 wrap"><span class="badge b-pri">' + (sd ? 'Ayo mulai' : std ? 'Selanjutnya' : 'Langkah berikutnya') + '</span><h2>Pertemuan ' + nx.urutan + ': ' + esc(nx.judul) + '</h2></div><a class="btn sm" href="#/ruang/' + esc(nx.id) + '">' + (sd ? 'Ayo belajar' : 'Lanjutkan') + ' ' + ico('arrowR', 15) + '</a></div><p class="mute sm pre">' + esc(nx.deskripsi || 'Pelajari materi dan kerjakan tugas pada pertemuan ini.') + '</p><div class="row gap8 mt16">' + Ui.avatar(k.pengajar_nama || '?', 's') + '<div><div class="b sm">' + esc(k.pengajar_nama || '-') + '</div><div class="sm mute">Pengajar</div></div></div></section>';
  } else {
    var selesaiSemua = pk.total && pk.selesai === pk.total;
    nextCard = '<section class="card d-card mb tc" style="padding:28px 20px">' + ico(selesaiSemua ? 'award' : 'clock', 36, '') + '<h3 style="margin:8px 0 4px">' + (selesaiSemua ? (sd ? 'Hebat! Semua selesai' : 'Semua pertemuan selesai') : 'Belum ada pertemuan terbuka') + '</h3><p class="mute sm">' + (selesaiSemua ? 'Pantau nilai dan umpan balik Anda di bawah.' : 'Pertemuan berikutnya akan terbuka sesuai jadwal atau setelah prasyarat selesai.') + '</p></section>';
  }

  var peta = '<section class="card d-card mb"><div class="d-head"><div><div class="kicker">' + esc(k.nama) + '</div><h2>' + (sd ? 'Peta Belajarku' : 'Peta Jalur Belajar') + '</h2></div><div class="leg"><span><i style="background:#16a34a"></i>Selesai</span><span><i style="background:var(--pri)"></i>Sedang berjalan</span><span><i style="background:var(--pri-l)"></i>Terkunci</span></div></div>' + Pages.petaJalur(d, pk) + '</section>';

  var dl = dlAll.slice(0, 4), cDl = '<section class="card d-card"><div class="d-head"><h2>' + (sd ? 'Tugas yang Harus Dikerjakan' : 'Tenggat Terdekat') + '</h2><a class="d-link" href="#/tugas">Lihat semua</a></div>' +
    (dl.length ? dl.map(function (x) { var l = P.dayLabel(x.sisa, x.t.tenggat); return '<div class="lrow" style="' + (x.sisa < 2 ? 'background:var(--warn-bg)' : '') + '"><span class="badge ' + l[1] + '">' + esc(l[0]) + '</span><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s trunc">Pertemuan ' + x.p.urutan + ' · ' + esc(Wkt.fmt(x.t.tenggat)) + '</div></div><a class="btn soft sm" href="#/ruang/' + esc(x.p.id) + '">' + (S.me.role === 'peserta' ? 'Kerjakan' : 'Lihat') + '</a></div>'; }).join('') : Ui.empty('circleCheck', sd ? 'Tidak ada tugas yang harus dikerjakan.' : 'Tidak ada tenggat yang menunggu.')) + '</section>';

  return banner + kpi + nextCard + peta + (std ? Pages.pencapaian(d) : '') + '<div class="g g2 mb">' + cDl + Pages.kartuNilai(d) + '</div>';
};

/** Lencana pencapaian (mode SMP/SMA): dihitung dari data belajar, tanpa data tambahan di server. */
Pages.pencapaian = function (d) {
  var pks = d.kelas.map(function (k) { return K.progKelas(d, k.id); }), tot = pks.reduce(function (s, p) { return s + p.selesai; }, 0);
  var graded = (d.pengumpulan || []).filter(function (c) { return c.status === 'dinilai'; }), tepat = (d.pengumpulan || []).filter(function (c) { return c.status === 'terkumpul' || c.status === 'dinilai'; }).length;
  var L = [['Langkah Pertama', 'Selesaikan 1 pertemuan', tot >= 1, 'play'], ['Setengah Jalan', 'Capai 50% di satu kelas', pks.some(function (p) { return p.pct >= 50; }), 'route'], ['Tuntas!', 'Selesaikan satu kelas penuh', pks.some(function (p) { return p.total && p.pct === 100; }), 'award'], ['Nilai 90+', 'Dapat nilai 90 atau lebih', graded.some(function (c) { return c.nilai >= 90; }), 'star'], ['Tepat Waktu', 'Kumpulkan 3 tugas tepat waktu', tepat >= 3, 'clock']];
  return '<section class="card d-card mb"><div class="d-head"><h2>Pencapaianmu</h2><span class="pill">' + L.filter(function (x) { return x[2]; }).length + '/' + L.length + '</span></div><div class="g g3" style="gap:10px">' + L.map(function (x) { return '<div class="ach ' + (x[2] ? '' : 'off') + '"><span class="ibox ' + (x[2] ? 'ok' : '') + '">' + ico(x[3], 18) + '</span><div><div class="b sm">' + x[0] + '</div><div class="sm mute">' + x[1] + '</div></div></div>'; }).join('') + '</div></section>';
};
Pages.kartuNilai = function (d) {
  var sd = K.sd(), nl = K.nilaiTerbaru(d).slice(0, 4);
  return '<section class="card d-card"><div class="d-head"><h2>' + (sd ? 'Nilai & Pesan dari Guru' : 'Nilai & Umpan Balik Terbaru') + '</h2>' + (S.me.role === 'peserta' ? '<a class="d-link" href="#/tugas">Lihat semua</a>' : '') + '</div>' +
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
  if (!anak.length) return '<section class="dash-banner mb"><div class="db-text"><div class="db-greet">' + Wkt.salam() + ',</div><h1>' + esc(S.me.nama) + '!</h1><p class="db-sub">Belum ada anak yang terhubung dengan akun Anda. Hubungi admin untuk menautkan.</p></div>' + P.bannerArt() + '</section>';
  var d = K.D(), a = d.user, X = K.ix(d);
  var chips = anak.length > 1 ? '<div class="chips mb">' + anak.map(function (x) { return '<button type="button" class="chip ' + (x.user.id === a.id ? 'on' : '') + '" data-act="pilihAnak" data-id="' + esc(x.user.id) + '">' + esc(x.user.nama) + '</button>'; }).join('') + '</div>' : '';
  var kls = d.kelas.map(function (k) { return { k: k, pk: K.progKelas(d, k.id) }; });
  var avg = kls.length ? Math.round(kls.reduce(function (s, x) { return s + x.pk.pct; }, 0) / kls.length) : 0;
  var banner = '<section class="dash-banner mb"><div class="db-text"><div class="db-greet">' + Wkt.salam() + ',</div><h1>' + esc(S.me.nama) + '!</h1><p class="db-sub">Pantau perkembangan belajar, tenggat tugas, dan nilai <b>' + esc(a.nama) + '</b>.</p></div>' + P.bannerArt() + '</section>';
  var ringC = '<section class="card d-card"><div class="d-head"><h2>Ringkasan Belajar ' + esc(a.nama.split(' ')[0]) + '</h2><a class="d-link" href="#/kelas">Lihat kelas</a></div><div class="row gap16 wrap"><div>' + Ui.ring(avg, 120) + '</div><div class="grow col" style="gap:12px">' + (kls.length ? kls.map(function (x) { return '<a href="#/kelas/' + esc(x.k.id) + '" style="display:block" aria-label="Lihat kelas ' + esc(x.k.nama) + '"><div class="row sp sm"><b class="trunc">' + esc(x.k.nama) + '</b><span>' + x.pk.selesai + '/' + x.pk.total + '</span></div>' + Ui.progress(x.pk.pct) + '</a>'; }).join('') : '<span class="mute">Belum terdaftar di kelas.</span>') + '</div></div></section>';
  var dl = K.tenggat(d).slice(0, 5), cDl = '<section class="card d-card"><div class="d-head"><h2>Tenggat Terdekat</h2><a class="d-link" href="#/tugas">Semua tugas</a></div>' + (dl.length ? dl.map(function (x) { var l = P.dayLabel(x.sisa, x.t.tenggat); return '<a class="lrow click" href="#/ruang/' + esc(x.p.id) + '"><span class="badge ' + l[1] + '">' + esc(l[0]) + '</span><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s">' + esc(x.k.nama) + ' · ' + esc(Wkt.fmt(x.t.tenggat)) + '</div></div></a>'; }).join('') : Ui.empty('circleCheck', 'Tidak ada tenggat yang menunggu.')) + '</section>';
  var st = [];
  (d.tugas || []).forEach(function (t) { var p = X.pt[t.pertemuan_id]; st.push({ t: t, p: p, s: K.tugasStatus(d, t) }); });
  var cSt = '<section class="card d-card"><div class="d-head"><h2>Status Tugas</h2><a class="d-link" href="#/tugas">Lihat semua</a></div>' + (st.length ? st.slice(0, 8).map(function (x) { return '<a class="lrow click" href="#/ruang/' + esc(x.p ? x.p.id : '') + '"><div class="grow"><div class="t trunc">' + esc(x.t.judul) + '</div><div class="s">Pertemuan ' + (x.p ? x.p.urutan : '-') + '</div></div>' + Ui.badge(x.s) + '</a>'; }).join('') : Ui.empty('clipboard', 'Belum ada tugas.')) + '</section>';
  var cNot = Pages.riwayatNotif();
  return banner + chips + '<div class="g g2 mb">' + ringC + cDl + '</div><div class="g g2 mb">' + Pages.kartuNilai(d) + cSt + '</div>' + cNot;
};
Acts.pilihAnak = function (el) { S.anakId = el.dataset.id; K.save(); Ui.render(); };
