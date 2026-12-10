/** store.js — State aplikasi, indeks data, aturan akses pertemuan, sinkronisasi latar belakang, dan helper aksi optimistik.
 *  Seluruh data satu peran dimuat sekali (boot) lalu dilayani dari memori: pindah menu = tanpa menunggu server. */
(function () {
  var LSK = 'lms_sess_v2', SWP = 'lms_swr_v1:';
  var S = { me: null, boot: null, nilai: null, nilaiVer: null, lap: null, lapVer: null, anakId: null, writing: 0 };
  var IX = new WeakMap();
  function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ':' + s.length; }
  function uidScope() { return (S.me && S.me.id) ? S.me.id : 'anon'; }
  var SwrCache = {
    k: function (name) { return SWP + uidScope() + ':' + name; },
    get: function (name) { try { var raw = localStorage.getItem(this.k(name)); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } },
    set: function (name, data, ver) {
      try {
        var h = hashStr(JSON.stringify(data));
        var payload = JSON.stringify({ t: Date.now(), v: ver || '', h: h, d: data });
        try { localStorage.setItem(this.k(name), payload); }
        catch (e) {
          // Kuota penuh: buang cache SWR user lain lalu coba sekali lagi
          var own = SWP + uidScope() + ':';
          Object.keys(localStorage).forEach(function (k) { if (k.indexOf(SWP) === 0 && k.indexOf(own) !== 0) localStorage.removeItem(k); });
          try { localStorage.setItem(this.k(name), payload); } catch (e2) { }
        }
        return h;
      } catch (e) { return ''; }
    },
    fresh: function (name, ttlMs) { var c = this.get(name); return !!(c && Date.now() - c.t < (ttlMs || 60000)); },
    del: function (name) { try { localStorage.removeItem(this.k(name)); } catch (e) { } },
    clearUser: function () {
      try {
        var own = SWP + uidScope() + ':';
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf(own) === 0) localStorage.removeItem(k); });
      } catch (e) { }
    }
  };

  function by(arr, key) { var m = {}; (arr || []).forEach(function (r) { m[r[key]] = r; }); return m; }
  function group(arr, key) { var m = {}; (arr || []).forEach(function (r) { (m[r[key]] = m[r[key]] || []).push(r); }); return m; }

  /** Indeks dataset (admin/pengajar/peserta/anak). Dibangun sekali per objek data. */
  function ix(d) {
    if (!d || typeof d !== 'object') return { kelas: {}, jalur: {}, pt: {}, tugas: {}, kuis: {}, users: {}, ptByKelas: {}, tugasByPt: {}, kuisByPt: {}, hasilByKuis: {}, materiByPt: {}, syarat: {}, angByKelas: {}, kelasByPeserta: {}, prog: {}, kmpByTugas: {}, presByPt: {}, sesiByPt: {} };
    var c = IX.get(d); if (c) return c;
    c = { kelas: by(d.kelas, 'id'), jalur: by(d.jalur, 'id'), pt: by(d.pertemuan, 'id'), tugas: by(d.tugas, 'id'), kuis: by(d.kuis, 'id'), users: by(d.users, 'id') };
    c.ptByKelas = group(d.pertemuan, 'kelas_id');
    Object.keys(c.ptByKelas).forEach(function (k) { c.ptByKelas[k].sort(function (a, b) { return a.urutan - b.urutan; }); });
    c.tugasByPt = group(d.tugas, 'pertemuan_id'); c.materiByPt = group(d.materi, 'pertemuan_id');
    c.kuisByPt = group(d.kuis, 'pertemuan_id');
    c.hasilByKuis = group(d.hasilKuis, 'kuis_id');
    Object.keys(c.hasilByKuis).forEach(function (k) { c.hasilByKuis[k].sort(function (a, b) { return a.percobaan - b.percobaan; }); });
    c.presByPt = {}; (d.presensi || []).forEach(function (r) { c.presByPt[r.pertemuan_id] = r; });
    c.sesiByPt = {}; (d.presensiSesi || []).forEach(function (s) { c.sesiByPt[s.pertemuan_id] = s; });
    c.syarat = {}; (d.prasyarat || []).forEach(function (r) { (c.syarat[r.pertemuan_id] = c.syarat[r.pertemuan_id] || []).push(r.prasyarat_id); });
    c.angByKelas = {}; c.kelasByPeserta = {};
    (d.keanggotaan || []).forEach(function (a) { (c.angByKelas[a.kelas_id] = c.angByKelas[a.kelas_id] || []).push(a.peserta_id); (c.kelasByPeserta[a.peserta_id] = c.kelasByPeserta[a.peserta_id] || []).push(a.kelas_id); });
    c.prog = {}; (d.progres || []).forEach(function (r) { c.prog[r.pertemuan_id] = r; });
    c.kmpByTugas = group(d.pengumpulan, 'tugas_id');
    Object.keys(c.kmpByTugas).forEach(function (k) { c.kmpByTugas[k].sort(function (a, b) { return a.versi - b.versi; }); });
    IX.set(d, c); return c;
  }

  var K = {
    S: S, ix: ix, by: by, cache: SwrCache, hash: hashStr,
    dirty: function () { IX.delete(S.boot); var d = K.D(); if (d) IX.delete(d); },
    D: function () {
      var b = S.boot; if (!b) return null;
      if (S.me.role === 'ortu') { var a = b.anak || []; return a.find(function (x) { return x.user.id === S.anakId; }) || a[0] || null; }
      return b;
    },
    jenjangNama: function (id) { var j = (S.boot.jenjang || []).find(function (x) { return x.id === id; }); return j ? j.nama : '-'; },
    jenjangMode: function (id) { var j = (S.boot.jenjang || []).find(function (x) { return x.id === id; }); return j ? j.mode : 'standar'; },
    mode: function () {
      if (!S.me) return 'standar';
      if (S.me.role === 'peserta') return K.jenjangMode(S.me.jenjang_id);
      if (S.me.role === 'ortu') { var d = K.D(); return d ? K.jenjangMode(d.user.jenjang_id) : 'standar'; }
      return 'standar';
    },
    sd: function () { return K.mode() === 'sd'; },
    userNama: function (id) { var u = ix(S.boot).users[id]; return u ? u.nama : '-'; },
    app: function () { return (S.boot && S.boot.app) || {}; },
    namaApp: function () { return K.app().NAMA_APP || CFG.NAMA_APP; },

    /** Aturan akses pertemuan untuk peserta — sama persis dengan server (Lms.gs: statusAkses_). */
    akses: function (d, p) {
      var X = ix(d), pr = X.prog[p.id];
      if (pr && pr.status === 'selesai') return 'selesai';
      var s = X.syarat[p.id] || [];
      for (var i = 0; i < s.length; i++) { var q = X.prog[s[i]]; if (!q || q.status !== 'selesai') return 'terkunci'; }
      if (p.buka && p.buka > Wkt.now()) return 'belum_buka';
      return 'dibuka';
    },
    /** Ringkasan satu kelas dari sudut pandang peserta. */
    progKelas: function (d, kelasId) {
      var X = ix(d), pts = (X.ptByKelas[kelasId] || []).filter(function (p) { return p.status !== 'draf'; }), sel = 0, next = null;
      var nodes = pts.map(function (p) { var st = K.akses(d, p); if (st === 'selesai') sel++; else if (!next && st === 'dibuka') next = p; return { p: p, st: st }; });
      return { total: pts.length, selesai: sel, pct: pts.length ? Math.round(sel / pts.length * 100) : 0, next: next, nodes: nodes };
    },
    kmpTerakhir: function (d, tugasId) { var l = ix(d).kmpByTugas[tugasId]; return l && l.length ? l[l.length - 1] : null; },
    kuisTerbaik: function (d, kuisId) {
      var l = (ix(d).hasilByKuis[kuisId] || []).filter(function (h) { return h.status !== 'mengerjakan'; });
      if (!l.length) return null;
      return l.reduce(function (best, h) { return Number(h.nilai_akhir || 0) >= Number(best.nilai_akhir || 0) ? h : best; }, l[0]);
    },
    tugasStatus: function (d, t) { var c = K.kmpTerakhir(d, t.id); return c ? c.status : 'belum'; },
    /** Tenggat terdekat: tugas pada pertemuan yang terbuka dan belum dikumpul. */
    tenggat: function (d) {
      var X = ix(d), out = [];
      (d.tugas || []).forEach(function (t) {
        var p = X.pt[t.pertemuan_id]; if (!p || K.akses(d, p) !== 'dibuka' || K.kmpTerakhir(d, t.id) || !t.tenggat) return;
        out.push({ t: t, p: p, k: X.kelas[p.kelas_id], sisa: Wkt.selisihHari(t.tenggat) });
      });
      return out.sort(function (a, b) { return a.sisa - b.sisa; });
    },
    nilaiTerbaru: function (d) {
      var X = ix(d), out = [];
      (d.tugas || []).forEach(function (t) { var c = K.kmpTerakhir(d, t.id); if (c && (c.status === 'dinilai' || c.status === 'revisi')) out.push({ c: c, t: t, p: X.pt[t.pertemuan_id] }); });
      return out.sort(function (a, b) { return (b.c.dinilai_pada || '') > (a.c.dinilai_pada || '') ? 1 : -1; });
    },
    /** Prasyarat melingkar? (dipakai untuk validasi cepat di browser; server tetap memeriksa ulang). */
    butuh: function (X, dari, target, seen) {
      seen = seen || {}; if (dari === target) return true; if (seen[dari]) return false; seen[dari] = 1;
      return (X.syarat[dari] || []).some(function (n) { return K.butuh(X, n, target, seen); });
    },

    /* ---------- Sesi & penyimpanan lokal ---------- */
    save: function () {
      if (S.noPersist) return;
      try { localStorage.setItem(LSK, JSON.stringify({ t: Api.token, me: S.me, boot: S.boot, anak: S.anakId, at: Date.now() })); }
      catch (e) { S.noPersist = true; try { localStorage.removeItem(LSK); } catch (x) { } }   // kuota penuh: jangan simpan data basi, aplikasi tetap jalan dari memori
    },
    load: function () {
      try {
        var j = JSON.parse(localStorage.getItem(LSK) || 'null'); if (!j || !j.t || !j.boot || !j.me) return false;
        Api.token = j.t; S.me = j.me; S.boot = j.boot; S.anakId = j.anak;
        var cn = SwrCache.get('nilai'), cl = SwrCache.get('lap');
        if (cn && cn.d) { S.nilai = cn.d; S.nilaiVer = cn.v || null; }
        if (cl && cl.d) { S.lap = cl.d; S.lapVer = cl.v || null; }
        return true;
      } catch (e) { return false; }
    },
    clear: function () { SwrCache.clearUser(); try { localStorage.removeItem(LSK); } catch (e) { } Api.token = null; S.me = null; S.boot = null; S.nilai = null; S.nilaiVer = null; S.lap = null; S.lapVer = null; S.anakId = null; },
    setSesi: function (token, me, boot) { S.noPersist = false; Api.token = token; S.me = me; S.boot = boot; S.nilai = null; S.nilaiVer = null; S.lap = null; S.lapVer = null; S.anakId = null; K.save(); },
    /** Ganti isi data di tempat (objek S.boot tetap sama) agar handler yang sedang berjalan tidak memegang data basi. */
    setBoot: function (b) {
      if (S.boot && S.boot !== b) { Object.keys(S.boot).forEach(function (k) { delete S.boot[k]; }); Object.assign(S.boot, b); } else S.boot = b;
      K.dirty(); K.save();
    },

    /** Aksi optimistik: ubah tampilan dulu → kirim → batalkan bila gagal. */
    aksi: async function (action, data, o) {
      o = o || {};
      if (o.opt) o.opt();
      if (o.opt && o.render !== false) Ui.render();
      if (o.btn) Ui.sibuk(o.btn, true, o.label);
      S.writing++;
      var r;
      try { r = await Api.call(action, data, { write: true }); } finally { S.writing--; }
      if (o.btn) Ui.sibuk(o.btn, false);
      if (!r.success) { if (o.undo) o.undo(); Ui.render(); Ui.toast(r.message || 'Gagal menyimpan.', 'err'); return null; }
      if (o.ok) o.ok(r.data);
      K.save(); Ui.render();
      if (o.toast !== false) { var tmsg = typeof o.toast === 'string' ? o.toast : r.message; if (tmsg) Ui.toast(tmsg, 'ok'); }
      Sync.soon();
      return r;
    }
  };

  /* ---------- Sinkronisasi latar belakang adaptif (SWR + Idle Backoff + Auto-logout Idle) ---------- */
  var Activity = {
    at: Date.now(), last: {}, hiddenAt: 0,
    idleLogoutMs: function () { return Math.max(15, Number(CFG.IDLE_LOGOUT_MENIT) || 60) * 60000; },
    cekIdleLogout: function () {
      if (!S.me || !Api.token) return false;
      if (Date.now() - this.at >= this.idleLogoutMs()) {
        if (Api.onAuth) Api.onAuth('Sesi berakhir otomatis karena tidak ada aktivitas. Silakan masuk kembali.');
        return true;
      }
      return false;
    },
    init: function () {
      var self = this;
      ['pointerdown', 'keydown', 'wheel', 'touchstart', 'focus'].forEach(function (ev) {
        window.addEventListener(ev, function () { self.at = Date.now(); }, { passive: true });
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) self.hiddenAt = Date.now();
        else {
          if (self.cekIdleLogout()) return;
          if (self.hiddenAt && Date.now() - self.hiddenAt > 120000) Api.warm('resume');
        }
      });
      setInterval(function () { if (document.visibilityState === 'visible') self.cekIdleLogout(); }, 60000);
    },
    idle: function () { return Date.now() - this.at > 120000; },
    due: function (key, activeMs, idleMs) {
      if (document.visibilityState !== 'visible') return false;
      var gap = this.idle() ? idleMs : activeMs;
      if (Date.now() - (this.last[key] || 0) < gap - 500) return false;
      this.last[key] = Date.now();
      return true;
    }
  };
  Activity.init();

  var Sync = {
    timer: null, busy: false, soonT: null,
    start: function () {
      this.stop();
      if (!S.me || (S.me.role !== 'admin' && S.me.role !== 'pengajar')) return; // Polling hanya staf; peserta/ortu sinkron saat buka tab
      var self = this, activeMs = (CFG.POLL_DETIK || 45) * 1000, idleMs = Math.max(120000, activeMs * 3);
      Activity.last.sync = Date.now();
      this.timer = setInterval(function () { if (Activity.due('sync', activeMs, idleMs)) self.check(); }, 15000);
    },
    stop: function () { clearInterval(this.timer); this.timer = null; },
    soon: function (ms) { var self = this; clearTimeout(this.soonT); this.soonT = setTimeout(function () { self.check(true); }, ms || 1800); },
    check: async function (force) {
      if (this.busy || S.writing > 0 || !S.me || !Api.token) return;
      this.busy = true;
      try {
        var v = await Api.call('ver', {});
        if (!v.success) return;
        if (force || v.data.g !== S.boot.versi) {
          var b = await Api.call('boot', {});
          if (b.success && S.writing === 0) {
            var oldH = hashStr(JSON.stringify(S.boot)), newH = hashStr(JSON.stringify(b.data.boot));
            S.me = b.data.me; K.setBoot(b.data.boot);
            if (oldH !== newH) Ui.safeRender();
            if (window.App && App.cekPengumumanWajib && S.boot.pengumumanWajib && S.boot.pengumumanWajib.length) App.cekPengumumanWajib();
            if (S.nilai || S.lap) Sync.muatBerat();
          }
        }
      } finally { this.busy = false; }
    },
    /** Prefetch seluruh modul berat dalam 1 panggilan batch saat browser idle (0ms saat pindah menu). */
    prefetch: function () {
      if (!S.me || !Api.token) return;
      var run = function () {
        if (!S.me || !Api.token) return;
        if (S.me.role === 'admin' || S.me.role === 'pengajar') Sync.muatBerat('all');
        else if (window.NT && !NT.riwayat) {
          var cr = SwrCache.get('nt_riwayat');
          if (cr && cr.d) NT.riwayat = cr.d;
          if (!SwrCache.fresh('nt_riwayat', 60000)) {
            Api.call('notif.riwayatSaya', {}).then(function (r) { if (r.success) { NT.riwayat = r.data; SwrCache.set('nt_riwayat', r.data, S.boot.versi); } });
          }
        }
      };
      if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 900 });
      else setTimeout(run, 400);
    },
    /** Muat daftar penilaian, laporan, dan notifikasi (admin/pengajar) sekali jalan lewat batch + SWR cache. */
    muatBerat: async function (butuh) {
      if (!S.me || (S.me.role !== 'admin' && S.me.role !== 'pengajar')) return;
      var calls = [], ver = S.boot.versi, adm = S.me.role === 'admin';
      if (butuh !== 'lap' && S.nilaiVer !== ver) calls.push('nilai.daftar');
      if (butuh !== 'nilai' && S.lapVer !== ver) calls.push('laporan.data');
      if (adm && (butuh === 'all' || !butuh) && window.NT) {
        if (!NT.cfg || !SwrCache.fresh('nt_cfg', 90000)) calls.push('notif.config');
        if (!NT.ringkas || !SwrCache.fresh('nt_ringkas', 90000)) calls.push('notif.ringkas');
        if (!NT.blasts || !SwrCache.fresh('nt_blasts', 90000)) calls.push('wa.blastList');
      }
      if (!calls.length) return;
      var r = await Api.call('batch', { calls: calls.map(function (a) { return { action: a }; }) });
      if (!r.success || !Array.isArray(r.data)) return;
      var changed = false;
      calls.forEach(function (a, i) {
        var x = r.data[i]; if (!x || !x.success) return;
        if (a === 'nilai.daftar') {
          var prevH = S.nilai ? hashStr(JSON.stringify(S.nilai)) : '';
          S.nilai = x.data; S.nilaiVer = ver;
          if (SwrCache.set('nilai', x.data, ver) !== prevH) changed = true;
        } else if (a === 'laporan.data') {
          var prevL = S.lap ? hashStr(JSON.stringify(S.lap)) : '';
          S.lap = x.data; S.lapVer = ver;
          if (SwrCache.set('lap', x.data, ver) !== prevL) changed = true;
        } else if (a === 'notif.config' && window.NT) {
          var prevC = NT.cfg ? hashStr(JSON.stringify(NT.cfg)) : '';
          NT.cfg = x.data;
          if (SwrCache.set('nt_cfg', x.data, ver) !== prevC) changed = true;
        } else if (a === 'notif.ringkas' && window.NT) {
          var prevR = NT.ringkas ? hashStr(JSON.stringify(NT.ringkas)) : '';
          NT.ringkas = x.data;
          if (SwrCache.set('nt_ringkas', x.data, ver) !== prevR) changed = true;
        } else if (a === 'wa.blastList' && window.NT) {
          var prevB = NT.blasts ? hashStr(JSON.stringify(NT.blasts)) : '';
          NT.blasts = x.data;
          if (SwrCache.set('nt_blasts', x.data, ver) !== prevB) changed = true;
        }
      });
      if (changed) Ui.safeRender();
    }
  };

  window.S = S; window.K = K; window.Sync = Sync;
})();
