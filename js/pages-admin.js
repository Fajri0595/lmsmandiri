/** pages-admin.js: Pengguna (+impor CSV), Pengaturan, Jenjang, dan Profil. */

/* =================== PENGGUNA =================== */
Pages.pengguna = function () {
  var b = S.boot; V.usr = V.usr || { q: '', role: '', status: '', page: 1 };
  var kanan = '<button class="btn sec" data-act="impForm">' + ico('upload', 16) + ' Impor CSV</button><button class="btn" data-act="userForm">' + ico('plus', 16) + ' Tambah Pengguna</button>';
  return P.head('Pengguna', 'Kelola akun peserta, pengajar, orang tua, dan admin.', kanan) +
    '<div class="card flush"><div class="toolbar"><div class="iw grow" style="min-width:200px"><span>' + ico('search', 18) + '</span><input class="inp" placeholder="Cari nama atau email" aria-label="Cari nama atau email pengguna" value="' + esc(V.usr.q) + '" data-in="usrQ"></div><select class="sel sm" aria-label="Filter peran pengguna" data-ch="usrF" data-k="role">' + Ui.opt([['admin', 'Admin'], ['pengajar', 'Pengajar'], ['peserta', 'Peserta'], ['ortu', 'Orang Tua']], 0, 1, V.usr.role, 'Semua peran') + '</select><select class="sel sm" aria-label="Filter status pengguna" data-ch="usrF" data-k="status">' + Ui.opt([['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], 0, 1, V.usr.status, 'Semua status') + '</select></div><div id="usr-tbl">' + Pages.usrTbl() + '</div></div>';
};
Pages.usrTbl = function () {
  var b = S.boot, f = V.usr, q = f.q.toLowerCase();
  var rows = b.users.filter(function (u) { return (!f.role || u.role === f.role) && (!f.status || u.status === f.status) && (!q || (u.nama + ' ' + u.email).toLowerCase().indexOf(q) > -1); });
  rows = Ui.sortBy(rows, 'pengguna', function (u, k) { return k === 'jenjang' ? (u.jenjang_id ? K.jenjangNama(u.jenjang_id) : '') : k === 'terakhir' ? (u.terakhir_aktif || '') : (u[k] || ''); });
  var pg = Ui.slice(rows, f.page, 10);
  if (!rows.length) return Ui.empty('users', 'Tidak ada pengguna yang cocok.');
  return '<div class="tw"><table class="tbl"><thead><tr>' + Ui.th('Pengguna', 'pengguna', 'nama') + Ui.th('Peran', 'pengguna', 'role') + Ui.th('Jenjang', 'pengguna', 'jenjang').replace('class="sortable', 'class="hide-m sortable') + '<th class="hide-m">WhatsApp</th>' + Ui.th('Aktif terakhir', 'pengguna', 'terakhir').replace('class="sortable', 'class="hide-m sortable') + Ui.th('Status', 'pengguna', 'status') + '<th></th></tr></thead><tbody>' + pg.map(function (u) {
    var namaEl = u.role === 'peserta' ? '<button type="button" class="name-btn" data-act="pesertaProfil" data-id="' + esc(u.id) + '" title="Lihat profil akademik">' + esc(u.nama) + '</button>' : '<div class="b">' + esc(u.nama) + '</div>';
    return '<tr><td><div class="row">' + Ui.avatar(u.nama, 's') + '<div>' + namaEl + '<div class="sm mute">' + esc(u.email) + '</div></div></div></td><td><span class="pill">' + esc(Ui.ROLE_L[u.role]) + '</span></td><td class="hide-m">' + (u.jenjang_id ? esc(K.jenjangNama(u.jenjang_id)) : '-') + '</td><td class="hide-m">' + esc(u.no_wa || '-') + '</td><td class="hide-m sm mute">' + esc(Wkt.rel(u.terakhir_aktif)) + '</td><td>' + Ui.badge(u.status) + '</td><td class="tr" style="white-space:nowrap">' + (u.role === 'peserta' ? '<button type="button" class="iconbtn" title="Profil akademik" aria-label="Lihat profil akademik ' + esc(u.nama) + '" data-act="pesertaProfil" data-id="' + esc(u.id) + '">' + ico('eye', 18) + '</button>' : '') + '<button class="iconbtn" title="Ubah" aria-label="Ubah ' + esc(u.nama) + '" data-act="userForm" data-id="' + esc(u.id) + '">' + ico('edit', 18) + '</button><button class="iconbtn" title="Buat PIN baru" aria-label="Buat PIN baru untuk ' + esc(u.nama) + '" data-act="userReset" data-id="' + esc(u.id) + '">' + ico('key', 18) + '</button><button class="iconbtn" title="' + (u.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan') + '" aria-label="' + (u.status === 'aktif' ? 'Nonaktifkan ' : 'Aktifkan ') + esc(u.nama) + '" data-act="userStatus" data-id="' + esc(u.id) + '">' + ico(u.status === 'aktif' ? 'lock' : 'check', 18) + '</button></td></tr>';
  }).join('') + '</tbody></table></div>' + Ui.pager(rows.length, f.page, 10, 'usrPg');
};
Pages.refresh = Pages.refresh || {}; Pages.refresh.pengguna = function () { document.getElementById('usr-tbl').innerHTML = Pages.usrTbl(); };
Acts.usrQ = Ui.debounce(function (el) { V.usr.q = el.value; V.usr.page = 1; document.getElementById('usr-tbl').innerHTML = Pages.usrTbl(); }, 100);
Acts.usrF = function (el) { V.usr[el.dataset.k] = el.value; V.usr.page = 1; document.getElementById('usr-tbl').innerHTML = Pages.usrTbl(); };
Acts.usrPg = function (el) { V.usr.page = Number(el.dataset.p); document.getElementById('usr-tbl').innerHTML = Pages.usrTbl(); };

/* ---------- Slide Drawer Profil Akademik Peserta ---------- */
Pages.pesertaProfilBody = function (id) {
  var b = S.boot, X = K.ix(b);
  var u = X.users[id] || (b.direktori || []).find(function (x) { return x.id === id; });
  if (!u) return Ui.empty('user', 'Data peserta tidak ditemukan.');
  var kids = X.kelasByPeserta[id] || [];
  var progRows = S.lap ? (S.lap.progres || []).filter(function (r) { return r.peserta_id === id; }) : null;
  var progMap = {}; if (progRows) progRows.forEach(function (r) { progMap[r.kelas_id] = r; });
  var kmpRows = S.nilai ? (S.nilai || []).filter(function (r) { return r.peserta_id === id && r.terbaru; }).sort(function (a, c) { return (c.waktu || '') > (a.waktu || '') ? 1 : -1; }) : null;
  var pasifInfo = (b.pasif || []).find(function (p) { return p.peserta_id === id; }) || (S.lap && (S.lap.pasif || []).find(function (p) { return p.peserta_id === id; }));

  var waClean = String(u.no_wa || '').replace(/\D/g, '');
  if (waClean.indexOf('0') === 0) waClean = '62' + waClean.slice(1);
  var waChip = waClean.length >= 10 ? '<a class="pill" href="https://wa.me/' + esc(waClean) + '" target="_blank" rel="noopener noreferrer">' + ico('send', 12) + ' ' + esc(u.no_wa) + '</a>' : '';

  var terakhir = u.terakhir_aktif || (progRows && progRows[0] ? progRows[0].terakhir_aktif : '');
  var head = '<div class="pprof-head">' + Ui.avatar(u.nama, 'l') + '<div class="grow" style="min-width:0"><div class="b" style="font-size:16px">' + esc(u.nama) + '</div>' +
    (u.email ? '<div class="sm mute trunc">' + esc(u.email) + '</div>' : '') +
    '<div class="row wrap gap8 mt8">' +
      (u.status ? Ui.badge(u.status) : '') +
      (u.jenjang_id ? '<span class="pill">' + esc(K.jenjangNama(u.jenjang_id)) + '</span>' : '') +
      waChip +
      (pasifInfo ? '<span class="badge b-amb">' + (pasifInfo.hari > 999 ? 'Belum mulai' : pasifInfo.hari + ' hari pasif') + '</span>' : '') +
    '</div>' +
    '<div class="sm mute mt8">Aktif terakhir: <b>' + esc(terakhir ? Wkt.rel(terakhir) : 'belum pernah') + '</b></div>' +
  '</div></div>';

  var avgProg = progRows && progRows.length ? Math.round(progRows.reduce(function (s, r) { return s + (r.persen || 0); }, 0) / progRows.length) + '%' : (progRows ? '-' : '...');
  var nilaiArr = kmpRows ? kmpRows.filter(function (r) { return r.status === 'dinilai' && r.nilai != null; }) : null;
  var avgNilai = nilaiArr ? (nilaiArr.length ? Math.round(nilaiArr.reduce(function (s, r) { return s + Number(r.nilai); }, 0) / nilaiArr.length) + '/100' : '-') : '...';
  var presRows = S.lap && S.lap.presensi ? S.lap.presensi.filter(function (r) { return r.peserta_id === id && r.total > 0; }) : null;
  var avgPres = presRows ? (presRows.length ? Math.round(presRows.reduce(function (s, r) { return s + r.persen; }, 0) / presRows.length) + '%' : '-') : '...';

  var kpis = '<div class="pprof-kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))">' +
    '<div class="pprof-kpi"><span class="sm mute">Kelas</span><b>' + kids.length + '</b></div>' +
    '<div class="pprof-kpi"><span class="sm mute">Progres</span><b>' + avgProg + '</b></div>' +
    '<div class="pprof-kpi"><span class="sm mute">Kehadiran</span><b>' + avgPres + '</b></div>' +
    '<div class="pprof-kpi"><span class="sm mute">Rata nilai</span><b>' + avgNilai + '</b></div>' +
  '</div>';

  var klsSec = '<div class="pprof-sec"><div class="row sp" style="margin-bottom:8px"><h3>Kelas & Progres</h3><span class="sm mute">' + kids.length + ' kelas</span></div>';
  if (!kids.length) {
    klsSec += Ui.empty('school', 'Peserta belum terdaftar di kelas mana pun.');
  } else if (!progRows) {
    klsSec += Ui.skel(Math.min(kids.length, 3), 56);
  } else {
    klsSec += '<div class="col" style="gap:8px">' + kids.map(function (kid) {
      var k = X.kelas[kid], pr = progMap[kid];
      if (!k) return '';
      return '<a class="pprof-kls" href="#/kelas/' + esc(k.id) + '" data-act="modalX">' +
        '<div class="row sp gap8"><span class="b trunc">' + esc(k.nama) + '</span>' + (pr && pr.rata_nilai != null ? '<span class="badge b-ok">' + Math.round(pr.rata_nilai) + '/100</span>' : Ui.badge(k.status)) + '</div>' +
        '<div class="mt8">' + Ui.progress(pr ? pr.persen : 0, pr && pr.persen === 100) + '</div>' +
        '<div class="row sp sm mute" style="margin-top:6px"><span>' + (pr ? pr.selesai + '/' + pr.total + ' pertemuan' : '-') + '</span><span>' + (pr ? pr.tugas_terkumpul + '/' + pr.tugas_total + ' tugas' : '-') + '</span></div>' +
      '</a>';
    }).join('') + '</div>';
  }
  klsSec += '</div>';

  var tgsSec = '<div class="pprof-sec"><div class="row sp" style="margin-bottom:8px"><h3>Riwayat Tugas & Nilai</h3>' + (kmpRows ? '<span class="sm mute">' + kmpRows.length + ' tugas</span>' : '') + '</div>';
  if (!kmpRows) {
    tgsSec += Ui.skel(2, 48);
  } else if (!kmpRows.length) {
    tgsSec += Ui.empty('clipboard', 'Belum ada pengumpulan tugas.');
  } else {
    tgsSec += '<div class="col" style="gap:6px">' + kmpRows.slice(0, 6).map(function (r) {
      var chip = r.status === 'dinilai' ? Pages.gradeChip(r) : Ui.badge(r.status);
      return '<a class="lrow click" href="#/penilaian/' + esc(r.id) + '" data-act="modalX"><div class="grow" style="min-width:0"><div class="t trunc">' + esc(r.tugas_judul) + '</div><div class="s trunc">' + esc(r.kelas_nama) + ' · ' + esc(Wkt.rel(r.waktu)) + '</div></div>' + chip + '</a>';
    }).join('') + '</div>';
  }
  tgsSec += '</div>';

  return head + kpis + klsSec + tgsSec;
};
Acts.pesertaProfil = function (el) {
  var id = el.dataset.id; if (!id) return;
  var adm = S.me.role === 'admin';
  var foot = '<button type="button" class="btn soft" data-act="ingatkan" data-id="' + esc(id) + '">' + ico('bell', 15) + ' Ingatkan</button>' +
    (adm ? '<button type="button" class="btn sec" data-act="userForm" data-id="' + esc(id) + '">' + ico('edit', 15) + ' Ubah</button>' : '') +
    '<button type="button" class="btn" data-act="modalX">Tutup</button>';
  Ui.modal({ title: 'Profil Akademik Peserta', drawer: true, tag: 'pprof:' + id, body: '<div id="pprof-body" data-id="' + esc(id) + '">' + Pages.pesertaProfilBody(id) + '</div>', foot: foot });
  if (!S.lap || !S.nilai) {
    Sync.muatBerat('all').then(function () {
      var box = document.getElementById('pprof-body');
      if (box && box.dataset.id === id) box.innerHTML = Pages.pesertaProfilBody(id);
    });
  }
};

Acts.userForm = function (el) {
  var b = S.boot, id = el.dataset.id, u = id ? b.users.find(function (x) { return x.id === id; }) : { role: 'peserta' }, ortu = b.users.filter(function (x) { return x.role === 'ortu' && x.status === 'aktif'; });
  var self = id && id === S.me.id;
  var body = '<div class="fld"><label>Nama lengkap *</label><input class="inp" id="uf-nama" value="' + esc(u.nama || '') + '"></div><div class="fld"><label>Email *</label><input type="email" class="inp" id="uf-email" value="' + esc(u.email || '') + '" autocomplete="off"></div>' +
    '<div class="g g2" style="gap:12px"><div class="fld"><label>Peran *</label><select class="sel" id="uf-role" data-ch="ufRole"' + (self ? ' disabled' : '') + '>' + Ui.opt([['peserta', 'Peserta'], ['pengajar', 'Pengajar'], ['ortu', 'Orang Tua'], ['admin', 'Admin']], 0, 1, u.role) + '</select></div><div class="fld"><label>Jenjang</label><select class="sel" id="uf-jenjang">' + Ui.opt(b.jenjang, 'id', 'nama', u.jenjang_id, 'Tidak ada') + '</select></div></div>' +
    '<div class="fld"><label>Nomor WhatsApp</label><input class="inp" id="uf-wa" value="' + esc(u.no_wa || '') + '" placeholder="08xxxxxxxxxx" inputmode="tel"></div>' +
    '<div class="fld" id="uf-ortu-w"' + (u.role === 'peserta' ? '' : ' hidden') + '><label id="uf-ortu-l">Orang tua / wali</label>' + (ortu.length ? '<div class="chips" id="uf-ortu" role="group" aria-labelledby="uf-ortu-l">' + ortu.map(function (o) { var on = String(u.ortu_id || '').split(',').indexOf(o.id) > -1; return '<button type="button" class="chip ' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="ufOrtu" data-id="' + esc(o.id) + '">' + esc(o.nama) + '</button>'; }).join('') + '</div>' : '<span class="mute sm">Belum ada akun Orang Tua. Buat dulu dengan peran Orang Tua.</span>') + '<span class="hint">Satu peserta boleh punya lebih dari satu orang tua/wali. Orang tua hanya bisa melihat (tidak mengubah).</span></div>' +
    (id ? '' : '<div class="callout info">' + ico('info', 18) + '<div id="uf-kred-hint">' + (u.role === 'admin' || u.role === 'pengajar' ? 'Kata sandi awal (10 karakter huruf + angka) dibuat otomatis dan hanya tampil sekali setelah disimpan.' : 'PIN awal (6 digit angka) dibuat otomatis dan hanya tampil sekali setelah disimpan.') + '</div></div>');
  Ui.modal({ title: id ? 'Ubah Pengguna' : 'Tambah Pengguna', drawer: true, body: body, foot: '<button class="btn sec" data-act="modalX">Batal</button><button class="btn" data-act="userSimpan" data-id="' + esc(id || '') + '">Simpan</button>' });
};
Acts.ufOrtu = function (el) { el.classList.toggle('on'); el.setAttribute('aria-pressed', el.classList.contains('on')); };
Acts.ufRole = function (el) {
  document.getElementById('uf-ortu-w').hidden = el.value !== 'peserta';
  var h = document.getElementById('uf-kred-hint');
  if (h) h.textContent = (el.value === 'admin' || el.value === 'pengajar')
    ? 'Kata sandi awal (10 karakter huruf + angka) dibuat otomatis dan hanya tampil sekali setelah disimpan.'
    : 'PIN awal (6 digit angka) dibuat otomatis dan hanya tampil sekali setelah disimpan.';
};
Acts.userSimpan = async function (el) {
  var id = el.dataset.id, b = S.boot, role = F('uf-role') || (b.users.find(function (x) { return x.id === id; }) || {}).role;
  var data = { id: id || undefined, nama: F('uf-nama').trim(), email: F('uf-email').trim(), role: role, jenjang_id: F('uf-jenjang'), no_wa: F('uf-wa'), ortu_ids: Array.prototype.map.call(document.querySelectorAll('#uf-ortu .chip.on'), function (c) { return c.dataset.id; }) };
  if (!data.nama) return Ui.toast('Nama wajib diisi.', 'err');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) return Ui.toast('Format email tidak valid.', 'err');
  var r = await K.aksi('user.simpan', data, { btn: el, toast: !!id }); if (!r) return;
  if (id) b.users = b.users.map(function (x) { return x.id === id ? r.data.user : x; }); else b.users.push(r.data.user);
  K.dirty(); K.save(); Ui.closeModal(); Ui.render();
  if (r.data.kode) Pages.tampilKode(r.data.user.nama, r.data.user.email, r.data.kode, r.data.user.role);
};
Pages.tampilKode = function (nama, email, kode, role) {
  var kuat = role === 'admin' || role === 'pengajar', lbl = kuat ? 'Kata Sandi' : 'PIN';
  Ui.modal({ title: lbl + ' Login Pengguna', body: '<p>Berikan ' + (kuat ? 'kata sandi' : 'PIN 6 digit') + ' ini kepada <b>' + esc(nama) + '</b> (' + esc(email) + '). ' + lbl + ' <b>hanya tampil sekali</b> dan tidak bisa dilihat lagi.</p><div class="kode" id="kode-teks">' + esc(kode) + '</div><div class="callout">' + ico('alert', 18) + '<div>Sarankan pengguna mengganti ' + lbl.toLowerCase() + ' ini di menu Profil setelah masuk pertama kali.</div></div>', foot: '<button class="btn sec" data-act="salin" data-t="' + esc(kode) + '">' + ico('copy', 16) + ' Salin ' + lbl + '</button><button class="btn" data-act="modalX">Selesai</button>' });
};
Acts.salin = function (el) { try { navigator.clipboard.writeText(el.dataset.t); Ui.toast('Tersalin.', 'ok'); } catch (e) { var r = document.createRange(); r.selectNodeContents(document.getElementById('kode-teks')); getSelection().removeAllRanges(); getSelection().addRange(r); Ui.toast('Tekan Ctrl+C untuk menyalin.', 'warn'); } };
Acts.userReset = async function (el) {
  var u = S.boot.users.find(function (x) { return x.id === el.dataset.id; });
  var kuat = u.role === 'admin' || u.role === 'pengajar', lbl = kuat ? 'kata sandi' : 'PIN 6 digit';
  if (!await Ui.konfirmasi('Buat ' + lbl + ' baru untuk ' + u.nama + '? Akses lama tidak berlaku lagi dan semua perangkatnya dikeluarkan.', 'Buat baru')) return;
  var r = await K.aksi('user.resetKode', { id: u.id }, { toast: false }); if (r) Pages.tampilKode(u.nama, u.email, r.data.kode, u.role);
};
Acts.userStatus = async function (el) {
  var b = S.boot, u = b.users.find(function (x) { return x.id === el.dataset.id; }), baru = u.status === 'aktif' ? 'nonaktif' : 'aktif';
  if (baru === 'nonaktif' && !await Ui.konfirmasi('Nonaktifkan ' + u.nama + '? Pengguna tidak bisa masuk sampai diaktifkan kembali.', 'Nonaktifkan', true)) return;
  var lama = u.status; K.aksi('user.status', { id: u.id, status: baru }, { opt: function () { u.status = baru; }, undo: function () { u.status = lama; } });
};

/* ---------- Impor CSV ---------- */
var CSV_TEMPLATE = 'nama,email,peran,jenjang,no_wa,ortu_email\nAisyah Putri,aisyah@contoh.id,peserta,SD,081234567890,ibu.aisyah@contoh.id\nBudi Santoso,budi@contoh.id,pengajar,,081298765432,\n';
Acts.impForm = function () {
  V.imp = { rows: [] };
  Ui.modal({ title: 'Impor Pengguna dari CSV', size: 'lg', body: '<p class="ink2">Unggah file CSV berisi kolom: <b>nama, email, peran, jenjang, no_wa, ortu_email</b>. Peran: peserta / pengajar / ortu / admin. PIN 6 digit dibuat otomatis per pengguna.</p><div class="row wrap gap8"><button class="btn soft sm" data-act="impTemplate">' + ico('download', 14) + ' Unduh templat CSV</button></div><input type="file" id="imp-file" accept=".csv,text/csv" hidden data-ch="impFile"><button type="button" class="dz" data-act="impPilih" data-for="imp-file">' + ico('upload', 26) + '<div class="b" id="imp-nama" style="margin-top:6px">Klik untuk memilih file CSV</div></button><div id="imp-prev"></div>', foot: '<button class="btn sec" data-act="modalX">Tutup</button><button class="btn" id="imp-go" data-act="impMulai" disabled>Mulai impor</button>' });
};
Acts.impTemplate = function () { Ui.unduhBlob('templat-pengguna.csv', new Blob(['\ufeff' + CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' })); };
Acts.impPilih = function () { document.getElementById('imp-file').click(); };
Acts.impFile = async function (el) {
  var f = el.files[0]; if (!f) return; if (f.size > 2 * 1048576) return Ui.toast('File CSV terlalu besar (maks 2 MB).', 'err');
  var txt = await f.text(), tbl = Ui.parseCsv(txt); if (tbl.length < 2) return Ui.toast('CSV kosong atau tidak berisi data.', 'err');
  var map = { nama: 'nama', name: 'nama', email: 'email', 'e-mail': 'email', peran: 'role', role: 'role', jenjang: 'jenjang', no_wa: 'no_wa', wa: 'no_wa', hp: 'no_wa', telepon: 'no_wa', ortu_email: 'ortu_email' };
  var head = tbl[0].map(function (h) { return map[h.trim().toLowerCase()] || ''; });
  if (head.indexOf('nama') < 0 || head.indexOf('email') < 0) return Ui.toast('Kolom "nama" dan "email" wajib ada di baris pertama.', 'err');
  V.imp.rows = tbl.slice(1).map(function (r) { var o = {}; head.forEach(function (h, i) { if (h) o[h] = (r[i] || '').trim(); }); return o; }).filter(function (o) { return o.nama || o.email; });
  document.getElementById('imp-nama').textContent = f.name + ' (' + V.imp.rows.length + ' baris)';
  document.getElementById('imp-prev').innerHTML = '<div class="tw mt16"><table class="tbl"><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Jenjang</th></tr></thead><tbody>' + V.imp.rows.slice(0, 5).map(function (r) { return '<tr><td>' + esc(r.nama) + '</td><td>' + esc(r.email) + '</td><td>' + esc(r.role || 'peserta') + '</td><td>' + esc(r.jenjang || '-') + '</td></tr>'; }).join('') + '</tbody></table></div>' + (V.imp.rows.length > 5 ? '<div class="sm mute mt8">… dan ' + (V.imp.rows.length - 5) + ' baris lainnya</div>' : '');
  document.getElementById('imp-go').disabled = !V.imp.rows.length;
};
Acts.impMulai = async function (el) {
  var rows = V.imp.rows, hasil = [], lewat = [], CH = 100; Ui.sibuk(el, true, 'Mengimpor...');
  for (var i = 0; i < rows.length; i += CH) {
    var part = rows.slice(i, i + CH), r = await Api.call('user.import', { rows: part }, { write: true, timeout: 120000 });
    if (!r.success) { Ui.sibuk(el, false); return Ui.toast(r.message || 'Impor gagal.', 'err'); }
    hasil = hasil.concat(r.data.dibuat); lewat = lewat.concat(r.data.dilewati.map(function (x) { return { baris: x.baris + i, email: x.email, alasan: x.alasan }; }));
    document.getElementById('imp-nama').textContent = 'Memproses ' + Math.min(i + CH, rows.length) + ' / ' + rows.length + '...';
  }
  V.imp.hasil = hasil; Sync.soon(500); Sync.check(true);
  document.getElementById('imp-prev').innerHTML = '<div class="callout ' + (hasil.length ? 'info' : '') + ' mt16">' + ico('circleCheck', 18) + '<div><b>' + hasil.length + ' pengguna ditambahkan</b>' + (lewat.length ? ', ' + lewat.length + ' dilewati.' : '.') + ' PIN hanya tampil sekali, unduh daftarnya sekarang.</div></div>' + (hasil.length ? '<button class="btn mt16" data-act="impKode">' + ico('download', 16) + ' Unduh daftar PIN (CSV)</button>' : '') + (lewat.length ? '<div class="tw mt16"><table class="tbl"><thead><tr><th>Baris</th><th>Email</th><th>Alasan dilewati</th></tr></thead><tbody>' + lewat.slice(0, 30).map(function (x) { return '<tr><td>' + x.baris + '</td><td>' + esc(x.email) + '</td><td>' + esc(x.alasan) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '');
  Ui.sibuk(el, false); el.hidden = true; document.getElementById('imp-nama').textContent = 'Selesai';
};
Acts.impKode = function () { Ui.unduhBlob('pin-pengguna.csv', new Blob([Ui.toCsv(['nama', 'email', 'peran', 'pin'], V.imp.hasil.map(function (h) { return [h.nama, h.email, h.role, h.kode]; }))], { type: 'text/csv;charset=utf-8' })); };

/* =================== PENGATURAN =================== */
Pages.pengaturan = function () {
  var a = K.app();
  return P.head('Pengaturan', 'Atur identitas aplikasi dan aturan dasar unggahan.') +
    '<div class="g g2"><section class="card"><div class="chead"><span class="ibox">' + ico('settings') + '</span><h2 class="grow">Umum</h2></div><div class="col"><div class="fld"><label>Nama aplikasi</label><input class="inp" id="st-nama" value="' + esc(a.NAMA_APP) + '" maxlength="60"></div><div class="fld"><label>Nama lembaga / program</label><input class="inp" id="st-inst" value="' + esc(a.INSTANSI || '') + '" maxlength="80"></div><div class="fld"><label>Peserta dianggap pasif setelah (hari)</label><input type="number" min="1" max="90" class="inp" id="st-hari" value="' + esc(a.HARI_PASIF) + '"></div></div></section>' +
    '<section class="card"><div class="chead"><span class="ibox amb">' + ico('upload') + '</span><h2 class="grow">Aturan File Tugas</h2></div><div class="col"><div class="fld"><label>Batas ukuran bawaan (MB, maks 10)</label><input type="number" min="1" max="10" class="inp" id="st-mb" value="' + esc(a.MAKS_MB_BAWAAN) + '"><span class="hint">Batas 10 MB berasal dari ketentuan Apps Script. File lebih besar dikumpulkan lewat tautan Drive.</span></div><div class="fld"><label>Format bawaan (pisahkan koma)</label><input class="inp" id="st-fmt" value="' + esc(a.FORMAT_BAWAAN) + '"></div></div></section></div>' +
    '<div class="row mt24"><button class="btn" data-act="setSimpan">' + ico('check', 16) + ' Simpan pengaturan</button></div>' +
    Pages.jenjangCard() + '<section class="card mt24"><div class="chead"><span class="ibox">' + ico('info') + '</span><h2 class="grow">Informasi Sistem</h2></div><div class="g g3 sm"><div><div class="mute">Versi data</div><div class="b trunc">' + esc(String(S.boot.versi || '-').slice(-8)) + '</div></div><div><div class="mute">Sinkronisasi</div><div class="b">Otomatis tiap ' + (CFG.POLL_DETIK || 45) + ' detik</div></div><div><div class="mute">Versi Aplikasi</div><div class="b">LMS TERPADU v1.3.0</div></div></div></section>';
};
var MODE_J = { sd: 'SD · ramah anak', standar: 'SMP/SMA · dinamis', dewasa: 'Mahasiswa/Umum · ringkas' };
Pages.jenjangCard = function () {
  var b = S.boot;
  var pakai = function (id) { return b.users.filter(function (u) { return u.jenjang_id === id; }).length + b.kelas.filter(function (k) { return k.jenjang_id === id; }).length + b.jalur.filter(function (j) { return j.jenjang_id === id; }).length; };
  return '<section class="card mt24"><div class="chead"><span class="ibox">' + ico('school') + '</span><h2 class="grow">Manajemen Jenjang</h2><button class="btn sm" data-act="jenjangForm">' + ico('plus', 14) + ' Tambah jenjang</button></div><div class="tw"><table class="tbl"><thead><tr><th>Jenjang</th><th>Mode tampilan</th><th class="hide-m">Gaya bahasa</th><th>Dipakai</th><th></th></tr></thead><tbody>' + b.jenjang.map(function (j) {
    var n = pakai(j.id);
    return '<tr><td class="b">' + esc(j.nama) + '</td><td>' + esc(MODE_J[j.mode] || j.mode) + '</td><td class="hide-m sm mute">' + esc(j.gaya_bahasa || '-') + '</td><td>' + n + '</td><td class="tr" style="white-space:nowrap"><button class="iconbtn" data-act="jenjangForm" data-id="' + esc(j.id) + '" aria-label="Ubah jenjang ' + esc(j.nama) + '">' + ico('edit', 18) + '</button><button class="iconbtn" data-act="jenjangHapus" data-id="' + esc(j.id) + '" aria-label="Hapus jenjang ' + esc(j.nama) + '"' + (n ? ' disabled title="Masih dipakai"' : '') + '>' + ico('trash', 18) + '</button></td></tr>';
  }).join('') + '</tbody></table></div><p class="hint" style="padding:10px 2px 0">Mode tampilan menentukan gaya antarmuka peserta pada jenjang itu: ramah anak (SD), dinamis dengan lencana (SMP/SMA), atau ringkas dan profesional (Mahasiswa/Umum).</p></section>';
};
Acts.jenjangForm = function (el) {
  var id = el.dataset.id, j = id ? S.boot.jenjang.find(function (x) { return x.id === id; }) : { mode: 'standar' };
  Ui.modal({ title: id ? 'Ubah Jenjang' : 'Tambah Jenjang', body: '<div class="fld"><label>Nama jenjang *</label><input class="inp" id="jj-nama" maxlength="40" value="' + esc(j.nama || '') + '" placeholder="Contoh: SMK, TK/PAUD, Karyawan"></div><div class="fld"><label>Mode tampilan</label><select class="sel" id="jj-mode">' + Ui.opt([['sd', MODE_J.sd], ['standar', MODE_J.standar], ['dewasa', MODE_J.dewasa]], 0, 1, j.mode) + '</select></div><div class="fld"><label>Catatan gaya bahasa</label><input class="inp" id="jj-gaya" maxlength="120" value="' + esc(j.gaya_bahasa || '') + '" placeholder="Contoh: Bahasa santai namun sopan"></div>', foot: '<button class="btn sec" data-act="modalX">Batal</button><button class="btn" data-act="jenjangSimpan" data-id="' + esc(id || '') + '">Simpan</button>' });
};
Acts.jenjangSimpan = async function (el) {
  var id = el.dataset.id, data = { id: id || undefined, nama: F('jj-nama').trim(), mode: F('jj-mode'), gaya_bahasa: F('jj-gaya').trim() };
  if (!data.nama) return Ui.toast('Nama jenjang wajib diisi.', 'err');
  var r = await K.aksi('jenjang.simpan', data, { btn: el }); if (!r) return;
  var b = S.boot; if (id) b.jenjang = b.jenjang.map(function (x) { return x.id === id ? r.data : x; }); else b.jenjang.push(r.data);
  Ui.closeModal(); K.save(); Ui.render();
};
Acts.jenjangHapus = async function (el) {
  var id = el.dataset.id, b = S.boot, j = b.jenjang.find(function (x) { return x.id === id; });
  if (!await Ui.konfirmasi('Hapus jenjang “' + j.nama + '”?', 'Hapus', true)) return;
  var lama = b.jenjang.slice(); K.aksi('jenjang.hapus', { id: id }, { opt: function () { b.jenjang = b.jenjang.filter(function (x) { return x.id !== id; }); }, undo: function () { b.jenjang = lama; } });
};
Acts.setSimpan = async function (el) {
  var nilai = { NAMA_APP: F('st-nama').trim(), INSTANSI: F('st-inst').trim(), HARI_PASIF: F('st-hari'), MAKS_MB_BAWAAN: F('st-mb'), FORMAT_BAWAAN: F('st-fmt').trim() };
  if (!nilai.NAMA_APP) return Ui.toast('Nama aplikasi wajib diisi.', 'err');
  var r = await K.aksi('setting.simpan', { nilai: nilai }, { btn: el }); if (!r) return;
  Object.assign(S.boot.app, r.data); document.title = r.data.NAMA_APP; K.save(); Ui.render(); App.shell();
};

/* =================== PROFIL =================== */
Pages.profil = function () {
  var u = S.me, jn = u.jenjang_id ? K.jenjangNama(u.jenjang_id) : '-', dar = u.id === 'darurat';
  var info = '<section class="card"><div class="row" style="margin-bottom:16px">' + Ui.avatar(u.nama, 'l') + '<div><h2>' + esc(u.nama) + '</h2><span class="pill">' + esc(Ui.ROLE_L[u.role]) + '</span></div></div>' +
    (dar ? '' : '<div class="col" style="gap:12px"><div class="fld"><label>Nama lengkap</label><input class="inp" id="pf-nama" maxlength="80" value="' + esc(u.nama) + '" autocomplete="name"></div><div class="fld"><label>Nomor WhatsApp</label><input class="inp" id="pf-wa" inputmode="tel" value="' + esc(u.no_wa || '') + '" placeholder="08xxxxxxxxxx" autocomplete="tel"><span class="hint">10-15 digit. Dipakai untuk pengingat belajar lewat WhatsApp.</span></div><button class="btn" data-act="profilSimpan" style="align-self:flex-start">' + ico('check', 16) + ' Simpan profil</button></div>') +
    (dar ? '' : '<div class="row sp" style="margin-top:16px;gap:12px"><div><div class="b">Terima pengingat & info belajar</div><div class="sm mute">Lewat WhatsApp/Email. Pesan penting seperti nilai tetap dikirim.</div></div>' + NT.sw(u.opt_out !== 'YA', 'profilOpt', '', 'Terima pengingat dan info belajar') + '</div>') + '<div class="col sm" style="gap:10px;margin-top:16px"><div class="row sp"><span class="mute">Email</span><b>' + esc(u.email) + '</b></div>' + (u.role !== 'admin' ? '<div class="row sp"><span class="mute">Jenjang</span><b>' + esc(jn) + '</b></div>' : '') + '</div><div class="row wrap mt24" style="gap:10px"><button class="btn sec" data-act="logout">' + ico('logout', 16) + ' Keluar</button><button class="btn gh" data-act="keluarSemua">Keluar dari semua perangkat</button></div></section>';
  var kuat = u.role === 'admin' || u.role === 'pengajar';
  var kode = dar ? '<section class="card"><div class="callout">' + ico('alert', 18) + '<div>Anda masuk dengan akses darurat. Buat akun admin biasa di menu Pengguna, lalu gunakan akun itu.</div></div></section>'
    : (kuat
      ? '<section class="card"><div class="chead"><span class="ibox">' + ico('key') + '</span><h2 class="grow">Ganti Kata Sandi</h2></div><div class="col"><div class="fld"><label>Kata sandi / PIN saat ini</label>' + Ui.pw('pw-lama', 'Masukkan kata sandi atau PIN saat ini', 'current-password') + '</div><div class="fld"><label>Kata sandi baru</label>' + Ui.pw('pw-baru', 'Minimal 8 karakter (huruf + angka)', 'new-password') + '<span class="hint">Minimal 8 karakter dengan kombinasi huruf dan angka. Perangkat lain akan otomatis keluar.</span></div><div class="fld"><label>Ulangi kata sandi baru</label>' + Ui.pw('pw-ulang', 'Ulangi kata sandi baru', 'new-password') + '</div><button class="btn" data-act="gantiKode">Simpan kata sandi baru</button></div></section>'
      : '<section class="card"><div class="chead"><span class="ibox">' + ico('key') + '</span><h2 class="grow">Ganti PIN</h2></div><div class="col"><div class="fld"><label>PIN saat ini</label>' + Ui.pin('pw-lama', 'Masukkan PIN saat ini', 'current-password', 16) + '</div><div class="fld"><label>PIN baru (6 digit)</label>' + Ui.pin('pw-baru', '6 digit angka', 'new-password', 6) + '<span class="hint">Masukkan 6 digit angka. Perangkat lain akan otomatis keluar.</span></div><div class="fld"><label>Ulangi PIN baru</label>' + Ui.pin('pw-ulang', 'Ulangi 6 digit PIN baru', 'new-password', 6) + '</div><button class="btn" data-act="gantiKode">Simpan PIN baru</button></div></section>');
  return P.head('Profil', 'Kelola akun dan keamanan Anda.') + '<div class="g g2">' + info + kode + '</div>';
};
Acts.profilSimpan = async function (el) {
  var nama = F('pf-nama').trim(), wa = F('pf-wa').trim();
  if (!nama) return Ui.toast('Nama wajib diisi.', 'err');
  var r = await K.aksi('auth.ubahProfil', { nama: nama, no_wa: wa }, { btn: el }); if (!r) return;
  Object.assign(S.me, r.data.me); var b = S.boot; if (b.users) b.users = b.users.map(function (x) { return x.id === S.me.id ? Object.assign(x, r.data.me) : x; });
  K.save(); App.shell(); Ui.render();
};
Acts.profilOpt = function () {
  var u = S.me, lama = u.opt_out, baru = lama === 'YA' ? 'TIDAK' : 'YA';
  K.aksi('auth.ubahProfil', { nama: u.nama, no_wa: u.no_wa || '', opt_out: baru === 'YA' }, { opt: function () { u.opt_out = baru; }, undo: function () { u.opt_out = lama; }, toast: false, ok: function () { Ui.toast(baru === 'YA' ? 'Anda tidak lagi menerima pengingat. Pesan penting tetap dikirim.' : 'Pengingat diaktifkan kembali.', 'ok'); } });
};
Acts.gantiKode = async function (el) {
  var lama = F('pw-lama').trim(), baru = F('pw-baru').trim(), ulang = F('pw-ulang').trim();
  var kuat = S.me && (S.me.role === 'admin' || S.me.role === 'pengajar');
  if (!lama) return Ui.toast(kuat ? 'Isi kata sandi / PIN saat ini.' : 'Isi PIN saat ini.', 'err');
  if (kuat) {
    if (baru.length < 8 || baru.length > 64 || !/[A-Za-z]/.test(baru) || !/\d/.test(baru)) return Ui.toast('Kata sandi baru minimal 8 karakter dan wajib kombinasi huruf serta angka.', 'err');
  } else {
    if (!/^\d{6}$/.test(baru)) return Ui.toast('PIN baru harus terdiri dari 6 digit angka.', 'err');
  }
  if (baru !== ulang) return Ui.toast(kuat ? 'Pengulangan kata sandi baru tidak sama.' : 'Pengulangan PIN baru tidak sama.', 'err');
  var r = await K.aksi('auth.gantiKode', { lama: lama, baru: baru }, { btn: el, ok: function (d) { if (d && d.token) { Api.token = d.token; } } });
  if (r) ['pw-lama', 'pw-baru', 'pw-ulang'].forEach(function (i) { document.getElementById(i).value = ''; });
};
Acts.keluarSemua = async function () { if (!await Ui.konfirmasi('Keluarkan akun ini dari semua perangkat, termasuk perangkat ini?', 'Keluarkan semua')) return; await Api.call('auth.keluarSemua', {}, { write: true }); Acts.logout(); };

/* =================== LOG AUDIT (ADMIN) =================== */
Pages.auditTbl = function (d) {
  if (!d) return '<div style="padding:16px">' + Ui.skel(5, 44) + '</div>';
  if (!d.rows || !d.rows.length) return Ui.empty('shield', 'Tidak ada catatan audit untuk filter ini.');
  return '<div class="tw"><table class="tbl"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th class="hide-m">Entitas</th><th class="hide-m">Detail</th></tr></thead><tbody>' + d.rows.map(function (r) {
    var cls = /GAGAL|LOCKED|HAPUS/.test(r.aksi) ? 'b-err' : /OTP|RESET|GANTI|DARURAT/.test(r.aksi) ? 'b-amb' : 'b-pri';
    return '<tr><td class="sm" style="white-space:nowrap">' + esc(Wkt.fmt(r.waktu)) + '</td><td class="sm b">' + esc(r.pengguna || '-') + '</td><td><span class="badge ' + cls + '">' + esc(r.aksi) + '</span></td><td class="hide-m sm">' + esc(r.entitas || '-') + '</td><td class="hide-m sm mute trunc" style="max-width:260px" title="' + esc(r.detail || '') + '">' + esc(r.detail || '-') + '</td></tr>';
  }).join('') + '</tbody></table></div>' + Ui.pager(d.total, d.halaman, d.per, 'audPg');
};
Pages.auditMuat = function (parsial) {
  var f = V.aud, fKey = JSON.stringify(f);
  V.audKey = fKey;
  Api.call('audit.list', f).then(function (r) {
    if (!r.success || V.audKey !== fKey) return;
    V.audData = r.data;
    if (parsial) {
      var tb = document.getElementById('aud-tbl');
      if (tb) { tb.innerHTML = Pages.auditTbl(V.audData); return; }
    }
    Ui.safeRender();
  });
};
Pages.auditLog = function () {
  if (S.me.role !== 'admin') { location.hash = '#/'; return ''; }
  V.aud = V.aud || { cari: '', aksi: '', dari: '', sampai: '', halaman: 1 };
  var f = V.aud, fKey = JSON.stringify(f);
  if (V.audKey !== fKey || !V.audData) Pages.auditMuat(false);
  var d = V.audData, aksiList = (d && d.daftarAksi) || [];
  var head = P.head('Log Audit', 'Rekam jejak keamanan dan aktivitas administratif secara kronologis.', '<button type="button" class="btn sec" data-act="audExp" data-f="xlsx">' + ico('download', 16) + ' Excel</button><button type="button" class="btn sec" data-act="audExp" data-f="pdf">' + ico('filetext', 16) + ' PDF</button>');
  var bar = '<div class="toolbar"><div class="iw grow" style="min-width:180px"><span>' + ico('search', 16) + '</span><input class="inp sm" style="width:100%;padding-left:38px" placeholder="Cari pengguna, entitas, atau detail" aria-label="Cari log audit" value="' + esc(f.cari) + '" data-in="audQ"></div>' +
    '<select class="sel sm" aria-label="Filter aksi" data-ch="audF" data-k="aksi">' + Ui.opt(aksiList.map(function (a) { return [a, a]; }), 0, 1, f.aksi, 'Semua aksi') + '</select>' +
    '<label class="row gap8 sm">Dari <input type="date" class="inp sm" value="' + esc(f.dari) + '" data-ch="audF" data-k="dari"></label>' +
    '<label class="row gap8 sm">Sampai <input type="date" class="inp sm" value="' + esc(f.sampai) + '" data-ch="audF" data-k="sampai"></label>' +
    '<button type="button" class="btn soft sm" data-act="audRef">' + ico('refresh', 14) + ' Segarkan</button></div>';
  return head + '<section class="card flush">' + bar + '<div id="aud-tbl">' + Pages.auditTbl(d) + '</div></section>';
};
Acts.audQ = Ui.debounce(function (el) { V.aud.cari = el.value; V.aud.halaman = 1; Pages.auditMuat(true); }, 250);
Acts.audF = function (el) { V.aud[el.dataset.k] = el.value; V.aud.halaman = 1; Ui.render(); };
Acts.audPg = function (el) { V.aud.halaman = Number(el.dataset.p); Pages.auditMuat(true); };
Acts.audRef = function () { V.audKey = ''; Pages.auditMuat(false); };
Acts.audExp = async function (el) {
  Ui.sibuk(el, true, 'Menyiapkan...');
  var r = await Api.call('audit.list', Object.assign({}, V.aud, { ekspor: true }));
  Ui.sibuk(el, false);
  var rows = (r && r.success && r.data && r.data.rows ? r.data.rows : []).map(function (x) { return [Wkt.fmt(x.waktu), x.pengguna, x.aksi, x.entitas, x.detail]; });
  var head = ['Waktu', 'Pengguna', 'Aksi', 'Entitas', 'Detail'];
  if (el.dataset.f === 'pdf') Ui.cetakPdf('Log Audit LMS', head, rows); else Ui.unduhExcel('log-audit-lms', head, rows);
};
