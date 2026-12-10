/** pages-kuis.js — Mesin Kuis & Ujian Otomatis: Builder Bank Soal (Staf), Ujian Timer Interaktif (Peserta), Koreksi Esai & Pembahasan. */

/* =================== TAB KUIS (STAF) =================== */
Pages.kuisRowStaf = function (q) {
  return '<div class="filechip">' +
    '<span class="fico" style="background:var(--vio-l,var(--pri-l));color:var(--vio,var(--pri))">' + ico('award', 20) + '</span>' +
    '<div class="grow" style="min-width:0">' +
      '<div class="row gap8 wrap"><span class="b trunc">' + esc(q.judul) + '</span>' + Ui.badge(q.status) + (q.menunggu_esai ? '<span class="badge b-amb">' + q.menunggu_esai + ' koreksi esai</span>' : '') + '</div>' +
      '<div class="sm mute">' + (q.jml_soal || 0) + ' soal · ' + (q.durasi_menit ? q.durasi_menit + ' menit' : 'Tanpa batas waktu') + ' · KKM ' + (q.kkm == null ? 75 : q.kkm) + ' · maks ' + (q.maks_coba || 1) + 'x coba · ' + (q.jml_hasil || 0) + ' kiriman</div>' +
    '</div>' +
    '<div class="row gap8 wrap">' +
      '<button type="button" class="btn soft sm" data-act="kuisHasil" data-id="' + esc(q.id) + '">' + ico('chart', 14) + ' Hasil (' + (q.jml_hasil || 0) + ')</button>' +
      '<button type="button" class="iconbtn" data-act="kuisForm" data-id="' + esc(q.id) + '" aria-label="Ubah kuis ' + esc(q.judul) + '">' + ico('edit', 18) + '</button>' +
    '</div>' +
  '</div>';
};

Pages.tabKuis = function (k) {
  var X = K.ix(S.boot), pts = X.ptByKelas[k.id] || [];
  if (!pts.length) return P.pesanKosong('Tambahkan pertemuan lebih dulu, lalu buat kuisnya.');
  return '<div class="col" style="gap:16px">' + pts.map(function (p) {
    var qs = X.kuisByPt[p.id] || [];
    return '<section class="card"><div class="row sp wrap" style="margin-bottom:12px"><div class="row gap8"><div class="mnum" style="width:36px;height:36px;font-size:13px">' + String(p.urutan).padStart(2, '0') + '</div><h3>' + esc(p.judul) + '</h3></div><button type="button" class="btn soft sm" data-act="kuisForm" data-pt="' + esc(p.id) + '">' + ico('plus', 14) + ' Buat Kuis</button></div>' +
      (qs.length ? '<div class="col" style="gap:8px">' + qs.map(Pages.kuisRowStaf).join('') + '</div>' : '<span class="mute sm">Belum ada kuis pada pertemuan ini.</span>') + '</section>';
  }).join('') + '</div>';
};

/* ---------- Builder Kuis & Soal ---------- */
var TIPE_SOAL = [['pg', 'Pilihan Ganda'], ['bs', 'Benar / Salah'], ['isian', 'Isian Singkat'], ['esai', 'Esai (Koreksi Manual)']];

Pages.soalCardHtml = function (s, idx) {
  s = s || { tipe: 'pg', pertanyaan: '', opsi: ['', '', '', ''], kunci: '', bobot: 10, pembahasan: '' };
  var tipe = s.tipe || 'pg', opsi = Array.isArray(s.opsi) && s.opsi.length ? s.opsi.slice() : ['', '', '', ''];
  while (tipe === 'pg' && opsi.length < 4) opsi.push('');
  var jwbBlock = '';
  if (tipe === 'pg') {
    jwbBlock = '<div class="col" style="gap:6px"><div class="sm mute">Pilihan jawaban (klik lingkaran untuk menetapkan kunci jawaban benar):</div>' +
      opsi.map(function (op, oi) {
        var isK = op && s.kunci === op;
        return '<div class="row gap8"><input type="radio" name="sk-' + idx + '" class="q-rad" data-oi="' + oi + '"' + (isK ? ' checked' : '') + ' title="Jadikan kunci"><input class="inp sm grow q-op" placeholder="Pilihan ' + String.fromCharCode(65 + oi) + '" value="' + esc(op) + '"></div>';
      }).join('') + '</div>';
  } else if (tipe === 'bs') {
    var kBs = String(s.kunci || 'Benar').toLowerCase() === 'salah' ? 'Salah' : 'Benar';
    jwbBlock = '<div class="fld"><label class="sm">Kunci jawaban</label><select class="sel sm q-kunci"><option value="Benar"' + (kBs === 'Benar' ? ' selected' : '') + '>Benar</option><option value="Salah"' + (kBs === 'Salah' ? ' selected' : '') + '>Salah</option></select></div>';
  } else if (tipe === 'isian') {
    jwbBlock = '<div class="fld"><label class="sm">Kunci jawaban (pisahkan alternatif dengan tanda |)</label><input class="inp sm q-kunci" value="' + esc(s.kunci || '') + '" placeholder="Contoh: Jakarta|DKI Jakarta"></div>';
  } else {
    jwbBlock = '<div class="fld"><label class="sm">Panduan koreksi / kunci referensi esai (opsional)</label><textarea class="txt q-kunci" style="min-height:60px" placeholder="Poin-poin penting yang diharapkan dari jawaban peserta...">' + esc(s.kunci || '') + '</textarea></div>';
  }
  return '<div class="soal-ed" data-idx="' + idx + '">' +
    '<div class="row sp wrap gap8" style="margin-bottom:8px">' +
      '<div class="row gap8"><span class="badge b-pri q-no">Soal #' + (idx + 1) + '</span>' +
      '<select class="sel sm q-tipe" data-ch="qTipeCh" aria-label="Tipe soal">' + Ui.opt(TIPE_SOAL, 0, 1, tipe) + '</select></div>' +
      '<div class="row gap8"><label class="row gap8 sm">Bobot <input type="number" min="1" max="100" class="inp sm q-bobot" style="width:72px" value="' + esc(s.bobot || 10) + '"></label>' +
      '<button type="button" class="iconbtn" data-act="qHapus" aria-label="Hapus soal">' + ico('trash', 16) + '</button></div>' +
    '</div>' +
    '<div class="fld"><label class="sm">Pertanyaan *</label><textarea class="txt q-tanya" style="min-height:70px" maxlength="2000" placeholder="Tulis pertanyaan soal...">' + esc(s.pertanyaan || '') + '</textarea></div>' +
    '<div class="q-jwb mt8">' + jwbBlock + '</div>' +
    '<div class="fld mt8"><label class="sm">Pembahasan (opsional, tampil setelah selesai)</label><input class="inp sm q-bahas" maxlength="1000" value="' + esc(s.pembahasan || '') + '" placeholder="Penjelasan singkat jawaban benar..."></div>' +
  '</div>';
};

Pages.bacaSoalForm = function () {
  var list = [];
  document.querySelectorAll('#qf-soal-list .soal-ed').forEach(function (card) {
    var tipe = card.querySelector('.q-tipe').value;
    var tanya = card.querySelector('.q-tanya').value;
    var bobot = Number(card.querySelector('.q-bobot').value) || 10;
    var bahas = card.querySelector('.q-bahas').value;
    var opsi = [], kunci = '';
    if (tipe === 'pg') {
      var ops = card.querySelectorAll('.q-op'), rads = card.querySelectorAll('.q-rad');
      ops.forEach(function (inp, i) {
        var v = inp.value.trim();
        if (v) { opsi.push(v); if (rads[i] && rads[i].checked) kunci = v; }
      });
    } else {
      var ki = card.querySelector('.q-kunci');
      kunci = ki ? ki.value : '';
    }
    list.push({ tipe: tipe, pertanyaan: tanya, opsi: opsi, kunci: kunci, bobot: bobot, pembahasan: bahas });
  });
  return list;
};

Pages.renumberSoal = function () {
  document.querySelectorAll('#qf-soal-list .soal-ed').forEach(function (c, i) {
    c.dataset.idx = i;
    var no = c.querySelector('.q-no'); if (no) no.textContent = 'Soal #' + (i + 1);
    c.querySelectorAll('.q-rad').forEach(function (r) { r.name = 'sk-' + i; });
  });
};

Acts.kuisForm = async function (el) {
  var id = el.dataset.id, pt = el.dataset.pt;
  var q = { status: 'draf', durasi_menit: 20, maks_coba: 1, kkm: 75, acak_soal: 'YA', acak_opsi: 'YA', tampil_bahas: 'YA' };
  var soal = [{ tipe: 'pg', pertanyaan: '', opsi: ['', '', '', ''], kunci: '', bobot: 10, pembahasan: '' }];
  if (id) {
    Ui.sibuk(el, true, 'Memuat...');
    var r = await Api.call('kuis.detail', { id: id });
    Ui.sibuk(el, false);
    if (!r.success) return Ui.toast(r.message || 'Gagal memuat detail kuis.', 'err');
    q = r.data.kuis; pt = q.pertemuan_id;
    soal = r.data.soal && r.data.soal.length ? r.data.soal : soal;
  }
  var body =
    '<div class="fld"><label>Judul Kuis / Ujian *</label><input class="inp" id="qf-judul" maxlength="140" value="' + esc(q.judul || '') + '" placeholder="Contoh: Kuis Bab 1 — Struktur Data"></div>' +
    '<div class="fld"><label>Petunjuk Pengerjaan</label>' + Ui.mdBar('qf-desk') + '<textarea class="txt" id="qf-desk" maxlength="1500" style="min-height:70px">' + esc(q.deskripsi || '') + '</textarea></div>' +
    '<div class="g g3" style="gap:10px">' +
      '<div class="fld"><label>Durasi (menit, 0 = bebas)</label><input type="number" min="0" max="300" class="inp" id="qf-dur" value="' + esc(q.durasi_menit == null ? 20 : q.durasi_menit) + '"></div>' +
      '<div class="fld"><label>Maksimal percobaan</label><input type="number" min="1" max="20" class="inp" id="qf-coba" value="' + esc(q.maks_coba || 1) + '"></div>' +
      '<div class="fld"><label>KKM / Ambang Lulus</label><input type="number" min="0" max="100" class="inp" id="qf-kkm" value="' + esc(q.kkm == null ? 75 : q.kkm) + '"></div>' +
    '</div>' +
    '<div class="g g3" style="gap:10px">' +
      '<div class="fld"><label>Mulai (' + Wkt.zona() + ')</label><input type="datetime-local" class="inp" id="qf-mulai" value="' + Wkt.toInp(q.mulai) + '"></div>' +
      '<div class="fld"><label>Tenggat (' + Wkt.zona() + ')</label><input type="datetime-local" class="inp" id="qf-tenggat" value="' + Wkt.toInp(q.tenggat) + '"></div>' +
      '<div class="fld"><label>Status</label><select class="sel" id="qf-status"><option value="draf"' + (q.status === 'draf' ? ' selected' : '') + '>Draf</option><option value="terbit"' + (q.status === 'terbit' ? ' selected' : '') + '>Terbit (Terlihat Peserta)</option></select></div>' +
    '</div>' +
    '<div class="row wrap gap16 sm" style="padding:4px 0">' +
      '<label class="chk"><input type="checkbox" id="qf-acak-s"' + (q.acak_soal === 'YA' ? ' checked' : '') + '> Acak urutan soal</label>' +
      '<label class="chk"><input type="checkbox" id="qf-acak-o"' + (q.acak_opsi === 'YA' ? ' checked' : '') + '> Acak pilihan PG</label>' +
      '<label class="chk"><input type="checkbox" id="qf-bahas"' + (q.tampil_bahas === 'YA' ? ' checked' : '') + '> Tampilkan pembahasan setelah selesai</label>' +
    '</div>' +
    '<div class="row sp mt8" style="border-top:1px solid var(--line);padding-top:12px"><h3>Daftar Soal</h3><button type="button" class="btn soft sm" data-act="qTambah">' + ico('plus', 14) + ' Tambah Soal</button></div>' +
    '<div id="qf-soal-list" class="col" style="gap:12px">' + soal.map(Pages.soalCardHtml).join('') + '</div>' +
    '<div class="row sp wrap mt8"><button type="button" class="btn soft sm" data-act="qTambah">' + ico('plus', 14) + ' Tambah Soal Lagi</button>' +
      (id ? '<button type="button" class="btn red sm" data-act="kuisHapus" data-id="' + esc(id) + '">' + ico('trash', 14) + ' Hapus Kuis</button>' : '') +
    '</div>';
  Ui.modal({ title: id ? 'Ubah Kuis & Soal' : 'Buat Kuis Baru', size: 'lg', body: body, foot: '<button type="button" class="btn sec" data-act="modalX">Batal</button><button type="button" class="btn" data-act="kuisSimpan" data-id="' + esc(id || '') + '" data-pt="' + esc(pt) + '">' + ico('check', 16) + ' Simpan Kuis</button>' });
};

Acts.qTambah = function () {
  var box = document.getElementById('qf-soal-list'); if (!box) return;
  if (box.children.length >= 100) return Ui.toast('Maksimal 100 soal per kuis.', 'warn');
  box.insertAdjacentHTML('beforeend', Pages.soalCardHtml({ tipe: 'pg', pertanyaan: '', opsi: ['', '', '', ''], kunci: '', bobot: 10, pembahasan: '' }, box.children.length));
  box.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};
Acts.qHapus = function (el) {
  var card = el.closest('.soal-ed'); if (!card) return;
  if (document.querySelectorAll('#qf-soal-list .soal-ed').length <= 1) return Ui.toast('Kuis minimal memiliki 1 soal.', 'warn');
  card.remove(); Pages.renumberSoal();
};
Acts.qTipeCh = function (el) {
  var card = el.closest('.soal-ed'); if (!card) return;
  var idx = Number(card.dataset.idx) || 0, tipe = el.value;
  var s = { tipe: tipe, pertanyaan: card.querySelector('.q-tanya').value, opsi: ['', '', '', ''], kunci: tipe === 'bs' ? 'Benar' : '', bobot: Number(card.querySelector('.q-bobot').value) || 10, pembahasan: card.querySelector('.q-bahas').value };
  card.outerHTML = Pages.soalCardHtml(s, idx);
  Pages.renumberSoal();
};

Acts.kuisSimpan = async function (el) {
  var id = el.dataset.id, pt = el.dataset.pt, soal = Pages.bacaSoalForm();
  var data = {
    id: id || undefined, pertemuan_id: pt,
    judul: F('qf-judul').trim(), deskripsi: F('qf-desk'),
    durasi_menit: Number(F('qf-dur')) || 0, maks_coba: Number(F('qf-coba')) || 1, kkm: F('qf-kkm') === '' ? 75 : Number(F('qf-kkm')),
    mulai: Wkt.fromInp(F('qf-mulai')), tenggat: Wkt.fromInp(F('qf-tenggat')), status: F('qf-status'),
    acak_soal: document.getElementById('qf-acak-s').checked,
    acak_opsi: document.getElementById('qf-acak-o').checked,
    tampil_bahas: document.getElementById('qf-bahas').checked,
    soal: soal
  };
  if (!data.judul) return Ui.toast('Judul kuis wajib diisi.', 'err');
  var r = await K.aksi('kuis.simpan', data, { btn: el }); if (!r) return;
  Ui.closeModal();
  var b = S.boot; b.kuis = b.kuis || [];
  if (id) b.kuis = b.kuis.map(function (x) { return x.id === id ? Object.assign({}, x, r.data) : x; });
  else b.kuis.push(r.data);
  K.dirty(); K.save(); Ui.render();
};

Acts.kuisHapus = async function (el) {
  var id = el.dataset.id;
  if (!await Ui.konfirmasi('Hapus kuis beserta seluruh soalnya?', 'Hapus kuis', true)) return;
  var r = await K.aksi('kuis.hapus', { id: id }, { toast: false }); if (!r) return;
  Ui.closeModal(); S.boot.kuis = (S.boot.kuis || []).filter(function (x) { return x.id !== id; });
  K.dirty(); K.save(); Ui.render(); Ui.toast('Kuis dihapus.', 'ok');
};

/* ---------- Hasil Kuis & Koreksi Esai (Staf) ---------- */
Acts.kuisHasil = async function (el) {
  var id = el.dataset.id;
  Ui.sibuk(el, true, 'Memuat...');
  var r = await Api.call('kuis.detail', { id: id });
  Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message || 'Gagal memuat hasil kuis.', 'err');
  V.kh = r.data;
  var q = r.data.kuis, list = r.data.hasil || [], esaiSoal = (r.data.soal || []).filter(function (s) { return s.tipe === 'esai'; });
  var selesai = list.filter(function (h) { return h.status === 'selesai'; });
  var avg = selesai.length ? Math.round(selesai.reduce(function (s, h) { return s + Number(h.nilai_akhir || 0); }, 0) / selesai.length) : '-';
  var lulusN = selesai.filter(function (h) { return h.lulus === 'YA'; }).length;
  var body = '<div class="g g3" style="gap:10px">' +
      '<div class="card tc"><div class="sm mute">Total Kiriman</div><div class="b" style="font-size:22px">' + list.length + '</div></div>' +
      '<div class="card tc"><div class="sm mute">Rata-rata Nilai</div><div class="b" style="font-size:22px;color:var(--pri)">' + avg + '</div></div>' +
      '<div class="card tc"><div class="sm mute">Lulus KKM (' + (q.kkm || 0) + ')</div><div class="b" style="font-size:22px;color:var(--ok)">' + lulusN + '/' + selesai.length + '</div></div>' +
    '</div>' +
    (list.length ? '<div class="tw"><table class="tbl"><thead><tr><th>Peserta</th><th>Coba</th><th>Nilai</th><th>Status</th><th class="hide-m">Waktu</th><th></th></tr></thead><tbody>' + list.map(function (h) {
      var stB = h.status === 'selesai' ? Ui.badge(h.lulus === 'YA' ? 'lulus' : 'belum_tuntas') : Ui.badge(h.status);
      return '<tr><td><div class="b">' + esc(h.peserta_nama) + '</div><div class="sm mute">' + esc(h.peserta_email) + '</div></td><td>#' + h.percobaan + '</td><td><b>' + Math.round(h.nilai_akhir || 0) + '</b></td><td>' + stB + '</td><td class="hide-m sm mute">' + esc(Wkt.fmt(h.selesai_pada || h.mulai_pada)) + '</td><td class="tr">' +
        (esaiSoal.length && h.status !== 'mengerjakan' ? '<button type="button" class="btn soft sm" data-act="kuisKoreksi" data-id="' + esc(h.id) + '">' + (h.status === 'menunggu_esai' ? 'Koreksi Esai' : 'Ubah Skor') + '</button>' : '') +
      '</td></tr>';
    }).join('') + '</tbody></table></div>' : Ui.empty('award', 'Belum ada peserta yang mengerjakan kuis ini.'));
  Ui.modal({ title: 'Hasil Kuis: ' + q.judul, size: 'lg', body: body, foot: '<button type="button" class="btn" data-act="modalX">Tutup</button>' });
};

Acts.kuisKoreksi = function (el) {
  if (!V.kh) return;
  var hid = el.dataset.id, h = (V.kh.hasil || []).find(function (x) { return x.id === hid; });
  if (!h) return;
  var esai = (V.kh.soal || []).filter(function (s) { return s.tipe === 'esai'; });
  var body = '<div class="callout info"><div>Peserta: <b>' + esc(h.peserta_nama) + '</b> · Skor objektif otomatis: <b>' + h.skor_auto + '</b></div></div>' +
    esai.map(function (s, i) {
      var j = (h.jawaban && h.jawaban[s.id]) || '(tidak dijawab)';
      return '<div class="soal-ed"><div class="b sm">Esai ' + (i + 1) + ' (Maks bobot: ' + s.bobot + ')</div><div class="mt8">' + Ui.md(s.pertanyaan) + '</div>' +
        '<div class="callout mt8" style="background:var(--surface-sub);border-color:var(--line)"><div><div class="sm mute b">Jawaban peserta:</div><div class="pre sm">' + esc(j) + '</div></div></div>' +
        (s.kunci ? '<div class="sm mute mt8"><b>Panduan koreksi:</b> ' + esc(s.kunci) + '</div>' : '') +
        '<div class="fld mt8"><label class="sm">Skor untuk soal ini (0 – ' + s.bobot + ')</label><input type="number" min="0" max="' + s.bobot + '" step="0.5" class="inp sm ke-skor" data-sid="' + esc(s.id) + '" placeholder="0 – ' + s.bobot + '"></div></div>';
    }).join('') +
    '<div class="fld"><label>Catatan pengajar (opsional)</label><textarea class="txt" id="ke-cat" maxlength="500">' + esc(h.catatan || '') + '</textarea></div>';
  Ui.modal({ title: 'Koreksi Jawaban Esai', size: 'lg', body: body, foot: '<button type="button" class="btn sec" data-act="kuisHasil" data-id="' + esc(V.kh.kuis.id) + '">Kembali</button><button type="button" class="btn" data-act="kuisNilaiSimpan" data-id="' + esc(h.id) + '">' + ico('check', 16) + ' Simpan Nilai Akhir</button>' });
};

Acts.kuisNilaiSimpan = async function (el) {
  var hid = el.dataset.id, skor = {};
  document.querySelectorAll('.ke-skor').forEach(function (inp) { skor[inp.dataset.sid] = Number(inp.value) || 0; });
  var r = await K.aksi('kuis.nilaiEsai', { hasil_id: hid, skor_per_soal: skor, catatan: F('ke-cat') }, { btn: el });
  if (!r) return;
  Ui.closeModal(); Sync.soon(300);
};

/* =================== KARTU KUIS & UJIAN INTERAKTIF (PESERTA / ORTU) =================== */
Pages.kartuKuis = function (d, q, ro) {
  var riwayat = (K.ix(d).hasilByKuis[q.id] || []);
  var selesai = riwayat.filter(function (h) { return h.status !== 'mengerjakan'; });
  var aktif = riwayat.find(function (h) { return h.status === 'mengerjakan'; });
  var best = K.kuisTerbaik(d, q.id);
  var now = Wkt.now(), belumMulai = !!(q.mulai && now < q.mulai), lewat = !!(q.tenggat && now > q.tenggat);
  var sisaCoba = Math.max(0, (Number(q.maks_coba) || 1) - selesai.length);
  var jadwal = (q.mulai ? '<span>' + ico('calendar', 13) + ' Mulai ' + esc(Wkt.fmt(q.mulai)) + '</span>' : '') +
    (q.tenggat ? '<span>' + ico('clock', 13) + ' Tenggat ' + esc(Wkt.fmt(q.tenggat)) + '</span>' : '') +
    '<span>' + ico('target', 13) + ' ' + (q.jml_soal || 0) + ' soal · ' + (q.durasi_menit ? q.durasi_menit + ' mnt' : 'Tanpa timer') + ' · KKM ' + (q.kkm == null ? 75 : q.kkm) + '</span>';

  var panelHasil = '';
  if (best) {
    var skor = Math.round(best.nilai_akhir || 0), lulus = best.lulus === 'YA';
    panelHasil = '<div class="grade-panel ' + (best.status === 'menunggu_esai' ? 'mid' : lulus ? '' : 'low') + '">' +
      '<div class="grade-score"><b>' + skor + '</b><small>terbaik</small></div>' +
      '<div class="grow"><div class="row gap8 wrap"><span class="b">Nilai Terbaik Kuis</span>' +
      (best.status === 'menunggu_esai' ? Ui.badge('menunggu_esai') : Ui.badge(lulus ? 'lulus' : 'belum_tuntas')) + '</div>' +
      '<div class="sm mute mt8">Percobaan digunakan: ' + selesai.length + ' dari ' + (q.maks_coba || 1) + (best.catatan ? ' · Catatan: ' + esc(best.catatan) : '') + '</div></div></div>';
  }
  var aksi = '';
  if (!ro) {
    if (belumMulai) aksi = '<div class="callout mt16">' + ico('clock', 18) + '<div>Kuis belum dibuka. Mulai pada <b>' + esc(Wkt.fmt(q.mulai)) + '</b>.</div></div>';
    else if (lewat && !aktif) aksi = '<div class="callout mt16">' + ico('alert', 18) + '<div>Batas waktu kuis sudah berakhir.</div></div>';
    else if (aktif || sisaCoba > 0) aksi = '<button type="button" class="btn mt16" data-act="kuisMulai" data-id="' + esc(q.id) + '">' + ico('play', 16) + ' ' + (aktif ? 'Lanjutkan Kuis' : (selesai.length ? 'Kerjakan Ulang (' + sisaCoba + ' sisa)' : 'Mulai Kerjakan Kuis')) + '</button>';
  }
  var bahasBtn = (q.tampil_bahas === 'YA' && selesai.length && !aktif) ? ' <button type="button" class="btn soft mt16" data-act="kuisBahas" data-id="' + esc(q.id) + '">' + ico('eye', 15) + ' Lihat Pembahasan</button>' : '';

  return '<section class="card mb"><div class="chead"><span class="ibox vio">' + ico('award') + '</span><div class="grow"><h2>' + esc(q.judul) + '</h2><div class="mmeta">' + jadwal + '</div></div>' + (best ? Ui.badge(best.status === 'menunggu_esai' ? 'menunggu_esai' : (best.lulus === 'YA' ? 'lulus' : 'belum_tuntas')) : Ui.badge('belum', 'Belum Dikerjakan')) + '</div>' +
    (q.deskripsi ? Ui.md(q.deskripsi) : '') + panelHasil + '<div class="row wrap gap8">' + aksi + bahasBtn + '</div></section>';
};

Pages.fmtTimer = function (detik) {
  detik = Math.max(0, Math.floor(detik));
  var m = Math.floor(detik / 60), s = detik % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
};

Acts.kuisMulai = async function (el) {
  var id = el.dataset.id;
  Ui.sibuk(el, true, 'Menyiapkan soal...');
  var r = await Api.call('kuis.mulai', { id: id }, { write: true });
  Ui.sibuk(el, false);
  if (!r.success) return Ui.toast(r.message || 'Gagal memulai kuis.', 'err');
  V.ujian = {
    hasil_id: r.data.hasil_id, kuis: r.data.kuis, soal: r.data.soal,
    jwb: Object.assign({}, r.data.jawaban_awal || {}), idx: 0,
    sisa: r.data.sisa_detik, timer: null, submitting: false
  };
  Pages.bukaModalUjian();
};

Pages.renderSoalUjian = function () {
  var u = V.ujian; if (!u) return '';
  var s = u.soal[u.idx], total = u.soal.length, val = u.jwb[s.id] || '';
  var terjawab = u.soal.filter(function (x) { return String(u.jwb[x.id] || '').trim() !== ''; }).length;
  var nav = '<div class="q-nav">' + u.soal.map(function (x, i) {
    var done = String(u.jwb[x.id] || '').trim() !== '';
    return '<button type="button" class="q-pill' + (i === u.idx ? ' cur' : '') + (done ? ' done' : '') + '" data-act="uNav" data-i="' + i + '">' + (i + 1) + '</button>';
  }).join('') + '</div>';

  var inp = '';
  if (s.tipe === 'pg' || s.tipe === 'bs') {
    var ops = s.tipe === 'bs' ? ['Benar', 'Salah'] : (s.opsi || []);
    inp = '<div class="col" style="gap:8px">' + ops.map(function (op, oi) {
      var on = val === op;
      return '<label class="q-opt' + (on ? ' on' : '') + '"><input type="radio" name="u-rad" value="' + esc(op) + '" data-ch="uJwb" data-sid="' + esc(s.id) + '"' + (on ? ' checked' : '') + '><span class="q-opt-lbl">' + (s.tipe === 'pg' ? String.fromCharCode(65 + oi) + '. ' : '') + esc(op) + '</span></label>';
    }).join('') + '</div>';
  } else if (s.tipe === 'isian') {
    inp = '<div class="fld"><label>Jawaban Anda</label><input class="inp" id="u-inp" data-in="uJwb" data-sid="' + esc(s.id) + '" value="' + esc(val) + '" placeholder="Ketik jawaban singkat Anda..."></div>';
  } else {
    inp = '<div class="fld"><label>Jawaban Esai Anda</label><textarea class="txt" id="u-inp" style="min-height:130px" maxlength="3000" data-in="uJwb" data-sid="' + esc(s.id) + '" placeholder="Tulis jawaban lengkap Anda di sini...">' + esc(val) + '</textarea></div>';
  }

  return '<div class="row sp wrap gap8" style="margin-bottom:10px">' +
      '<span class="sm mute">Soal <b>' + (u.idx + 1) + '</b> dari ' + total + ' · Terjawab <b>' + terjawab + '/' + total + '</b></span>' +
      (u.sisa != null ? '<span class="badge ' + (u.sisa <= 60 ? 'b-err' : 'b-pri') + '" id="u-timer">' + ico('clock', 13) + ' ' + Pages.fmtTimer(u.sisa) + '</span>' : '') +
    '</div>' + nav +
    '<div class="q-stage mt16"><div class="sm mute b" style="margin-bottom:6px">Bobot: ' + s.bobot + ' poin</div><div class="q-ask">' + Ui.md(s.pertanyaan) + '</div><div class="mt16">' + inp + '</div></div>' +
    '<div class="row sp wrap mt16" style="gap:10px">' +
      '<button type="button" class="btn sec" data-act="uNav" data-i="' + (u.idx - 1) + '"' + (u.idx <= 0 ? ' disabled' : '') + '>' + ico('arrowL', 15) + ' Sebelumnya</button>' +
      (u.idx < total - 1
        ? '<button type="button" class="btn" data-act="uNav" data-i="' + (u.idx + 1) + '">Berikutnya ' + ico('arrowR', 15) + '</button>'
        : '<button type="button" class="btn" data-act="uKirim">' + ico('send', 15) + ' Selesai & Kirim Jawaban</button>') +
    '</div>';
};

Pages.bukaModalUjian = function () {
  var u = V.ujian; if (!u) return;
  var cleanup = function () { if (u.timer) { clearInterval(u.timer); u.timer = null; } };
  Ui.modal({
    title: u.kuis.judul + ' (Percobaan #' + (u.percobaan || 1) + ')',
    size: 'lg', locked: true, noFocus: true,
    body: '<div id="u-wrap">' + Pages.renderSoalUjian() + '</div>',
    foot: '<span class="grow sm mute">Jawaban tersimpan otomatis di layar ini hingga dikirim.</span><button type="button" class="btn" id="u-kirim-btn" data-act="uKirim">' + ico('check', 16) + ' Kirim Sekarang</button>',
    onClose: cleanup
  });
  if (u.sisa != null) {
    u.timer = setInterval(function () {
      if (!V.ujian) { clearInterval(u.timer); return; }
      V.ujian.sisa--;
      var el = document.getElementById('u-timer');
      if (el) {
        el.innerHTML = ico('clock', 13) + ' ' + Pages.fmtTimer(V.ujian.sisa);
        if (V.ujian.sisa <= 60) { el.classList.remove('b-pri'); el.classList.add('b-err'); }
      }
      if (V.ujian.sisa <= 0) {
        clearInterval(u.timer); u.timer = null;
        Ui.toast('Waktu habis! Jawaban Anda dikirim otomatis.', 'warn');
        Acts.uKirim(document.getElementById('u-kirim-btn'), true);
      }
    }, 1000);
  }
};

Acts.uNav = function (el) {
  if (!V.ujian) return;
  var i = Number(el.dataset.i);
  if (i < 0 || i >= V.ujian.soal.length) return;
  V.ujian.idx = i;
  var w = document.getElementById('u-wrap'); if (w) w.innerHTML = Pages.renderSoalUjian();
};
Acts.uJwb = function (el) {
  if (!V.ujian) return;
  V.ujian.jwb[el.dataset.sid] = el.value;
  if (el.type === 'radio') {
    var w = document.getElementById('u-wrap'); if (w) w.innerHTML = Pages.renderSoalUjian();
  }
};
Acts.uKirim = async function (el, paksa) {
  var u = V.ujian; if (!u || u.submitting) return;
  var terjawab = u.soal.filter(function (x) { return String(u.jwb[x.id] || '').trim() !== ''; }).length;
  if (!paksa && terjawab < u.soal.length) {
    if (!window.confirm('Masih ada ' + (u.soal.length - terjawab) + ' soal belum dijawab. Tetap kirim jawaban sekarang?')) return;
  }
  u.submitting = true;
  if (u.timer) { clearInterval(u.timer); u.timer = null; }
  Ui.sibuk(el, true, 'Menilai jawaban...');
  var r = await Api.call('kuis.kirim', { hasil_id: u.hasil_id, jawaban: u.jwb }, { write: true });
  u.submitting = false;
  if (!r.success) { Ui.sibuk(el, false); return Ui.toast(r.message || 'Gagal mengirim jawaban.', 'err'); }
  var d = K.D();
  if (d) {
    d.hasilKuis = (d.hasilKuis || []).filter(function (x) { return x.id !== r.data.id; }).concat([r.data]);
    K.dirty(); K.save();
  }
  V.ujian = null;
  Ui.closeModal(true);
  Ui.render();
  Sync.soon(500);
  Pages.tampilHasilUjian(u.kuis, r.data);
};

Pages.tampilHasilUjian = function (q, h) {
  var skor = Math.round(h.nilai_akhir || 0), lulus = h.lulus === 'YA';
  var body = '<div class="grade-panel ' + (h.status === 'menunggu_esai' ? 'mid' : lulus ? '' : 'low') + '" style="margin-top:0">' +
      '<div class="grade-score"><b>' + skor + '</b><small>dari 100</small></div>' +
      '<div class="grow"><div class="b">' + esc(q.judul) + '</div>' +
      '<div class="mt8">' + (h.status === 'menunggu_esai' ? Ui.badge('menunggu_esai') : Ui.badge(lulus ? 'lulus' : 'belum_tuntas')) + ' <span class="badge b-gray">KKM ' + (q.kkm || 0) + '</span></div>' +
      (h.total_objektif ? '<div class="sm mute mt8">Soal objektif benar: <b>' + h.benar_objektif + ' / ' + h.total_objektif + '</b></div>' : '') + '</div></div>' +
    (h.pembahasan ? Pages.renderPembahasan(h.pembahasan, h.jawaban || {}) : '');
  Ui.modal({ title: 'Hasil Kuis', size: 'lg', body: body, foot: '<button type="button" class="btn" data-act="modalX">Tutup</button>' });
};

Pages.renderPembahasan = function (soal, jwb) {
  return '<h3 style="margin-top:16px">Pembahasan Soal</h3><div class="col" style="gap:10px">' + soal.map(function (s, i) {
    var j = String(jwb[s.id] || '').trim();
    var ok = s.tipe !== 'esai' && j && (s.tipe === 'isian' ? String(s.kunci || '').split('|').map(function (x) { return x.trim().toLowerCase(); }).indexOf(j.toLowerCase()) > -1 : j.toLowerCase() === String(s.kunci || '').trim().toLowerCase());
    return '<div class="soal-ed"><div class="row sp gap8"><span class="b sm">Soal #' + (i + 1) + '</span>' +
      (s.tipe === 'esai' ? '<span class="badge b-pri">Esai</span>' : '<span class="badge ' + (ok ? 'b-ok' : 'b-err') + '">' + (ok ? 'Benar' : 'Belum tepat') + '</span>') + '</div>' +
      '<div class="mt8">' + Ui.md(s.pertanyaan) + '</div>' +
      '<div class="sm mt8">Jawaban Anda: <b>' + esc(j || '(kosong)') + '</b></div>' +
      (s.tipe !== 'esai' ? '<div class="sm" style="color:var(--ok)">Kunci jawaban: <b>' + esc(s.kunci) + '</b></div>' : '') +
      (s.pembahasan ? '<div class="sm mute mt8"><b>Pembahasan:</b> ' + esc(s.pembahasan) + '</div>' : '') + '</div>';
  }).join('') + '</div>';
};

Acts.kuisBahas = async function (el) {
  Ui.sibuk(el, true, 'Memuat...');
  var r = await Api.call('kuis.detail', { id: el.dataset.id });
  Ui.sibuk(el, false);
  if (!r.success || !r.data.pembahasan) return Ui.toast((r && r.message) || 'Pembahasan belum tersedia.', 'err');
  var last = (r.data.riwayat || []).slice().reverse().find(function (h) { return h.status !== 'mengerjakan'; }) || {};
  Ui.modal({ title: 'Pembahasan: ' + r.data.kuis.judul, size: 'lg', body: Pages.renderPembahasan(r.data.pembahasan, last.jawaban || {}), foot: '<button type="button" class="btn" data-act="modalX">Tutup</button>' });
};
