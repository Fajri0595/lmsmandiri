/** pages-notif.js — Notifikasi WhatsApp + Email CRM: Alur & Template, Blast WhatsApp, Log & Antrean, Kontak (CRM), Konfigurasi. Admin. */
var NT = { cfg: null, log: null, kontak: null, blasts: null, aud: null, ringkas: null, riwayat: null, timer: null };
NT.reset = function () { NT.dev = null; NT.cfg = NT.log = NT.kontak = NT.blasts = NT.aud = NT.ringkas = NT.riwayat = null; NT.riwayatReq = 0; NT.logKey = NT.kontakKey = ''; clearInterval(NT.timer); NT.timer = null; NT.draf = {}; V.nt = { log: { status: '', kanal: '', event: '', cari: '', halaman: 1 }, kontak: { cari: '', role: '', jenjang_id: '', statusWA: '', optOut: '', masalah: '', halaman: 1 }, sel: {}, bl: { role: 'peserta', jenjang_id: '', kelas_id: '', statusWA: '', ids: {}, judul: '', pesan: '', batch: 20, jeda: '5' }, lastTab: '' }; };
NT.reset();
var NT_TAB = [['pengumuman', 'Pengumuman Pop-up', 'bell'], ['alur', 'Alur & Template', 'route'], ['blast', 'Blast WhatsApp', 'send'], ['log', 'Log & Antrean', 'filetext'], ['kontak', 'Kontak (CRM)', 'users'], ['konfigurasi', 'Konfigurasi', 'settings']];
NT.sw = function (on, act, extra, label) { return '<button type="button" class="sw ' + (on ? 'on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label || 'Saklar') + '" data-act="' + act + '" ' + (extra || '') + '></button>'; };
NT.seg = function (opts, val, act, extra) { return '<div class="tabs" role="group">' + opts.map(function (o) { return '<button type="button" class="' + (String(val) === String(o) ? 'on' : '') + '" aria-pressed="' + (String(val) === String(o)) + '" data-act="' + act + '" data-v="' + o + '" ' + (extra || '') + '>' + o + '</button>'; }).join('') + '</div>'; };
NT.sample = function () { var c = NT.cfg || {}; return { nama: 'Aisyah', peserta: 'Aisyah Putri', untuk: 'kamu', kelas: 'Matematika Kelas 4', pertemuan: 'Mengenal Pecahan', tugas: 'Tugas 1', tenggat: '30 Nov 2026, 23:59 WIB', nilai: '88/100', status: 'sudah dinilai', catatan: 'Catatan pengajar: Bagus sekali!', hari: 'besok', link: c.appUrl || 'https://situs-anda.github.io/lms', app: K.namaApp(), institusi: K.app().INSTANSI || K.namaApp() }; };
NT.render = function (teks) { var v = NT.sample(); return String(teks || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? m : v[k]; }); };
NT.wa = function (teks) { return esc(NT.render(teks)).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); };
NT.gelembung = function (teks) { return '<div class="wa-bubble">' + NT.wa(teks) + '<div class="sm wa-time tr">09.30 ✓✓</div></div>'; };
NT.muat = async function (kunci, aksi, data, force) {
  var ck = 'nt_' + kunci, cached = K.cache && K.cache.get(ck);
  if (!NT[kunci] && cached && cached.d) NT[kunci] = cached.d;
  if (NT[kunci] && !force && K.cache && K.cache.fresh(ck, 60000)) return;
  var prevH = NT[kunci] ? K.hash(JSON.stringify(NT[kunci])) : '';
  var r = await Api.call(aksi, data || {});
  if (r.success) {
    NT[kunci] = r.data;
    var nextH = K.cache ? K.cache.set(ck, r.data, S.boot && S.boot.versi) : '';
    if (!prevH || prevH !== nextH || force) Ui.safeRender();
  } else if (!NT[kunci]) Ui.toast(r.message || 'Gagal memuat data.', 'err');
};

Pages.notifikasi = function (parts) {
  var tab = parts[1] || 'pengumuman';
  V.nt.lastTab = tab;
  if (!NT.cfg && K.cache) { var cc = K.cache.get('nt_cfg'); if (cc && cc.d) NT.cfg = cc.d; }
  var head = P.head('Notifikasi & Pengumuman', 'Kelola pengumuman pop-up wajib baca, pengingat otomatis, dan CRM dalam satu tempat.', tab === 'pengumuman' ? '<button type="button" class="btn" data-act="pgmForm">' + ico('plus', 16) + ' Buat Pengumuman</button>' : '');
  var tabs = '<div class="mb"><div class="tabs">' + NT_TAB.map(function (t) { return '<a href="#/notifikasi/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + ico(t[2], 16) + t[1] + '</a>'; }).join('') + '</div></div>';
  if (tab === 'pengumuman') {
    clearInterval(NT.timer); NT.timer = null;
    return head + tabs + Pages.ntPengumuman();
  }
  if (!NT.cfg) { NT.muat('cfg', 'notif.config'); return head + tabs + '<div class="card">' + Ui.skel(5, 54) + '</div>'; }
  NT.muat('cfg', 'notif.config');
  var c = NT.cfg;
  var status = '<div class="row wrap gap8 mb"><span class="badge ' + (c.waAktif ? 'b-ok' : 'b-gray') + '">WhatsApp: ' + (c.waAktif ? 'Aktif' : 'Mati') + '</span><span class="badge ' + (c.emailAktif ? 'b-ok' : 'b-gray') + '">Email: ' + (c.emailAktif ? 'Aktif' : 'Mati') + '</span><span class="badge ' + (c.trigger ? 'b-ok' : 'b-amb') + '">Pengirim otomatis: ' + (c.trigger ? 'Terpasang' : 'Belum') + '</span>' + (c.emailAktif ? '<span class="badge b-pri">Kuota email hari ini: ' + c.kuotaEmail + '</span>' : '') + '</div>';
  var body = tab === 'blast' ? Pages.ntBlast() : tab === 'log' ? Pages.ntLog() : tab === 'kontak' ? Pages.ntKontak() : tab === 'konfigurasi' ? Pages.ntKonfig() : Pages.ntAlur();
  if (tab !== 'blast') { clearInterval(NT.timer); NT.timer = null; }
  return head + tabs + status + body;
};

/* =================== PENGUMUMAN POP-UP WAJIB BACA (ADMIN & PENGAJAR) =================== */
Pages.pengumuman = function () {
  var adm = S.me.role === 'admin';
  var head = P.head('Pengumuman Pop-up', adm ? 'Kirim pengumuman pop-up wajib konfirmasi ke seluruh guru, peserta, atau kelas tertentu.' : 'Kirim pengumuman pop-up wajib baca kepada seluruh peserta di kelas yang Anda ajar.', '<button type="button" class="btn" data-act="pgmForm">' + ico('plus', 16) + ' Buat Pengumuman</button>');
  return head + Pages.ntPengumuman();
};
Pages.pgmTargetBadge = function (g) {
  if (g.target === 'semua') return '<span class="badge b-pri">Seluruh Guru & Peserta</span>';
  if (g.target === 'pengajar') return '<span class="badge b-amb">Seluruh Pengajar</span>';
  if (g.target === 'peserta') return '<span class="badge b-ok">Seluruh Peserta</span>';
  return '<span class="badge b-gray">Kelas: ' + esc(g.kelas_nama || g.kelas_id || '-') + '</span>';
};
Pages.ntPengumuman = function () {
  var list = (S.boot && S.boot.pengumumanKelola) || [];
  var adm = S.me.role === 'admin';
  var info = '<div class="callout info mb">' + ico('info', 18) + '<div class="sm">' + (adm
    ? 'Pengumuman aktif tampil otomatis sebagai <b>pop-up wajib konfirmasi</b>. Penerima tidak dapat membuka fitur lain sebelum menandai telah membaca dan memahami. Pengumuman ke seluruh pengajar & peserta hanya dapat dibuat oleh Admin.'
    : 'Pengumuman aktif tampil otomatis sebagai <b>pop-up wajib konfirmasi</b> kepada semua peserta di kelas yang Anda pilih. Peserta tidak bisa mengakses fitur lain sebelum mengkonfirmasi sudah membaca dan memahami.') + '</div></div>';
  if (!list.length) {
    return info + '<section class="card">' + Ui.empty('bell', 'Belum ada pengumuman pop-up.', '<div class="mt8"><button type="button" class="btn sm" data-act="pgmForm">' + ico('plus', 14) + ' Buat Pengumuman Pertama</button></div>') + '</section>';
  }
  return info + '<section class="card flush"><div class="tw"><table class="tbl"><thead><tr><th>Pengumuman</th><th>Sasaran</th><th class="hide-m">Dibaca / Konfirmasi</th><th class="hide-m">Dibuat</th><th>Aktif</th><th></th></tr></thead><tbody>' + list.map(function (g) {
    var pct = g.target_jml ? Math.min(100, Math.round((g.dibaca_jml || 0) / g.target_jml * 100)) : 0;
    var boleh = g.boleh_kelola !== false;
    return '<tr>' +
      '<td><div class="b">' + esc(g.judul) + '</div><div class="sm mute trunc" style="max-width:300px">' + esc(g.isi) + '</div></td>' +
      '<td>' + Pages.pgmTargetBadge(g) + '</td>' +
      '<td class="hide-m" style="min-width:160px"><div class="sm b" style="margin-bottom:4px">' + (g.dibaca_jml || 0) + ' / ' + (g.target_jml || 0) + ' konfirmasi</div>' + Ui.progress(pct, pct === 100 && g.target_jml > 0) + '</td>' +
      '<td class="hide-m sm mute"><div>' + esc(g.pembuat_nama || '-') + '</div><div>' + esc(Wkt.rel(g.dibuat)) + '</div></td>' +
      '<td>' + (boleh ? NT.sw(g.aktif === 'YA', 'pgmToggle', 'data-id="' + esc(g.id) + '"', 'Aktifkan pengumuman ' + g.judul) : '<span class="badge ' + (g.aktif === 'YA' ? 'b-ok' : 'b-gray') + '">' + (g.aktif === 'YA' ? 'Aktif' : 'Nonaktif') + '</span>') + '</td>' +
      '<td class="tr" style="white-space:nowrap"><button type="button" class="iconbtn" data-act="pgmDetail" data-id="' + esc(g.id) + '" title="Lihat isi" aria-label="Lihat pengumuman ' + esc(g.judul) + '">' + ico('eye', 18) + '</button>' + (boleh ? '<button type="button" class="iconbtn" data-act="pgmHapus" data-id="' + esc(g.id) + '" title="Hapus" aria-label="Hapus pengumuman ' + esc(g.judul) + '">' + ico('trash', 18) + '</button>' : '') + '</td>' +
    '</tr>';
  }).join('') + '</tbody></table></div></section>';
};
Acts.pgmForm = function (el) {
  var adm = S.me.role === 'admin', kls = (S.boot && S.boot.kelas) || [], presetKelas = (el && el.dataset && el.dataset.kelas) || '';
  var defTarget = (!adm || presetKelas) ? 'kelas' : 'semua';
  var targetFld = adm
    ? '<div class="fld"><label for="pg-target">Sasaran Pengumuman *</label><select class="sel" id="pg-target" data-ch="pgmTargetCh">' + Ui.opt([['semua', 'Seluruh Pengajar & Peserta'], ['pengajar', 'Seluruh Pengajar'], ['peserta', 'Seluruh Peserta'], ['kelas', 'Peserta di Kelas Tertentu']], 0, 1, defTarget) + '</select></div>'
    : '<div class="callout info">' + ico('school', 18) + '<div class="sm">Pengumuman akan dikirim sebagai pop-up wajib baca kepada seluruh peserta di kelas yang Anda pilih.</div></div>';
  var kelasFld = '<div class="fld" id="pg-kelas-w"' + (defTarget === 'kelas' ? '' : ' hidden') + '><label for="pg-kelas">Pilih Kelas *</label>' +
    (kls.length ? '<select class="sel" id="pg-kelas">' + Ui.opt(kls, 'id', 'nama', presetKelas, 'Pilih kelas') + '</select>' : '<span class="ferr">Belum ada kelas yang tersedia.</span>') + '</div>';
  var body = targetFld + kelasFld +
    '<div class="fld"><label for="pg-judul">Judul Pengumuman *</label><input class="inp" id="pg-judul" maxlength="140" placeholder="Contoh: Jadwal Ujian Tengah Semester"></div>' +
    '<div class="fld"><label for="pg-isi">Isi Pengumuman *</label>' + Ui.mdBar('pg-isi') + '<textarea class="txt" id="pg-isi" maxlength="3000" style="min-height:140px" placeholder="Tulis pengumuman secara jelas agar mudah dipahami penerima..."></textarea></div>';
  Ui.modal({ title: 'Buat Pengumuman Pop-up', body: body, foot: '<button type="button" class="btn sec" data-act="modalX">Batal</button><button type="button" class="btn" data-act="pgmSimpan">' + ico('send', 16) + ' Terbitkan Pengumuman</button>' });
};
Acts.pgmTargetCh = function (el) {
  var w = document.getElementById('pg-kelas-w');
  if (w) w.hidden = el.value !== 'kelas';
};
Acts.pgmSimpan = async function (el) {
  var adm = S.me.role === 'admin', target = adm ? F('pg-target') : 'kelas', kelas_id = target === 'kelas' ? F('pg-kelas') : '';
  var judul = F('pg-judul').trim(), isi = F('pg-isi').trim();
  if (target === 'kelas' && !kelas_id) return Ui.toast('Pilih kelas tujuan pengumuman.', 'err');
  if (!judul) return Ui.toast('Judul pengumuman wajib diisi.', 'err');
  if (!isi) return Ui.toast('Isi pengumuman wajib diisi.', 'err');
  var r = await K.aksi('pengumuman.simpan', { target: target, kelas_id: kelas_id, judul: judul, isi: isi }, { btn: el, toast: true });
  if (!r) return;
  Ui.closeModal();
  await Sync.check(true);
};
Acts.pgmToggle = function (el) {
  var list = (S.boot && S.boot.pengumumanKelola) || [], g = list.find(function (x) { return x.id === el.dataset.id; });
  if (!g) return;
  var lama = g.aktif, baru = lama === 'YA' ? 'TIDAK' : 'YA';
  K.aksi('pengumuman.status', { id: g.id, aktif: baru === 'YA' }, { opt: function () { g.aktif = baru; }, undo: function () { g.aktif = lama; } });
};
Acts.pgmDetail = function (el) {
  var list = (S.boot && S.boot.pengumumanKelola) || [], g = list.find(function (x) { return x.id === el.dataset.id; });
  if (!g) return;
  Ui.modal({
    title: g.judul,
    body: '<div class="row gap8 wrap">' + Pages.pgmTargetBadge(g) + '<span class="badge ' + (g.aktif === 'YA' ? 'b-ok' : 'b-gray') + '">' + (g.aktif === 'YA' ? 'Aktif' : 'Nonaktif') + '</span></div>' +
      '<div class="pgm-isi">' + Ui.md(g.isi) + '</div>' +
      '<div class="sm mute">Dibuat oleh <b>' + esc(g.pembuat_nama || '-') + '</b> · ' + esc(Wkt.fmt(g.dibuat)) + ' · Sudah dikonfirmasi <b>' + (g.dibaca_jml || 0) + '/' + (g.target_jml || 0) + '</b> penerima.</div>',
    foot: '<button type="button" class="btn" data-act="modalX">Tutup</button>'
  });
};
Acts.pgmHapus = async function (el) {
  var list = (S.boot && S.boot.pengumumanKelola) || [], g = list.find(function (x) { return x.id === el.dataset.id; });
  if (!g) return;
  if (!await Ui.konfirmasi('Hapus pengumuman “' + g.judul + '”? Pengumuman tidak akan muncul lagi ke penerima.', 'Hapus', true)) return;
  var lama = list.slice();
  K.aksi('pengumuman.hapus', { id: g.id }, { opt: function () { S.boot.pengumumanKelola = S.boot.pengumumanKelola.filter(function (x) { return x.id !== g.id; }); }, undo: function () { S.boot.pengumumanKelola = lama; } });
};

/* =================== ALUR & TEMPLATE =================== */
Pages.ntAlur = function () {
  var c = NT.cfg, off = !c.waAktif && !c.emailAktif;
  var peran = { peserta: 'Peserta', ortu: 'Orang tua', 'peserta+ortu': 'Peserta + orang tua', sendiri: 'Pemilik akun' };
  var alur = c.alur.map(function (a) {
    var jadwal = a.mode === 'jadwal', tpW = c.template.filter(function (t) { return t.event === a.event; });
    return '<section class="card mb"><div class="row sp wrap" style="gap:12px"><div class="grow"><div class="row gap8 wrap"><h3>' + esc(a.label) + '</h3><span class="badge ' + (jadwal ? 'b-pri' : 'b-gray') + '">' + (jadwal ? 'Terjadwal' : 'Dipicu aksi') + '</span></div><p class="sm mute" style="margin-top:2px">' + esc(a.deskripsi) + '</p>' + (jadwal && a.terakhir_jalan ? '<div class="sm mute">Terakhir dijalankan: ' + esc(Wkt.fmt(a.terakhir_jalan)) + '</div>' : '') + '</div><div class="row gap8"><span class="sm b">Aktif</span>' + NT.sw(a.aktif === 'YA', 'alurSet', 'data-id="' + esc(a.id) + '" data-k="aktif"', 'Aktifkan alur ' + a.label) + '</div></div>' +
      '<div class="row wrap" style="gap:18px;margin-top:12px;align-items:flex-end">' +
      '<div class="row gap8"><span class="sm">WhatsApp</span>' + NT.sw(a.kanal_wa === 'YA', 'alurSet', 'data-id="' + esc(a.id) + '" data-k="kanal_wa"', 'Kanal WhatsApp') + '</div>' +
      '<div class="row gap8"><span class="sm">Email</span>' + NT.sw(a.kanal_email === 'YA', 'alurSet', 'data-id="' + esc(a.id) + '" data-k="kanal_email"', 'Kanal Email') + '</div>' +
      (a.penerima === 'sendiri' ? '<span class="sm mute">Penerima: ' + peran.sendiri + '</span>' : '<div class="fld" style="min-width:170px"><label class="sm">Penerima</label><select class="sel sm" data-ch="alurSel" data-id="' + esc(a.id) + '" data-k="penerima">' + Ui.opt([['peserta', peran.peserta], ['ortu', peran.ortu], ['peserta+ortu', peran['peserta+ortu']]], 0, 1, a.penerima) + '</select></div>') +
      (a.event === 'PENGINGAT_TENGGAT' ? '<div class="fld"><label class="sm">Hari sebelum tenggat</label><input class="inp sm" style="width:110px" value="' + esc(a.param) + '" data-ch="alurParam" data-id="' + esc(a.id) + '" placeholder="3,1"></div>' : '') +
      (a.event === 'PESERTA_PASIF' ? '<div class="fld"><label class="sm">Jeda antarpesan (hari)</label><input class="inp sm" type="number" min="1" style="width:110px" value="' + esc(a.param) + '" data-ch="alurParam" data-id="' + esc(a.id) + '"></div>' : '') +
      '<div class="row gap8"><span class="sm">Hormati opt-out</span>' + NT.sw(a.hormati_optout === 'YA', 'alurSet', 'data-id="' + esc(a.id) + '" data-k="hormati_optout"', 'Hormati opt-out') + '</div></div>' +
      '<div class="row wrap gap8 mt16">' + (jadwal ? '<button class="btn soft sm" data-act="alurPratinjau" data-id="' + esc(a.id) + '">' + ico('eye', 14) + ' Pratinjau penerima</button><button class="btn soft sm" data-act="alurJalan" data-id="' + esc(a.id) + '">' + ico('play', 14) + ' Jalankan sekarang</button>' : '') + tpW.filter(function (t) { return t.sistem === 'YA'; }).map(function (t) { return '<button class="btn gh sm" data-act="tplForm" data-id="' + esc(t.id) + '">' + ico('edit', 14) + ' Template ' + (t.kanal === 'WA' ? 'WhatsApp' : 'Email') + '</button>'; }).join('') + '</div></section>';
  }).join('');
  var tpl = '<section class="card flush"><div class="toolbar"><h2 class="grow">Template Pesan</h2><button class="btn sm" data-act="tplForm">' + ico('plus', 14) + ' Template khusus jenjang</button></div><div class="tw"><table class="tbl"><thead><tr><th>Template</th><th>Kanal</th><th class="hide-m">Jenjang</th><th class="hide-m">Diubah</th><th></th></tr></thead><tbody>' + c.template.slice().sort(function (a, b) { return a.event < b.event ? -1 : a.event > b.event ? 1 : a.kanal < b.kanal ? -1 : 1; }).map(function (t) {
    return '<tr><td><div class="b">' + esc(t.nama) + '</div>' + (t.sistem === 'YA' ? '<span class="sm mute">Bawaan</span>' : '') + '</td><td><span class="badge ' + (t.kanal === 'WA' ? 'b-ok' : 'b-pri') + '">' + (t.kanal === 'WA' ? 'WhatsApp' : 'Email') + '</span></td><td class="hide-m">' + (t.jenjang_id ? esc(K.jenjangNama(t.jenjang_id)) : 'Semua') + '</td><td class="hide-m sm mute">' + (t.diubah ? esc(Wkt.rel(t.diubah)) : '-') + '</td><td class="tr" style="white-space:nowrap"><button class="iconbtn" data-act="tplForm" data-id="' + esc(t.id) + '" aria-label="Ubah template">' + ico('edit', 18) + '</button>' + (t.sistem !== 'YA' ? '<button class="iconbtn" data-act="tplHapus" data-id="' + esc(t.id) + '" aria-label="Hapus template">' + ico('trash', 18) + '</button>' : '') + '</td></tr>';
  }).join('') + '</tbody></table></div></section>';
  return (off ? '<div class="callout mb">' + ico('alert', 18) + '<div><b>Saklar utama masih mati.</b> Alur di bawah belum mengirim apa pun. Isi token Fonnte dan nyalakan saklar di tab <a href="#/notifikasi/konfigurasi" style="text-decoration:underline">Konfigurasi</a>.</div></div>' : '') + alur + tpl;
};
Acts.alurSet = function (el) {
  var c = NT.cfg, a = c.alur.find(function (x) { return x.id === el.dataset.id; }), k = el.dataset.k, lama = a[k], baru = lama === 'YA' ? 'TIDAK' : 'YA', data = { id: a.id }; data[k] = baru === 'YA';
  K.aksi('alur.simpan', data, { opt: function () { a[k] = baru; }, undo: function () { a[k] = lama; }, ok: function (d) { Object.assign(a, d); }, toast: false });
};
Acts.alurSel = function (el) { var a = NT.cfg.alur.find(function (x) { return x.id === el.dataset.id; }), k = el.dataset.k, lama = a[k], d = { id: a.id }; d[k] = el.value; K.aksi('alur.simpan', d, { opt: function () { a[k] = el.value; }, undo: function () { a[k] = lama; }, ok: function (r) { Object.assign(a, r); }, toast: false }); };
Acts.alurParam = function (el) { var a = NT.cfg.alur.find(function (x) { return x.id === el.dataset.id; }), lama = a.param; K.aksi('alur.simpan', { id: a.id, param: el.value }, { opt: function () { a.param = el.value; }, undo: function () { a.param = lama; }, ok: function (r) { Object.assign(a, r); }, toast: 'Parameter disimpan.' }); };
Acts.alurPratinjau = async function (el) {
  Ui.sibuk(el, true, 'Menghitung...'); var r = await Api.call('alur.pratinjau', { id: el.dataset.id }); Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message, 'err'); var d = r.data;
  Ui.modal({ title: 'Pratinjau Penerima', body: '<div class="g g3" style="gap:10px"><div class="card tc"><div class="mute sm">Kandidat</div><div class="num" style="font-size:26px;font-weight:700">' + d.kandidat + '</div></div><div class="card tc"><div class="mute sm">Akan antre</div><div style="font-size:26px;font-weight:700;color:var(--pri)">' + d.akanAntre + '</div></div><div class="card tc"><div class="mute sm">Dilewati</div><div style="font-size:26px;font-weight:700">' + d.dilewati + '</div></div></div>' + (d.alasan ? '<div class="callout">' + ico('alert', 18) + '<div>' + esc(d.alasan) + '</div></div>' : '') + (d.contoh.length ? '<h3>Contoh pesan</h3>' + d.contoh.map(function (x) { return '<div class="sm mute">' + esc(x.kanal) + ' · ' + esc(x.nama) + '</div>' + NT.gelembung(x.pesan).replace(/\{.*?\}/g, ''); }).join('') : '<p class="mute">Tidak ada pesan baru saat ini (sudah pernah dikirim, opt-out, atau belum ada kandidat).</p>') + '<p class="hint">Dilewati = sudah pernah dikirim (anti-ganda), penerima opt-out, atau kontak tidak tersedia.</p>', foot: '<button class="btn" data-act="modalX">Tutup</button>' });
};
Acts.alurJalan = async function (el) {
  if (!await Ui.konfirmasi('Jalankan alur ini sekarang? Pesan yang belum pernah dikirim akan masuk antrean dan dikirim otomatis per batch.', 'Jalankan', false, 'Jalankan alur')) return;
  var r = await K.aksi('alur.jalankan', { id: el.dataset.id }, { btn: el, toast: false }); if (!r) return; Ui.toast(r.message, 'ok'); NT.muat('cfg', 'notif.config', {}, true);
};
/* ---- editor template ---- */
Acts.tplForm = function (el) {
  var c = NT.cfg, id = el.dataset.id, t = id ? c.template.find(function (x) { return x.id === id; }) : { event: 'TUGAS_DINILAI', kanal: 'WA', jenjang_id: '', isi: '', subjek: '' }, baru = !id;
  var events = c.alur.map(function (a) { return [a.event, a.label]; });
  var body = (baru ? '<div class="g g2" style="gap:12px"><div class="fld"><label>Kejadian</label><select class="sel" id="tp-event">' + Ui.opt(events, 0, 1, t.event) + '</select></div><div class="fld"><label>Kanal</label><select class="sel" id="tp-kanal"><option value="WA">WhatsApp</option><option value="EMAIL">Email</option></select></div></div><div class="fld"><label>Jenjang sasaran *</label><select class="sel" id="tp-jenjang">' + Ui.opt(S.boot.jenjang, 'id', 'nama', t.jenjang_id, 'Pilih jenjang') + '</select><span class="hint">Template khusus jenjang menggantikan template umum untuk peserta pada jenjang itu.</span></div>' : '<div class="callout info">' + ico('info', 18) + '<div>' + esc(t.nama) + (t.jenjang_id ? ' · ' + esc(K.jenjangNama(t.jenjang_id)) : '') + '</div></div>') +
    (t.kanal === 'EMAIL' || baru ? '<div class="fld" id="tp-subj-w"' + (baru && t.kanal !== 'EMAIL' ? ' hidden' : '') + '><label>Subjek email</label><input class="inp" id="tp-subjek" maxlength="150" value="' + esc(t.subjek || '') + '"></div>' : '') +
    '<div class="fld"><label>Isi pesan *</label><textarea class="txt" id="tp-isi" maxlength="1000" style="min-height:150px" data-in="tplLive">' + esc(t.isi) + '</textarea><span class="hint">Gunakan *teks* untuk cetak tebal. Maks 1000 karakter.</span></div><div><div class="sm b" style="margin-bottom:6px">Sisipkan variabel</div><div class="chips">' + c.variabel.map(function (v) { return '<button type="button" class="chip" data-act="insVar" data-t="tp-isi" data-v="' + v + '">{' + v + '}</button>'; }).join('') + '</div></div><div><div class="sm b" style="margin-bottom:6px">Pratinjau</div><div id="tp-prev">' + NT.gelembung(t.isi) + '</div></div>' +
    (t.sistem === 'YA' ? '<div><button class="btn soft sm" data-act="tplReset" data-id="' + esc(id) + '">' + ico('refresh', 14) + ' Kembalikan ke bawaan</button></div>' : '');
  Ui.modal({ title: baru ? 'Template Khusus Jenjang' : 'Ubah Template', size: 'lg', body: body, foot: '<button class="btn sec" data-act="modalX">Batal</button><button class="btn" data-act="tplSimpan" data-id="' + esc(id || '') + '">Simpan</button>' });
  var kn = document.getElementById('tp-kanal'); if (kn) kn.onchange = function () { document.getElementById('tp-subj-w').hidden = kn.value !== 'EMAIL'; };
};
Acts.tplLive = Ui.debounce(function () { var p = document.getElementById('tp-prev'); if (p) p.innerHTML = NT.gelembung(document.getElementById('tp-isi').value); }, 80);
Acts.insVar = function (el) { var ta = document.getElementById(el.dataset.t), v = '{' + el.dataset.v + '}', a = ta.selectionStart || ta.value.length, b = ta.selectionEnd || ta.value.length; ta.value = ta.value.slice(0, a) + v + ta.value.slice(b); ta.focus(); ta.selectionStart = ta.selectionEnd = a + v.length; ta.dispatchEvent(new Event('input', { bubbles: true })); };
Acts.tplSimpan = async function (el) {
  var id = el.dataset.id, c = NT.cfg, data = { id: id || undefined, isi: F('tp-isi'), subjek: F('tp-subjek') };
  if (!id) { data.event = F('tp-event'); data.kanal = F('tp-kanal'); data.jenjang_id = F('tp-jenjang'); if (!data.jenjang_id) return Ui.toast('Pilih jenjang sasaran.', 'err'); }
  var r = await K.aksi('template.simpan', data, { btn: el }); if (!r) return;
  Ui.closeModal(); if (id) c.template = c.template.map(function (t) { return t.id === id ? r.data : t; }); else c.template.push(r.data); Ui.render();
};
Acts.tplReset = async function (el) { var r = await K.aksi('template.reset', { id: el.dataset.id }, { btn: el }); if (!r) return; var c = NT.cfg; c.template = c.template.map(function (t) { return t.id === r.data.id ? r.data : t; }); Ui.closeModal(); Ui.render(); };
Acts.tplHapus = async function (el) {
  var c = NT.cfg, id = el.dataset.id; if (!await Ui.konfirmasi('Hapus template khusus jenjang ini?', 'Hapus', true)) return;
  var lama = c.template.slice(); K.aksi('template.hapus', { id: id }, { opt: function () { c.template = c.template.filter(function (t) { return t.id !== id; }); }, undo: function () { c.template = lama; } });
};

/* =================== BLAST WHATSAPP =================== */
Pages.ntBlast = function () {
  var b = V.nt.bl, c = NT.cfg, S0 = S.boot;
  if (!NT.blasts && K.cache) { var cb = K.cache.get('nt_blasts'); if (cb && cb.d) NT.blasts = cb.d; }
  NT.muat('blasts', 'wa.blastList');
  if (NT.blastIdsDariKontak) { b.ids = NT.blastIdsDariKontak; NT.blastIdsDariKontak = null; NT.aud = null; }
  var aud = NT.aud, nPilih = Object.keys(b.ids).length, batchCount = nPilih ? Math.ceil(nPilih / b.batch) : 0;
  var sasaran = '<section class="card"><div class="chead"><span class="ibox">' + ico('users') + '</span><h2 class="grow">1. Pilih Sasaran</h2></div><div class="g g2" style="gap:10px"><div class="fld"><label>Penerima</label><select class="sel" data-ch="blSet" data-k="role">' + Ui.opt([['peserta', 'Peserta'], ['ortu', 'Orang tua'], ['pengajar', 'Pengajar'], ['semua', 'Semua']], 0, 1, b.role) + '</select></div><div class="fld"><label>Jenjang</label><select class="sel" data-ch="blSet" data-k="jenjang_id">' + Ui.opt(S0.jenjang, 'id', 'nama', b.jenjang_id, 'Semua jenjang') + '</select></div><div class="fld"><label>Kelas</label><select class="sel" data-ch="blSet" data-k="kelas_id">' + Ui.opt(S0.kelas, 'id', 'nama', b.kelas_id, 'Semua kelas') + '</select></div><div class="fld"><label>Status nomor WA</label><select class="sel" data-ch="blSet" data-k="statusWA">' + Ui.opt([['Terdaftar', 'Terdaftar WhatsApp'], ['Belum dicek', 'Belum dicek'], ['Tidak Terdaftar', 'Tidak terdaftar']], 0, 1, b.statusWA, 'Semua status') + '</select></div></div><div class="row wrap gap8 mt16"><button class="btn" data-act="blMuat">' + ico('search', 16) + ' Muat penerima</button>' + (aud ? '<button class="btn soft" data-act="blCekWA">' + ico('circleCheck', 16) + ' Cek nomor WhatsApp</button>' : '') + '</div>' +
    (aud ? Pages.ntAudience(aud) : '<p class="hint mt16">Pilih filter lalu klik <b>Muat penerima</b>.</p>') + '</section>';
  var pesan = '<section class="card"><div class="chead"><span class="ibox">' + ico('send') + '</span><h2 class="grow">2. Tulis Pesan</h2></div><div class="fld"><label>Judul blast (catatan internal)</label><input class="inp" id="bl-judul" maxlength="80" value="' + esc(b.judul) + '" data-in="blIsi"></div><div class="fld mt8"><label>Isi pesan</label><textarea class="txt" id="bl-pesan" maxlength="1000" style="min-height:140px" data-in="blIsi" placeholder="Halo {nama}, ...">' + esc(b.pesan) + '</textarea></div><div class="chips mt8">' + ['nama', 'app', 'institusi', 'link'].map(function (v) { return '<button type="button" class="chip" data-act="insVar" data-t="bl-pesan" data-v="' + v + '">{' + v + '}</button>'; }).join('') + '</div><div class="mt16"><div class="sm b" style="margin-bottom:6px">Pratinjau</div><div id="bl-prev">' + NT.gelembung(b.pesan || 'Halo {nama}, ...') + '</div></div>' +
    '<div class="g g2 mt16" style="gap:12px"><div class="fld"><label>Ukuran batch</label>' + NT.seg([10, 20, 50], b.batch, 'blBatch') + '</div><div class="fld"><label>Jeda antarpesan (detik)</label><input class="inp" id="bl-jeda" value="' + esc(b.jeda) + '" data-in="blIsi" placeholder="5 atau 3-8"></div></div><div class="callout info mt16">' + ico('info', 18) + '<div class="sm">Pesan dikirim per batch oleh pengirim otomatis tiap menit, jadi tahan ribuan penerima tanpa melewati batas waktu server. Jeda acak (mis. 3-8) membantu mengurangi risiko pemblokiran nomor.</div></div><div class="row sp wrap mt16"><span class="sm"><b>' + nPilih + '</b> penerima · <b>' + batchCount + '</b> batch</span><button class="btn" data-act="blMulai"' + (nPilih && c.waAktif ? '' : ' disabled') + '>' + ico('send', 16) + ' Mulai blast</button></div>' + (!c.waAktif ? '<p class="ferr mt8">WhatsApp belum aktif. Atur di tab Konfigurasi.</p>' : '') + '</section>';
  return '<div class="g g2 mb" style="align-items:start">' + sasaran + pesan + '</div>' + Pages.ntBlastList();
};
Pages.ntAudience = function (a) {
  var r = a.ringkas, b = V.nt.bl;
  return '<div class="chips mt16"><span class="badge b-gray">Total ' + r.total + '</span><span class="badge b-ok">Terdaftar ' + r.terdaftar + '</span><span class="badge b-gray">Belum dicek ' + r.belum_cek + '</span><span class="badge b-err">Tidak terdaftar ' + r.tidak_terdaftar + '</span><span class="badge b-amb">Nomor tak valid ' + r.tidak_valid + '</span><span class="badge b-amb">Ganda ' + r.ganda + '</span><span class="badge b-gray">Opt-out ' + r.opt_out + '</span></div><div class="row wrap gap8 mt8"><button class="btn gh sm" data-act="blPilihSemua" data-v="1">Pilih semua yang layak</button><button class="btn gh sm" data-act="blPilihSemua" data-v="0">Kosongkan</button></div><div class="tw mt8" style="max-height:300px;overflow:auto"><table class="tbl"><thead><tr><th style="width:38px"></th><th>Nama</th><th>WhatsApp</th><th>Status</th></tr></thead><tbody>' + a.rows.slice(0, 300).map(function (k) {
    var ok = Pages.ntLayak(k);
    return '<tr><td><input type="checkbox" class="chk" style="width:18px;height:18px;accent-color:var(--pri)" data-ch="blPilih" data-id="' + esc(k.id) + '" aria-label="Pilih ' + esc(k.nama) + '"' + (b.ids[k.id] ? ' checked' : '') + (ok ? '' : ' disabled') + '></td><td><div class="b">' + esc(k.nama) + '</div><div class="sm mute">' + esc(Ui.ROLE_L[k.role] || k.role) + '</div></td><td class="sm">' + esc(k.no_wa || '-') + '</td><td>' + Pages.ntBadgeWA(k) + '</td></tr>';
  }).join('') + '</tbody></table></div>' + (a.rows.length > 300 ? '<div class="sm mute mt8">Menampilkan 300 dari ' + a.rows.length + ', persempit dengan filter.</div>' : '');
};
Pages.ntLayak = function (k) { return k.wa_valid && k.opt_out !== 'YA' && k.status_wa !== 'Tidak Terdaftar' && k.status === 'aktif'; };
Pages.ntBadgeWA = function (k) {
  if (k.opt_out === 'YA') return '<span class="badge b-gray">Opt-out</span>';
  if (!k.no_wa) return '<span class="badge b-gray">Tanpa WA</span>'; if (!k.wa_valid) return '<span class="badge b-amb">Tidak valid</span>';
  return k.status_wa === 'Terdaftar' ? '<span class="badge b-ok">' + ico('check', 12) + ' Terdaftar</span>' : k.status_wa === 'Tidak Terdaftar' ? '<span class="badge b-err">Tidak terdaftar</span>' : '<span class="badge b-gray">Belum dicek</span>';
};
Pages.ntBlastList = function () {
  var l = NT.blasts; if (!l) return '<div class="card">' + Ui.skel(2, 50) + '</div>';
  var jalan = l.some(function (b) { return b.status === 'Berjalan'; });
  if (jalan && !NT.timer) NT.timer = setInterval(function () { if (location.hash.indexOf('#/notifikasi/blast') === 0 && !document.hidden) NT.muat('blasts', 'wa.blastList', {}, true); else { clearInterval(NT.timer); NT.timer = null; } }, 15000);
  if (!jalan && NT.timer) { clearInterval(NT.timer); NT.timer = null; }
  return '<section class="card"><div class="chead"><span class="ibox">' + ico('clock') + '</span><h2 class="grow">Blast Berjalan & Riwayat</h2><button class="btn gh sm" data-act="blRefresh">' + ico('refresh', 14) + ' Segarkan</button></div>' + (l.length ? l.map(function (b) {
    return '<div class="lrow" style="align-items:flex-start;flex-wrap:wrap"><div class="grow" style="min-width:220px"><div class="row gap8 wrap"><span class="t">' + esc(b.judul) + '</span><span class="badge ' + (b.status === 'Berjalan' ? 'b-pri' : b.status === 'Selesai' ? 'b-ok' : 'b-amb') + '">' + esc(b.status) + '</span></div><div class="s">' + esc(Wkt.fmt(b.tanggal)) + ' · batch ' + b.ukuran_batch + ' · jeda ' + esc(b.jeda) + ' dtk · ' + b.terkirim + ' terkirim, ' + b.gagal + ' gagal, ' + b.sisa + ' antre dari ' + b.total + '</div><div style="max-width:420px;margin-top:6px">' + Ui.progress(b.persen) + '</div></div>' + (b.status === 'Berjalan' ? '<div class="row gap8"><button class="btn soft sm" data-act="blBerikut" data-id="' + esc(b.id) + '">' + ico('skip', 14) + ' Kirim batch berikutnya</button><button class="btn sec sm" data-act="blStop" data-id="' + esc(b.id) + '">' + ico('x', 14) + ' Hentikan</button></div>' : '') + '</div>';
  }).join('') : Ui.empty('send', 'Belum ada blast.')) + '</section>';
};
Acts.blSet = function (el) { V.nt.bl[el.dataset.k] = el.value; };
Acts.blMuat = async function (el) {
  var b = V.nt.bl; Ui.sibuk(el, true, 'Memuat...'); var r = await Api.call('wa.audience', { role: b.role, jenjang_id: b.jenjang_id, kelas_id: b.kelas_id, statusWA: b.statusWA }); Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message, 'err'); NT.aud = r.data; b.ids = {}; r.data.rows.forEach(function (k) { if (Pages.ntLayak(k)) b.ids[k.id] = 1; }); Ui.render();
};
Acts.blPilih = function (el) { var b = V.nt.bl; if (el.checked) b.ids[el.dataset.id] = 1; else delete b.ids[el.dataset.id]; Ui.render(); };
Acts.blPilihSemua = function (el) { var b = V.nt.bl; b.ids = {}; if (el.dataset.v === '1') NT.aud.rows.forEach(function (k) { if (Pages.ntLayak(k)) b.ids[k.id] = 1; }); Ui.render(); };
Acts.blBatch = function (el) { V.nt.bl.batch = Number(el.dataset.v); V.nt.bl.pesan = F('bl-pesan'); V.nt.bl.judul = F('bl-judul'); V.nt.bl.jeda = F('bl-jeda'); Ui.render(); };
Acts.blIsi = Ui.debounce(function () { var b = V.nt.bl; b.pesan = F('bl-pesan'); b.judul = F('bl-judul'); b.jeda = F('bl-jeda'); var p = document.getElementById('bl-prev'); if (p) p.innerHTML = NT.gelembung(b.pesan || 'Halo {nama}, ...'); }, 80);
Acts.blCekWA = async function (el) {
  var b = V.nt.bl, ids = NT.aud.rows.filter(function (k) { return k.wa_valid && !k.status_wa; }).slice(0, 50).map(function (k) { return k.id; });
  if (!ids.length) return Ui.toast('Semua nomor pada daftar ini sudah dicek.', 'ok');
  Ui.sibuk(el, true, 'Mengecek...'); var r = await Api.call('wa.validate', { ids: ids }, { write: true }); Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message, 'err'); Ui.toast(r.message, 'ok'); await Acts.blMuat(document.querySelector('[data-act=blMuat]'));
};
Acts.blMulai = async function (el) {
  var b = V.nt.bl, ids = Object.keys(b.ids); b.pesan = F('bl-pesan'); b.judul = F('bl-judul'); b.jeda = F('bl-jeda');
  if (!b.judul.trim()) return Ui.toast('Isi judul blast.', 'err'); if (!b.pesan.trim()) return Ui.toast('Tulis isi pesan.', 'err');
  if (!await Ui.konfirmasi('Kirim pesan ini ke ' + ids.length + ' penerima (batch ' + b.batch + ')? Pesan tidak bisa ditarik setelah terkirim.', 'Mulai blast', false, 'Mulai blast WhatsApp')) return;
  var r = await K.aksi('wa.blastCreate', { judul: b.judul, pesan: b.pesan, ids: ids, ukuranBatch: b.batch, jeda: b.jeda, sasaran: b.role + (b.jenjang_id ? ' · ' + K.jenjangNama(b.jenjang_id) : '') }, { btn: el, toast: false }); if (!r) return;
  var l = r.data.lewat, lw = l.opt_out + l.tidak_valid + l.tidak_terdaftar + l.ganda; Ui.toast(r.message + (lw ? ' (' + lw + ' dilewati: opt-out/nomor tidak layak/ganda)' : ''), 'ok');
  b.pesan = ''; b.judul = ''; b.ids = {}; NT.aud = null; NT.muat('blasts', 'wa.blastList', {}, true); Ui.render();
};
Acts.blBerikut = async function (el) { var r = await K.aksi('wa.blastProses', { id: el.dataset.id }, { btn: el, toast: false }); if (r) { Ui.toast(r.message, 'ok'); NT.muat('blasts', 'wa.blastList', {}, true); } };
Acts.blStop = async function (el) { if (!await Ui.konfirmasi('Hentikan blast ini? Pesan yang belum terkirim akan dibatalkan.', 'Hentikan', true)) return; var r = await K.aksi('wa.blastStop', { id: el.dataset.id }, { btn: el }); if (r) NT.muat('blasts', 'wa.blastList', {}, true); };
Acts.blRefresh = function () { NT.muat('blasts', 'wa.blastList', {}, true); };

/* =================== LOG & ANTREAN =================== */
Pages.ntLogTbl = function (l) {
  if (!l) return '<div style="padding:16px">' + Ui.skel(4, 48) + '</div>';
  return l.rows.length ? '<div class="tw"><table class="tbl"><thead><tr><th>Waktu</th><th>Kanal</th><th>Penerima</th><th class="hide-m">Kejadian</th><th>Status</th><th class="hide-m">Respon</th><th></th></tr></thead><tbody>' + l.rows.map(function (r) {
    var st = r.status === 'Terkirim' ? 'b-ok' : r.status === 'Gagal' ? 'b-err' : r.status === 'Antri' || r.status === 'Proses' ? 'b-pri' : 'b-gray';
    return '<tr><td class="sm">' + esc(Wkt.fmt(r.waktu)) + '</td><td><span class="badge ' + (r.kanal === 'WA' ? 'b-ok' : 'b-pri') + '">' + (r.kanal === 'WA' ? 'WA' : 'Email') + '</span></td><td><div class="b">' + esc(r.nama) + '</div><div class="sm mute">' + esc(r.tujuan) + '</div></td><td class="hide-m sm">' + esc(r.label) + '</td><td><span class="badge ' + st + '">' + esc(r.status === 'Proses' ? 'Diproses' : r.status === 'Antri' ? 'Menunggu' : r.status) + '</span></td><td class="hide-m sm mute">' + esc(r.respon || '-') + '</td><td class="tr" style="white-space:nowrap"><button class="iconbtn" data-act="logLihat" data-id="' + esc(r.id) + '" aria-label="Lihat pesan">' + ico('eye', 18) + '</button>' + (r.status === 'Gagal' ? '<button class="iconbtn" data-act="logRetry" data-id="' + esc(r.id) + '" aria-label="Kirim ulang">' + ico('refresh', 18) + '</button>' : '') + '</td></tr>';
  }).join('') + '</tbody></table></div>' + Ui.pager(l.total, l.halaman, l.per, 'logPg') : Ui.empty('filetext', 'Belum ada notifikasi.');
};
Pages.ntLogMuat = function (parsial) {
  var f = V.nt.log, fKey = JSON.stringify(f), isDef = !f.status && !f.kanal && !f.event && !f.cari && f.halaman === 1;
  NT.logKey = fKey;
  var prevH = NT.log ? K.hash(JSON.stringify(NT.log)) : '';
  Api.call('notif.log', f).then(function (r) {
    if (!r.success || NT.logKey !== fKey) return;
    NT.log = r.data;
    var nh = isDef && K.cache ? K.cache.set('nt_log', r.data, S.boot && S.boot.versi) : K.hash(JSON.stringify(r.data));
    if (parsial) {
      var tb = document.getElementById('nt-log-tbl');
      if (tb) { tb.innerHTML = Pages.ntLogTbl(NT.log); return; }
    }
    if (!prevH || prevH !== nh) Ui.safeRender();
  });
};
Pages.ntLog = function () {
  var f = V.nt.log, fKey = JSON.stringify(f), isDef = !f.status && !f.kanal && !f.event && !f.cari && f.halaman === 1;
  if (isDef && !NT.log && K.cache) { var cl = K.cache.get('nt_log'); if (cl && cl.d) NT.log = cl.d; }
  if (NT.logKey !== fKey || (isDef && (!NT.log || !K.cache.fresh('nt_log', 45000)))) Pages.ntLogMuat(false);
  var l = NT.log; if (!l) return '<div class="card">' + Ui.skel(5, 50) + '</div>';
  var k = l.kpi, evs = NT.cfg.alur.map(function (a) { return [a.event, a.label]; }).concat([['BLAST', 'Blast WhatsApp']]);
  var kpi = '<div class="g g4 m2 mb">' + [['Menunggu', k.menunggu, 'clock', ''], ['Terkirim', k.terkirim, 'circleCheck', 'ok'], ['Gagal', k.gagal, 'alert', 'amb'], ['Dibatalkan', k.batal, 'x', '']].map(function (x) { return '<div class="card stat"><div class="top2"><span class="ibox ' + x[3] + '">' + ico(x[2]) + '</span><div><div class="mute">' + x[0] + '</div><div class="num">' + x[1] + '</div></div></div></div>'; }).join('') + '</div>';
  return kpi + '<section class="card flush"><div class="toolbar"><div class="iw grow" style="min-width:160px"><span>' + ico('search', 16) + '</span><input class="inp sm" style="width:100%;padding-left:38px" placeholder="Cari nama, nomor, atau isi" aria-label="Cari log" value="' + esc(f.cari) + '" data-in="logQ"></div><select class="sel sm" aria-label="Status" data-ch="logF" data-k="status">' + Ui.opt([['Antri', 'Menunggu'], ['Terkirim', 'Terkirim'], ['Gagal', 'Gagal'], ['Batal', 'Dibatalkan'], ['Diulang', 'Diulang']], 0, 1, f.status, 'Semua status') + '</select><select class="sel sm" aria-label="Kanal" data-ch="logF" data-k="kanal">' + Ui.opt([['WA', 'WhatsApp'], ['EMAIL', 'Email']], 0, 1, f.kanal, 'Semua kanal') + '</select><select class="sel sm" aria-label="Kejadian" data-ch="logF" data-k="event">' + Ui.opt(evs, 0, 1, f.event, 'Semua kejadian') + '</select><button class="btn sec sm" data-act="logProses">' + ico('play', 14) + ' Proses antrean</button><button class="btn sec sm" data-act="logRetry">' + ico('refresh', 14) + ' Ulangi yang gagal</button></div><div id="nt-log-tbl">' + Pages.ntLogTbl(l) + '</div></section>';
};
Acts.logQ = Ui.debounce(function (el) { V.nt.log.cari = el.value; V.nt.log.halaman = 1; Pages.ntLogMuat(true); }, 250);
Acts.logF = function (el) { V.nt.log[el.dataset.k] = el.value; V.nt.log.halaman = 1; Ui.render(); };
Acts.logPg = function (el) { V.nt.log.halaman = Number(el.dataset.p); Ui.render(); };
Acts.logLihat = function (el) { var r = (NT.log.rows || []).find(function (x) { return x.id === el.dataset.id; }); if (!r) return; Ui.modal({ title: 'Isi Pesan', body: '<div class="sm mute">' + esc(r.kanal) + ' · ' + esc(r.nama) + ' · ' + esc(r.tujuan) + '</div>' + (r.subjek ? '<div class="b">' + esc(r.subjek) + '</div>' : '') + '<div class="pre" style="background:var(--bg);padding:12px;border-radius:12px">' + esc(r.pesan) + '</div>' + (r.respon ? '<div class="sm mute">Respon: ' + esc(r.respon) + '</div>' : ''), foot: '<button class="btn" data-act="modalX">Tutup</button>' }); };
Acts.logProses = async function (el) { var r = await K.aksi('notif.proses', {}, { btn: el, toast: false }); if (r) { Ui.toast(r.message, 'ok'); K.cache.del('nt_log'); NT.logKey = ''; Ui.render(); } };
Acts.logRetry = async function (el) { var d = el.dataset.id ? { ids: [el.dataset.id] } : {}; var r = await K.aksi('notif.retry', d, { btn: el, toast: false }); if (r) { Ui.toast(r.message, 'ok'); K.cache.del('nt_log'); NT.logKey = ''; Ui.render(); } };

/* =================== KONTAK (CRM) =================== */
Pages.ntKontakTbl = function (d) {
  var sel = V.nt.sel, nSel = Object.keys(sel).length;
  var bulk = '<div class="toolbar" style="background:var(--pri-x)"><span class="sm"><b>' + nSel + '</b> dipilih</span><button class="btn gh sm" data-act="ktPilihSemua">Pilih semua hasil filter (' + d.total + ')</button>' + (nSel ? '<button class="btn gh sm" data-act="ktKosong">Kosongkan pilihan</button>' : '') + '<button class="btn soft sm" data-act="ktCek"' + (nSel ? '' : ' disabled') + '>' + ico('circleCheck', 14) + ' Cek WA (maks 50)</button><button class="btn soft sm" data-act="ktOpt" data-v="YA"' + (nSel ? '' : ' disabled') + '>Opt-out</button><button class="btn soft sm" data-act="ktOpt" data-v="TIDAK"' + (nSel ? '' : ' disabled') + '>Aktifkan kembali</button><button class="btn soft sm" data-act="ktBlast"' + (nSel ? '' : ' disabled') + '>' + ico('send', 14) + ' Blast ke terpilih</button><button class="btn sec sm" data-act="ktCsv">' + ico('download', 14) + ' Ekspor CSV</button></div>';
  return bulk + (d.rows.length ? '<div class="tw"><table class="tbl"><thead><tr><th style="width:38px"></th><th>Kontak</th><th class="hide-m">Peran</th><th>WhatsApp</th><th class="hide-m">Email</th><th class="hide-m">Pesan</th><th class="hide-m">Terakhir</th><th></th></tr></thead><tbody>' + d.rows.map(function (u) {
    return '<tr><td><input type="checkbox" class="chk" style="width:18px;height:18px;accent-color:var(--pri)" data-ch="ktPilih" data-id="' + esc(u.id) + '" aria-label="Pilih ' + esc(u.nama) + '"' + (sel[u.id] ? ' checked' : '') + '></td><td><div class="row">' + Ui.avatar(u.nama, 's') + '<div><div class="b">' + esc(u.nama) + (u.status === 'nonaktif' ? ' <span class="badge b-gray">Nonaktif</span>' : '') + '</div><div class="sm mute">' + esc(u.jenjang_id ? K.jenjangNama(u.jenjang_id) : '') + '</div></div></div></td><td class="hide-m"><span class="pill">' + esc(Ui.ROLE_L[u.role]) + '</span></td><td><div class="sm">' + (u.no_wa ? '<a href="https://wa.me/' + esc(Pages.hp62(u.no_wa)) + '" target="_blank" rel="noopener noreferrer" aria-label="Buka WhatsApp ' + esc(u.nama) + '">' + esc(u.no_wa) + '</a>' : '-') + '</div>' + Pages.ntBadgeWA(u) + (u.ganda ? ' <span class="badge b-amb">Ganda</span>' : '') + '</td><td class="hide-m sm">' + (u.email_valid ? esc(u.email) : '<span class="mute">-</span>') + '</td><td class="hide-m">' + u.pesan + '</td><td class="hide-m sm mute">' + (u.terakhir ? esc(Wkt.rel(u.terakhir)) : '-') + '</td><td class="tr" style="white-space:nowrap"><button class="iconbtn" data-act="ktDetail" data-id="' + esc(u.id) + '" aria-label="Detail dan riwayat ' + esc(u.nama) + '">' + ico('eye', 18) + '</button></td></tr>';
  }).join('') + '</tbody></table></div>' + Ui.pager(d.total, d.halaman, d.per, 'ktPg') : Ui.empty('users', 'Tidak ada kontak yang cocok.'));
};
Pages.ntKontakMuat = function (parsial) {
  var f = V.nt.kontak, fKey = JSON.stringify(f), isDef = !f.cari && !f.role && !f.jenjang_id && !f.statusWA && !f.optOut && !f.masalah && f.halaman === 1;
  NT.kontakKey = fKey;
  var prevH = NT.kontak ? K.hash(JSON.stringify(NT.kontak)) : '';
  Api.call('kontak.list', f).then(function (r) {
    if (!r.success || NT.kontakKey !== fKey) return;
    NT.kontak = r.data;
    var nh = isDef && K.cache ? K.cache.set('nt_kontak', r.data, S.boot && S.boot.versi) : K.hash(JSON.stringify(r.data));
    if (parsial) {
      var tb = document.getElementById('nt-kt-tbl');
      if (tb) { tb.innerHTML = Pages.ntKontakTbl(NT.kontak); return; }
    }
    if (!prevH || prevH !== nh) Ui.safeRender();
  });
};
Pages.ntKontak = function () {
  var f = V.nt.kontak, fKey = JSON.stringify(f), isDef = !f.cari && !f.role && !f.jenjang_id && !f.statusWA && !f.optOut && !f.masalah && f.halaman === 1;
  if (isDef && !NT.kontak && K.cache) { var ck = K.cache.get('nt_kontak'); if (ck && ck.d) NT.kontak = ck.d; }
  if (NT.kontakKey !== fKey || (isDef && (!NT.kontak || !K.cache.fresh('nt_kontak', 45000)))) Pages.ntKontakMuat(false);
  var d = NT.kontak; if (!d) return '<div class="card">' + Ui.skel(5, 50) + '</div>';
  var k = d.kpi;
  var kpi = '<div class="g g4 m2 mb" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + [['Total kontak', k.total, 'users', ''], ['WA terdaftar', k.wa_terdaftar, 'circleCheck', 'ok'], ['Belum dicek', k.belum_cek, 'help', ''], ['Tidak terdaftar', k.wa_tidak, 'alert', 'amb'], ['Opt-out', k.opt_out, 'bell', ''], ['Tanpa kontak', k.tanpa_kontak, 'x', 'amb']].map(function (x) { return '<div class="card stat"><div class="top2" style="padding:14px"><span class="ibox ' + x[3] + '">' + ico(x[2], 18) + '</span><div><div class="mute sm">' + x[0] + '</div><div class="num" style="font-size:22px;line-height:28px">' + x[1] + '</div></div></div></div>'; }).join('') + '</div>';
  var toolbar = '<div class="toolbar"><div class="iw grow" style="min-width:160px"><span>' + ico('search', 16) + '</span><input class="inp sm" style="width:100%;padding-left:38px" placeholder="Cari nama, email, nomor" aria-label="Cari kontak" value="' + esc(f.cari) + '" data-in="ktQ"></div><select class="sel sm" aria-label="Peran" data-ch="ktF" data-k="role">' + Ui.opt([['peserta', 'Peserta'], ['ortu', 'Orang tua'], ['pengajar', 'Pengajar'], ['admin', 'Admin']], 0, 1, f.role, 'Semua peran') + '</select><select class="sel sm" aria-label="Jenjang" data-ch="ktF" data-k="jenjang_id">' + Ui.opt(S.boot.jenjang, 'id', 'nama', f.jenjang_id, 'Semua jenjang') + '</select><select class="sel sm" aria-label="Status WhatsApp" data-ch="ktF" data-k="statusWA">' + Ui.opt([['Terdaftar', 'Terdaftar'], ['Belum dicek', 'Belum dicek'], ['Tidak Terdaftar', 'Tidak terdaftar'], ['Tanpa WA', 'Tanpa WA']], 0, 1, f.statusWA, 'Semua status WA') + '</select><label class="chk sm"><input type="checkbox" data-ch="ktF" data-k="masalah" ' + (f.masalah ? 'checked' : '') + '> Bermasalah</label><label class="chk sm"><input type="checkbox" data-ch="ktF" data-k="optOut" ' + (f.optOut ? 'checked' : '') + '> Opt-out</label></div>';
  return kpi + '<section class="card flush">' + toolbar + '<div id="nt-kt-tbl">' + Pages.ntKontakTbl(d) + '</div></section>';
};
Pages.hp62 = function (v) { var s = String(v || '').replace(/[^0-9]/g, ''); return s.indexOf('0') === 0 ? '62' + s.slice(1) : s; };
Acts.ktQ = Ui.debounce(function (el) { V.nt.kontak.cari = el.value; V.nt.kontak.halaman = 1; Pages.ntKontakMuat(true); }, 250);
Acts.ktF = function (el) { V.nt.kontak[el.dataset.k] = el.type === 'checkbox' ? (el.checked ? (el.dataset.k === 'masalah' ? 'ya' : 'YA') : '') : el.value; V.nt.kontak.halaman = 1; Ui.render(); };
Acts.ktPg = function (el) { V.nt.kontak.halaman = Number(el.dataset.p); Ui.render(); };
Acts.ktPilih = function (el) { if (el.checked) V.nt.sel[el.dataset.id] = 1; else delete V.nt.sel[el.dataset.id]; var tb = document.getElementById('nt-kt-tbl'); if (tb && NT.kontak) tb.innerHTML = Pages.ntKontakTbl(NT.kontak); else Ui.render(); };
Acts.ktPilihSemua = async function () { var r = await Api.call('kontak.list', Object.assign({}, V.nt.kontak, { semuaIds: true })); if (r.success) { V.nt.sel = {}; (r.data.semuaIds || []).forEach(function (i) { V.nt.sel[i] = 1; }); Ui.toast((r.data.semuaIds || []).length + ' kontak dipilih.', 'ok'); Ui.render(); } };
Acts.ktKosong = function () { V.nt.sel = {}; Ui.render(); };
Acts.ktCek = async function (el) {
  var ids = Object.keys(V.nt.sel).slice(0, 50); Ui.sibuk(el, true, 'Mengecek...'); var r = await Api.call('wa.validate', { ids: ids }, { write: true }); Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message, 'err'); Ui.toast(r.message, 'ok'); K.cache.del('nt_kontak'); NT.kontakKey = ''; Ui.render();
};
Acts.ktOpt = async function (el) { var ids = Object.keys(V.nt.sel); var r = await K.aksi('kontak.optout', { ids: ids, nilai: el.dataset.v }, { btn: el, toast: false }); if (r) { Ui.toast(r.message, 'ok'); K.cache.del('nt_kontak'); NT.kontakKey = ''; Ui.render(); } };
Acts.ktBlast = function () { NT.blastIdsDariKontak = Object.assign({}, V.nt.sel); location.hash = '#/notifikasi/blast'; };
Acts.ktCsv = async function (el) {
  Ui.sibuk(el, true, 'Menyiapkan...');
  var r = await Api.call('kontak.list', Object.assign({}, V.nt.kontak, { ekspor: true }));
  Ui.sibuk(el, false);
  var rows = (r && r.success && r.data && r.data.rows) ? r.data.rows : ((NT.kontak && NT.kontak.rows) || []);
  Ui.unduhBlob('kontak.csv', new Blob([Ui.toCsv(['Nama', 'Peran', 'Email', 'WhatsApp', 'Status WA', 'Opt-out', 'Jumlah pesan'], rows.map(function (u) { return [u.nama, u.role, u.email, u.no_wa, u.status_wa || (u.wa_valid ? 'Belum dicek' : 'Tanpa WA'), u.opt_out, u.pesan]; }))], { type: 'text/csv;charset=utf-8' }));
};
Acts.ktDetail = async function (el) {
  var r = await Api.call('kontak.detail', { id: el.dataset.id }); if (!r.success) return Ui.toast(r.message, 'err'); var k = r.data.kontak;
  Ui.modal({ title: k.nama, drawer: true, body: '<div class="col sm" style="gap:6px"><div class="row sp"><span class="mute">Peran</span><b>' + esc(Ui.ROLE_L[k.role]) + '</b></div><div class="row sp"><span class="mute">Email</span><b>' + esc(k.email) + '</b></div><div class="row sp"><span class="mute">WhatsApp</span><b>' + esc(k.no_wa || '-') + '</b></div><div class="row sp"><span class="mute">Status WA</span>' + Pages.ntBadgeWA(k) + '</div><div class="row sp"><span class="mute">Opt-out</span><b>' + (k.opt_out === 'YA' ? 'Ya' : 'Tidak') + '</b></div></div><h3 style="margin-top:8px">Riwayat pesan</h3>' + (r.data.riwayat.length ? r.data.riwayat.map(function (x) { return '<div class="lrow" style="align-items:flex-start"><span class="badge ' + (x.kanal === 'WA' ? 'b-ok' : 'b-pri') + '">' + (x.kanal === 'WA' ? 'WA' : 'Email') + '</span><div class="grow"><div class="t">' + esc(x.label) + ' <span class="badge ' + (x.status === 'Terkirim' ? 'b-ok' : x.status === 'Gagal' ? 'b-err' : 'b-gray') + '">' + esc(x.status) + '</span></div><div class="s">' + esc(Wkt.fmt(x.waktu)) + '</div><div class="sm pre" style="margin-top:4px;color:var(--ink2)">' + esc(String(x.pesan).slice(0, 200)) + '</div></div></div>'; }).join('') : Ui.empty('mail', 'Belum ada pesan untuk kontak ini.')), foot: '<button class="btn" data-act="modalX">Tutup</button>' });
};

/* =================== KONFIGURASI =================== */
Pages.ntKonfig = function () {
  var c = NT.cfg, jam = []; for (var i = 0; i < 24; i++) jam.push([i, (i < 10 ? '0' : '') + i + ':00']);
  var wa = '<section class="card"><div class="chead"><span class="ibox ok">' + ico('send') + '</span><h2 class="grow">WhatsApp (Fonnte)</h2>' + NT.sw(c.waAktif, 'cfgSw', 'data-k="waAktif"', 'Saklar utama WhatsApp') + '</div><div class="col"><div class="fld"><label for="cf-token">Token Fonnte</label>' + (c.adaToken && !NT.draf.gantiToken ? '<div class="row gap8"><span class="kode" style="flex:1;font-size:15px;letter-spacing:.05em;text-align:left">' + esc(c.tokenMask) + '</span><button class="btn sec sm" data-act="cfgTokenGanti">Ganti</button><button class="btn sec sm" data-act="cfgTokenHapus">Hapus</button></div>' : '<div class="row gap8">' + Ui.pw('cf-token', 'Tempel token dari dashboard Fonnte', 'off') + (c.adaToken ? '<button type="button" class="btn sec sm" data-act="cfgTokenBatal">Batal</button>' : '') + '</div>') + '<span class="hint">Token disimpan aman di server (Script Properties) dan tidak pernah ditampilkan lagi. Dapatkan di fonnte.com.</span></div>' +
    '<div class="fld"><label>Ukuran batch bawaan</label>' + NT.seg([10, 20, 50], c.batchDefault, 'cfgBatch') + '</div><div class="fld"><label for="cf-jeda">Jeda antarpesan blast (detik)</label><input class="inp" id="cf-jeda" value="' + esc(c.jeda) + '" placeholder="5 atau 3-8"></div><div class="row sp"><span>Cek otomatis nomor yang baru ditambahkan</span>' + NT.sw(c.deteksiOtomatis, 'cfgSw', 'data-k="deteksiOtomatis"', 'Deteksi otomatis') + '</div>' +
    '<div class="row wrap gap8"><button class="btn soft sm" data-act="cfgDevice">' + ico('circleCheck', 14) + ' Cek perangkat</button></div><div class="fld"><label for="cf-tes-wa">Kirim pesan uji ke nomor</label><div class="row gap8"><input class="inp" id="cf-tes-wa" placeholder="08xxxxxxxxxx" inputmode="tel"><button class="btn sec" data-act="cfgTesWA">Kirim</button></div></div><div id="cf-dev">' + (NT.dev ? (NT.dev.ok ? '<div class="callout info">' + ico('circleCheck', 18) + '<div class="sm">Nomor: <b>' + esc(NT.dev.d.device) + '</b> · Status: <b>' + esc(NT.dev.d.status) + '</b> · Paket: ' + esc(NT.dev.d.paket) + ' · Sisa kuota: ' + esc(NT.dev.d.kuota) + ' · Berlaku s.d.: ' + esc(NT.dev.d.kadaluarsa) + '</div></div>' : '<div class="callout err">' + ico('alert', 18) + '<div class="sm">' + esc(NT.dev.pesan) + '</div></div>') : '') + '</div></div></section>';
  var em = '<section class="card"><div class="chead"><span class="ibox">' + ico('mail') + '</span><h2 class="grow">Email</h2>' + NT.sw(c.emailAktif, 'cfgSw', 'data-k="emailAktif"', 'Saklar utama Email') + '</div><div class="col"><div class="fld"><label for="cf-pengirim">Nama pengirim</label><input class="inp" id="cf-pengirim" maxlength="60" value="' + esc(c.namaPengirim) + '" placeholder="' + esc(K.namaApp()) + '"></div><div class="callout info">' + ico('info', 18) + '<div class="sm">Email dikirim lewat akun Google pemilik aplikasi. Sisa kuota hari ini: <b>' + c.kuotaEmail + '</b> (akun Gmail biasa ±100/hari, Workspace lebih besar). Antrean otomatis berhenti saat kuota habis dan lanjut esok hari.</div></div><div class="fld"><label for="cf-tes-em">Kirim email uji ke</label><div class="row gap8"><input class="inp" id="cf-tes-em" type="email" placeholder="nama@email.com"><button class="btn sec" data-act="cfgTesEmail">Kirim</button></div></div></div></section>';
  var um = '<section class="card"><div class="chead"><span class="ibox amb">' + ico('settings') + '</span><h2 class="grow">Umum</h2></div><div class="col"><div class="fld"><label for="cf-url">Alamat situs (untuk variabel {link})</label><div class="row gap8"><input class="inp" id="cf-url" value="' + esc(c.appUrl) + '" placeholder="https://username.github.io/lms"><button class="btn sec" data-act="cfgUrl">Pakai alamat ini</button></div></div><div class="fld"><label for="cf-jam">Jam pengingat harian dijalankan</label><select class="sel" id="cf-jam">' + Ui.opt(jam, 0, 1, c.jamKirim) + '</select><span class="hint">Pengingat tenggat, peserta pasif, dan kelas tuntas dijalankan sekali sehari mulai jam ini (' + Wkt.zona() + ').</span></div><div class="row sp"><span>Pengirim otomatis (trigger tiap 1 menit)</span><span class="badge ' + (c.trigger ? 'b-ok' : 'b-amb') + '">' + (c.trigger ? 'Terpasang' : 'Belum terpasang') + '</span></div>' + (!c.trigger ? '<p class="hint">Terpasang otomatis saat Anda menyimpan dengan WhatsApp/Email aktif. Bila gagal, jalankan fungsi <code>aktifkanNotifikasi</code> di Apps Script.</p>' : '') + '</div></section>';
  return '<div class="g g2" style="align-items:start"><div class="col" style="gap:20px">' + wa + '</div><div class="col" style="gap:20px">' + em + um + '</div></div><div class="row mt24"><button class="btn" data-act="cfgSimpan">' + ico('check', 16) + ' Simpan konfigurasi</button></div>';
};
Acts.cfgSw = function (el) { var c = NT.cfg, k = el.dataset.k, baru = !c[k]; if (k === 'waAktif' && baru && !c.adaToken && !F('cf-token')) return Ui.toast('Isi token Fonnte dulu.', 'err'); c[k] = baru; Acts.cfgBacaForm(); Ui.render(); };
Acts.cfgBatch = function (el) { Acts.cfgBacaForm(); NT.cfg.batchDefault = Number(el.dataset.v); Ui.render(); };
Acts.cfgBacaForm = function () { var c = NT.cfg, g = function (id) { var e = document.getElementById(id); return e ? e.value : null; }; if (g('cf-jeda') != null) c.jeda = g('cf-jeda'); if (g('cf-pengirim') != null) c.namaPengirim = g('cf-pengirim'); if (g('cf-url') != null) c.appUrl = g('cf-url'); if (g('cf-jam') != null) c.jamKirim = Number(g('cf-jam')); if (g('cf-token')) NT.draf.token = g('cf-token'); };
Acts.cfgUrl = function () { var u = location.origin + location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, ''); document.getElementById('cf-url').value = u; };
Acts.cfgTokenGanti = function () { NT.draf.gantiToken = true; Ui.render(); };
Acts.cfgTokenBatal = function () { delete NT.draf.gantiToken; delete NT.draf.token; Ui.render(); };
Acts.cfgTokenHapus = async function () { if (!await Ui.konfirmasi('Hapus token Fonnte? WhatsApp akan dimatikan.', 'Hapus token', true)) return; var r = await K.aksi('notif.configSave', { token: '__HAPUS__' }, { toast: false }); if (r) { NT.cfg = r.data; Ui.toast('Token dihapus.', 'ok'); Ui.render(); } };
Acts.cfgSimpan = async function (el) {
  Acts.cfgBacaForm(); var c = NT.cfg, tokenBaru = NT.draf.token || '';
  var d = { waAktif: c.waAktif, emailAktif: c.emailAktif, batchDefault: c.batchDefault, jeda: c.jeda, deteksiOtomatis: c.deteksiOtomatis, namaPengirim: c.namaPengirim, appUrl: c.appUrl, jamKirim: c.jamKirim };
  if (tokenBaru) d.token = tokenBaru;
  var r = await K.aksi('notif.configSave', d, { btn: el, toast: false }); if (!r) return; NT.cfg = r.data; NT.draf = {}; Ui.toast(r.message, 'ok'); Ui.render();
};
Acts.cfgDevice = async function (el) {
  Ui.sibuk(el, true, 'Memeriksa...'); var r = await Api.call('wa.device', {}); Ui.sibuk(el, false);
  NT.dev = r.success ? { ok: true, d: r.data } : { ok: false, pesan: r.message }; Ui.render();
};
Acts.cfgTesWA = async function (el) { Ui.sibuk(el, true, 'Mengirim...'); var r = await Api.call('wa.test', { nomor: F('cf-tes-wa') }); Ui.sibuk(el, false); Ui.toast(r.message || (r.success ? 'Terkirim.' : 'Gagal.'), r.success ? 'ok' : 'err'); };
Acts.cfgTesEmail = async function (el) { Ui.sibuk(el, true, 'Mengirim...'); var r = await Api.call('email.test', { email: F('cf-tes-em') }); Ui.sibuk(el, false); Ui.toast(r.message || (r.success ? 'Terkirim.' : 'Gagal.'), r.success ? 'ok' : 'err'); };

/* =================== INTEGRASI: Ingatkan, ringkasan dashboard, riwayat, opt-out =================== */
Acts.ingatkan = async function (el) {
  var ids = el.dataset.ids ? el.dataset.ids.split(',') : [el.dataset.id];
  if (!await Ui.konfirmasi('Kirim pengingat belajar ke ' + (ids.length > 1 ? ids.length + ' peserta pasif' : 'peserta ini') + ' (dan orang tuanya, sesuai pengaturan alur)?', 'Kirim pengingat', false, 'Ingatkan peserta')) return;
  var r = await K.aksi('notif.ingatkan', { ids: ids }, { btn: el, toast: false }); if (r) Ui.toast(r.message, 'ok');
};
NT.muatRingkas = function () {
  if (!NT.ringkas && K.cache) { var cr = K.cache.get('nt_ringkas'); if (cr && cr.d) NT.ringkas = cr.d; }
  if (V.nRingkasReq === S.boot.versi && K.cache && K.cache.fresh('nt_ringkas', 60000)) return;
  V.nRingkasReq = S.boot.versi;
  var prevH = NT.ringkas ? K.hash(JSON.stringify(NT.ringkas)) : '';
  Api.call('notif.ringkas', {}).then(function (r) {
    if (r.success) {
      NT.ringkas = r.data;
      var nh = K.cache ? K.cache.set('nt_ringkas', r.data, S.boot.versi) : '';
      if (!prevH || prevH !== nh) Ui.safeRender();
    }
  });
};
Pages.kartuNotif = function () {
  var n = NT.ringkas, off = !n || (!n.waAktif && !n.emailAktif);
  var bar = function (ico_, label, p) { return '<div style="margin-top:10px"><div class="row sp sm"><span class="row gap8">' + ico(ico_, 14) + ' ' + label + '</span><b>' + (p == null ? '-' : p + '%') + '</b></div><div class="bar' + (label === 'WhatsApp' ? ' ok' : '') + '"><i style="width:' + (p || 0) + '%"></i></div></div>'; };
  return '<section class="card"><div class="chead"><span class="ibox">' + ico('bell') + '</span><h2 class="grow">Performa Notifikasi</h2>' + (n && n.gagal ? '<span class="badge b-err">' + n.gagal + ' gagal</span>' : '') + '</div>' + (!n ? Ui.skel(2, 30) : off ? '<div class="callout info">' + ico('info', 18) + '<div class="sm">Notifikasi belum aktif. <a href="#/notifikasi/konfigurasi" style="text-decoration:underline">Atur sekarang</a>.</div></div>' : '<div class="sm mute">7 hari terakhir · ' + n.terkirim + ' terkirim · ' + n.menunggu + ' menunggu</div>' + bar('send', 'WhatsApp', n.persenWA) + bar('mail', 'Email', n.persenEmail)) + '<a class="btn gh sm mt16" href="#/notifikasi/log">Lihat log ' + ico('arrowR', 14) + '</a></section>';
};
Pages.riwayatNotif = function () {
  if (!NT.riwayat && K.cache) { var cr = K.cache.get('nt_riwayat'); if (cr && cr.d) NT.riwayat = cr.d; }
  if (!NT.riwayatReq || (K.cache && !K.cache.fresh('nt_riwayat', 60000))) {
    NT.riwayatReq = 1;
    var prevH = NT.riwayat ? K.hash(JSON.stringify(NT.riwayat)) : '';
    Api.call('notif.riwayatSaya', {}).then(function (r) {
      if (r.success) {
        NT.riwayat = r.data;
        var nh = K.cache ? K.cache.set('nt_riwayat', r.data, S.boot && S.boot.versi) : '';
        if (!prevH || prevH !== nh) Ui.safeRender();
      }
    });
  }
  var l = NT.riwayat;
  return '<section class="card"><div class="chead"><span class="ibox">' + ico('bell') + '</span><h2 class="grow">Riwayat Notifikasi</h2></div>' + (!l ? Ui.skel(2, 40) : l.length ? l.slice(0, 6).map(function (x) { return '<div class="lrow" style="align-items:flex-start"><span class="badge ' + (x.kanal === 'WA' ? 'b-ok' : 'b-pri') + '">' + (x.kanal === 'WA' ? 'WA' : 'Email') + '</span><div class="grow"><div class="t">' + esc(x.label) + '</div><div class="s">' + esc(Wkt.rel(x.waktu)) + '</div><div class="sm pre" style="color:var(--ink2);margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(x.pesan) + '</div></div></div>'; }).join('') : Ui.empty('bell', 'Belum ada notifikasi untuk Anda.')) + '</section>';
};
