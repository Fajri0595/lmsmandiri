/** pages-presensi.js — Presensi / Absensi Terstruktur per Pertemuan (Sekolah & Kampus):
 *  - Staf: buka sesi kode mandiri (mode proyektor), catat Hadir/Izin/Sakit/Alpa satuan atau "Semua Hadir", dan lihat rekap kelas.
 *  - Peserta: check-in mandiri dengan kode dari pengajar langsung di Ruang Pertemuan. */

Pages.presensiMuat = function (kelasId, force) {
  V.prs = V.prs || { data: {}, req: {}, ptSel: {} };
  if (!force && V.prs.req[kelasId] === S.boot.versi && V.prs.data[kelasId]) return;
  V.prs.req[kelasId] = S.boot.versi;
  Api.call('presensi.rekap', { kelas_id: kelasId }).then(function (r) {
    if (r.success) { V.prs.data[kelasId] = r.data; Ui.safeRender(); }
  });
};

Pages.tabPresensi = function (k) {
  var X = K.ix(S.boot), pts = X.ptByKelas[k.id] || [];
  if (!pts.length) return P.pesanKosong('Tambahkan pertemuan lebih dulu untuk mencatat presensi.');
  Pages.presensiMuat(k.id);
  var d = V.prs && V.prs.data[k.id];
  if (!d) return '<div class="card">' + Ui.skel(5, 50) + '</div>';
  var ptId = V.prs.ptSel[k.id] && X.pt[V.prs.ptSel[k.id]] ? V.prs.ptSel[k.id] : pts[0].id;
  V.prs.ptSel[k.id] = ptId;
  var p = X.pt[ptId] || pts[0], sesi = d.sesiAktif && d.sesiAktif[ptId];

  var sesiCard = sesi
    ? '<section class="card mb" style="border-color:var(--ok)"><div class="row sp wrap gap12">' +
        '<div><div class="row gap8 wrap"><span class="badge b-ok">' + ico('circleCheck', 13) + ' Sesi Check-in Dibuka</span><span class="sm mute">Berlaku s.d. ' + esc(Wkt.fmt(sesi.dibuka_sampai)) + '</span></div>' +
        '<div class="row gap12 wrap mt8" style="align-items:center"><span class="kode" style="font-size:24px;padding:8px 18px;letter-spacing:.18em">' + esc(sesi.kode) + '</span>' +
        '<button type="button" class="btn soft sm" data-act="salin" data-t="' + esc(sesi.kode) + '">' + ico('copy', 14) + ' Salin Kode</button>' +
        '<button type="button" class="btn soft sm" data-act="presProyektor" data-kode="' + esc(sesi.kode) + '" data-judul="' + esc('Pertemuan ' + p.urutan + ': ' + p.judul) + '" data-sampai="' + esc(sesi.dibuka_sampai) + '">' + ico('eye', 14) + ' Tampil Proyektor</button></div></div>' +
        '<button type="button" class="btn sec sm" data-act="presSesiTutup" data-pt="' + esc(ptId) + '" data-k="' + esc(k.id) + '">' + ico('x', 14) + ' Tutup Sesi</button>' +
      '</div></section>'
    : '<section class="card mb"><div class="row sp wrap gap12">' +
        '<div><div class="b">Presensi Mandiri (Kode Kelas)</div><div class="sm mute">Buka kode 6 karakter agar peserta dapat check-in kehadiran sendiri di Ruang Pertemuan.</div></div>' +
        '<div class="row gap8 wrap"><select class="sel sm" id="prs-dur" aria-label="Durasi sesi presensi"><option value="15">15 menit</option><option value="30">30 menit</option><option value="60">60 menit</option><option value="120">2 jam</option></select>' +
        '<button type="button" class="btn sm" data-act="presSesiBuka" data-pt="' + esc(ptId) + '" data-k="' + esc(k.id) + '">' + ico('play', 14) + ' Buka Sesi Presensi</button></div>' +
      '</div></section>';

  var rows = d.peserta || [];
  var stOpts = [['hadir', 'H'], ['izin', 'I'], ['sakit', 'S'], ['alpa', 'A']];
  var tabel = rows.length
    ? '<div class="tw"><table class="tbl"><thead><tr><th>Peserta</th><th>Status Kehadiran</th><th class="hide-m">Catatan</th><th class="hide-m">Rekap Kelas</th></tr></thead><tbody>' + rows.map(function (u) {
        var rec = d.presensi[ptId + '|' + u.id], cur = rec ? rec.status : '';
        return '<tr data-pid="' + esc(u.id) + '">' +
          '<td><div class="row">' + Ui.avatar(u.nama, 's') + '<div><div class="b">' + esc(u.nama) + '</div><div class="sm mute">' + (rec ? (rec.metode === 'kode' ? 'Check-in mandiri · ' : 'Manual · ') + esc(Wkt.jam(rec.waktu)) : 'Belum dicatat') + '</div></div></div></td>' +
          '<td><div class="prs-seg" role="group" aria-label="Status ' + esc(u.nama) + '">' + stOpts.map(function (o) {
            return '<button type="button" class="prs-btn st-' + o[0] + (cur === o[0] ? ' on' : '') + '" data-act="presPilih" data-st="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + o[1] + '</button>';
          }).join('') + '</div></td>' +
          '<td class="hide-m"><input class="inp sm prs-cat" maxlength="200" placeholder="Keterangan..." value="' + esc(rec ? rec.catatan : '') + '"></td>' +
          '<td class="hide-m sm"><span class="b">' + u.persen + '%</span> <span class="mute">(' + u.hadir + 'H · ' + u.izin + 'I · ' + u.sakit + 'S · ' + u.alpa + 'A)</span></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>'
    : Ui.empty('users', 'Belum ada peserta aktif di kelas ini.');

  return '<div class="row sp wrap gap8 mb">' +
      '<div class="row gap8 wrap"><label class="sm b" for="prs-pt">Pertemuan:</label><select class="sel sm" id="prs-pt" data-ch="presPtCh" data-k="' + esc(k.id) + '">' +
        Ui.opt(pts, 'id', function (x) { return 'P' + x.urutan + ' · ' + x.judul; }, ptId) + '</select></div>' +
      '<div class="row gap8 wrap"><button type="button" class="btn soft sm" data-act="presSemuaHadir" data-pt="' + esc(ptId) + '" data-k="' + esc(k.id) + '">' + ico('circleCheck', 14) + ' Tandai Semua Hadir</button>' +
      '<button type="button" class="btn sm" data-act="presSimpan" data-pt="' + esc(ptId) + '" data-k="' + esc(k.id) + '">' + ico('check', 14) + ' Simpan Presensi</button></div>' +
    '</div>' + sesiCard + '<section class="card flush" id="prs-tbl">' + tabel + '</section>';
};

Acts.presPtCh = function (el) {
  V.prs = V.prs || { data: {}, req: {}, ptSel: {} };
  V.prs.ptSel[el.dataset.k] = el.value;
  Ui.render();
};
Acts.presPilih = function (el) {
  var grp = el.closest('.prs-seg'); if (!grp) return;
  grp.querySelectorAll('.prs-btn').forEach(function (b) { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); });
};
Acts.presSesiBuka = async function (el) {
  var pt = el.dataset.pt, kid = el.dataset.k, dur = Number(F('prs-dur')) || 15;
  var r = await K.aksi('presensi.sesi', { pertemuan_id: pt, aksi: 'buka', durasi_menit: dur }, { btn: el });
  if (!r) return;
  Pages.presensiMuat(kid, true);
};
Acts.presSesiTutup = async function (el) {
  var pt = el.dataset.pt, kid = el.dataset.k;
  var r = await K.aksi('presensi.sesi', { pertemuan_id: pt, aksi: 'tutup' }, { btn: el });
  if (!r) return;
  Pages.presensiMuat(kid, true);
};
Acts.presProyektor = function (el) {
  Ui.modal({
    title: 'Kode Presensi Kelas',
    body: '<div class="tc" style="padding:18px 8px"><div class="sm mute">' + esc(el.dataset.judul) + '</div>' +
      '<div class="kode mt16" style="font-size:48px;padding:24px;letter-spacing:.22em">' + esc(el.dataset.kode) + '</div>' +
      '<p class="mute mt16">Minta peserta membuka <b>Ruang Pertemuan</b> lalu memasukkan kode di atas sebelum <b>' + esc(Wkt.fmt(el.dataset.sampai)) + '</b>.</p></div>',
    foot: '<button type="button" class="btn sec" data-act="salin" data-t="' + esc(el.dataset.kode) + '">' + ico('copy', 16) + ' Salin Kode</button><button type="button" class="btn" data-act="modalX">Tutup</button>'
  });
};
Acts.presSemuaHadir = async function (el) {
  var pt = el.dataset.pt, kid = el.dataset.k;
  if (!await Ui.konfirmasi('Tandai seluruh peserta aktif pada pertemuan ini sebagai Hadir?', 'Ya, Semua Hadir')) return;
  var r = await K.aksi('presensi.simpan', { pertemuan_id: pt, semua_hadir: true }, { btn: el });
  if (!r) return;
  Pages.presensiMuat(kid, true);
};
Acts.presSimpan = async function (el) {
  var pt = el.dataset.pt, kid = el.dataset.k, items = [];
  document.querySelectorAll('#prs-tbl tbody tr[data-pid]').forEach(function (tr) {
    var on = tr.querySelector('.prs-btn.on');
    if (!on) return;
    items.push({ peserta_id: tr.dataset.pid, status: on.dataset.st, catatan: (tr.querySelector('.prs-cat') || {}).value || '' });
  });
  if (!items.length) return Ui.toast('Pilih minimal satu status kehadiran peserta.', 'err');
  var r = await K.aksi('presensi.simpan', { pertemuan_id: pt, items: items }, { btn: el });
  if (!r) return;
  Pages.presensiMuat(kid, true);
};

/* =================== CHECK-IN PRESENSI (PESERTA / ORTU) =================== */
Pages.kartuPresensi = function (d, p, ro) {
  var X = K.ix(d), rec = X.presByPt[p.id], sesi = X.sesiByPt[p.id];
  if (rec) {
    return '<section class="card mb row sp wrap" style="gap:10px"><div class="row gap8"><span class="ibox ' + (rec.status === 'hadir' ? 'ok' : rec.status === 'alpa' ? 'amb' : '') + '">' + ico('calendar') + '</span><div><div class="b">Presensi Pertemuan</div><div class="sm mute">Tercatat pada ' + esc(Wkt.fmt(rec.waktu)) + (rec.catatan ? ' · ' + esc(rec.catatan) : '') + '</div></div></div>' + Ui.badge(rec.status) + '</section>';
  }
  if (!ro && sesi) {
    return '<section class="card mb" style="border-color:var(--pri)"><div class="row sp wrap gap12">' +
      '<div class="row gap8"><span class="ibox">' + ico('calendar') + '</span><div><div class="b">Presensi Sedang Dibuka!</div><div class="sm mute">Masukkan kode 6 karakter dari pengajar sebelum ' + esc(Wkt.fmt(sesi.dibuka_sampai)) + '.</div></div></div>' +
      '<div class="row gap8 wrap"><input class="inp sm" id="prs-kode-' + esc(p.id) + '" maxlength="8" style="width:150px;text-transform:uppercase;letter-spacing:.12em;font-weight:700" placeholder="KODE 6 KAR" aria-label="Kode presensi">' +
      '<button type="button" class="btn sm" data-act="presCheckin" data-pt="' + esc(p.id) + '">' + ico('check', 15) + ' Catat Hadir</button></div>' +
    '</div></section>';
  }
  return '';
};

Acts.presCheckin = async function (el) {
  var pt = el.dataset.pt, kode = F('prs-kode-' + pt).trim().toUpperCase();
  if (!kode) return Ui.toast('Masukkan kode presensi dari pengajar.', 'err');
  var r = await K.aksi('presensi.checkin', { pertemuan_id: pt, kode: kode }, { btn: el });
  if (!r) return;
  var d = K.D();
  if (d) {
    d.presensi = (d.presensi || []).filter(function (x) { return x.pertemuan_id !== pt; }).concat([r.data]);
    K.dirty(); K.save(); Ui.render();
  }
};
