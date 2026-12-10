/** app.js — Kerangka aplikasi: login, shell (sidebar/topbar/bottom-nav), router hash, delegasi event, render aman, inisialisasi. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MENU = {
    admin: [['dashboard', '#/', 'Dashboard', 'dashboard'], ['kelas', '#/kelas', 'Kelas', 'school'], ['jalur', '#/jalur', 'Jalur Belajar', 'route'], ['pertemuan', '#/pertemuan', 'Pertemuan & Materi', 'video'], ['penilaian', '#/penilaian', 'Tugas & Penilaian', 'clipboard'], ['pengguna', '#/pengguna', 'Pengguna', 'users'], ['notifikasi', '#/notifikasi', 'Notifikasi', 'bell'], ['laporan', '#/laporan', 'Laporan', 'chart'], ['audit', '#/audit', 'Log Audit', 'shield'], ['pengaturan', '#/pengaturan', 'Pengaturan', 'settings'], ['profil', '#/profil', 'Profil', 'user']],
    pengajar: [['dashboard', '#/', 'Dashboard', 'dashboard'], ['kelas', '#/kelas', 'Kelas', 'school'], ['jalur', '#/jalur', 'Jalur Belajar', 'route'], ['pertemuan', '#/pertemuan', 'Pertemuan & Materi', 'video'], ['penilaian', '#/penilaian', 'Tugas & Penilaian', 'clipboard'], ['pengumuman', '#/pengumuman', 'Pengumuman', 'bell'], ['laporan', '#/laporan', 'Laporan', 'chart'], ['profil', '#/profil', 'Profil', 'user']],
    peserta: [['dashboard', '#/', 'Beranda', 'dashboard'], ['kelas', '#/kelas', 'Kelas Saya', 'school'], ['tugas', '#/tugas', 'Tugas & Nilai', 'clipboard'], ['profil', '#/profil', 'Profil', 'user']],
    ortu: [['dashboard', '#/', 'Beranda', 'dashboard'], ['kelas', '#/kelas', 'Kelas Anak', 'school'], ['tugas', '#/tugas', 'Tugas & Nilai', 'clipboard'], ['profil', '#/profil', 'Profil', 'user']]
  };
  var BNAV = { admin: ['dashboard', 'kelas', 'penilaian', 'pengguna'], pengajar: ['dashboard', 'kelas', 'penilaian', 'laporan'], peserta: ['dashboard', 'kelas', 'tugas', 'profil'], ortu: ['dashboard', 'kelas', 'tugas', 'profil'] };
  var EXTRA = { peserta: ['ruang'], ortu: ['ruang'] };

  function parts() { var h = (location.hash || '#/').replace(/^#\/?/, ''); return h.split('/').filter(Boolean).map(decodeURIComponent); }
  function menu() { return MENU[S.me.role] || []; }
  function boleh(nama) { return nama === '' || menu().some(function (m) { return m[0] === nama; }) || (EXTRA[S.me.role] || []).indexOf(nama) > -1; }

  var App = {
    theme: function () { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; },
    themeBtnHtml: function (cls) {
      var dk = App.theme() === 'dark', lbl = dk ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
      return '<button type="button" class="iconbtn ' + (cls || '') + '" data-act="togTheme" aria-label="' + lbl + '" title="' + lbl + '">' + ico(dk ? 'sun' : 'moon', 18) + '</button>';
    },
    setTheme: function (mode) {
      var dk = mode === 'dark';
      if (dk) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
      try { localStorage.setItem('lms_theme', dk ? 'dark' : 'light'); } catch (e) { }
      var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dk ? '#0b1220' : '#1e3a8a';
      var lbl = dk ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
      document.querySelectorAll('[data-act="togTheme"]').forEach(function (b) { b.innerHTML = ico(dk ? 'sun' : 'moon', 18); b.setAttribute('aria-label', lbl); b.setAttribute('title', lbl); });
    },
    /* ---------- LOGIN ---------- */
    showLogin: function (pesan) {
      Sync.stop(); $('app').hidden = true; $('boot').hidden = true; var L = $('login'); L.hidden = false; document.body.classList.remove('sd');
      var nama = ''; try { nama = localStorage.getItem('lms_appname') || ''; } catch (e) { } nama = nama || CFG.NAMA_APP; document.title = nama;
      L.innerHTML = '<div class="login-wrap">' +
        '<img class="login-bg" src="assets/login-bg.jpg" alt="" width="1600" height="900" fetchpriority="high">' +
        '<div class="login-scrim" aria-hidden="true"></div>' +
        '<div class="login-stage">' +
          '<section class="login-hero" aria-label="Pengantar portal">' +
            '<div class="login-brand"><span class="login-mark">' + ico('school', 20) + '</span><b class="login-appname">' + esc(nama) + '</b></div>' +
            '<div class="login-copy"><h1>Belajar terarah,<br>bertumbuh setiap hari.</h1><p>Masuk dan lanjutkan perjalanan belajar Anda.</p></div>' +
          '</section>' +
          '<form class="login-card" id="lf" autocomplete="on" novalidate>' +
            App.themeBtnHtml('login-theme') +
            '<h2 class="login-title" id="lf-title">Masuk ke Akun Anda</h2>' +
            '<div id="lf-std">' +
              '<div class="fld"><label for="lf-email">Alamat Email</label><div class="iw"><span>' + ico('mail', 18) + '</span><input class="inp" id="lf-email" type="email" autocomplete="username" inputmode="email" placeholder="Masukkan email Anda"></div></div>' +
              '<div class="fld mt16"><label for="lf-kode">PIN / Kata Sandi</label>' + Ui.pw('lf-kode', 'Masukkan PIN atau kata sandi', 'current-password') + '</div>' +
              '<div class="login-aux" style="justify-content:space-between"><button type="button" class="login-link" data-act="loginLupa">Lupa PIN / Kata Sandi?</button><button type="button" class="login-link" data-act="loginBantuan">Butuh bantuan masuk?</button></div>' +
            '</div>' +
            '<div id="lf-dar" hidden>' +
              '<div class="callout mb">' + ico('alert', 18) + '<div>Akses darurat hanya untuk pemulihan apabila akun admin utama tidak dapat masuk.</div></div>' +
              '<div class="fld"><label for="lf-du">Nama Pengguna Darurat</label><input class="inp" id="lf-du" autocomplete="off" placeholder="darurat"></div>' +
              '<div class="fld mt16"><label for="lf-dp">Kata Sandi Darurat</label>' + Ui.pw('lf-dp', 'Masukkan kata sandi darurat', 'off') + '</div>' +
            '</div>' +
            '<div class="ferr mt8" id="lf-err" role="alert">' + esc(pesan || '') + '</div>' +
            '<button class="btn blk lg login-submit mt16" id="lf-go" type="submit">Masuk</button>' +
            '<div class="login-or" aria-hidden="true"><span>atau</span></div>' +
            '<button type="button" class="btn sec blk login-alt" data-act="loginDarurat" id="lf-dar-link">' + ico('shield', 16) + ' Akses Darurat Admin</button>' +
          '</form>' +
        '</div></div>';
      $('lf').onsubmit = function (e) { e.preventDefault(); App.login(); };
      Api.call('app.info', {}).then(function (r) { if (r.success && r.data && r.data.nama) { try { localStorage.setItem('lms_appname', r.data.nama); } catch (e) { } if (!$('app') || $('app').hidden) { document.title = r.data.nama; document.querySelectorAll('.login-appname').forEach(function (b) { b.textContent = r.data.nama; }); } } });
      setTimeout(function () { var f = $('lf-email'); if (f) f.focus(); }, 50);
    },
    login: async function () {
      var dar = !$('lf-dar').hidden, btn = $('lf-go'), err = $('lf-err'); err.textContent = '';
      var data, aksi;
      if (dar) { aksi = 'auth.darurat'; data = { username: $('lf-du').value.trim(), password: $('lf-dp').value }; if (!data.username || !data.password) { err.textContent = 'Isi nama pengguna dan kata sandi darurat.'; return; } }
      else { var pVal = $('lf-kode').value.trim(); aksi = 'auth.login'; data = { email: $('lf-email').value.trim(), kode: pVal, pin: pVal }; if (!data.email || !pVal) { err.textContent = 'Isi email dan PIN / kata sandi.'; return; } }
      Ui.sibuk(btn, true, 'Memeriksa...');
      var r = await Api.call(aksi, data, { write: true });
      Ui.sibuk(btn, false);
      if (!r.success) { err.textContent = r.message || 'Gagal masuk.'; return; }
      K.setSesi(r.data.token, r.data.me, r.data.boot); App.masuk();
      if (r.data.perluGantiSandi) setTimeout(function () { Ui.toast('Demi keamanan, tingkatkan PIN akun Anda menjadi kata sandi minimal 8 karakter (huruf + angka) di menu Profil.', 'warn'); }, 600);
    },
    masuk: function () {
      $('login').hidden = true; $('login').innerHTML = ''; $('boot').hidden = true; $('app').hidden = false;
      try { localStorage.setItem('lms_appname', K.namaApp()); } catch (e) { }
      document.title = K.namaApp(); V.dibuka = {}; if (window.NT) NT.reset();
      if (!location.hash || !boleh(parts()[0] || '')) location.hash = '#/';
      App.shell(); Ui.render(); Sync.start();
      Sync.prefetch();
    },
    logout: function () { Ui.closeModal(true); K.clear(); Sync.stop(); V = {}; if (window.NT) { NT.reset(); } location.hash = '#/'; App.showLogin(); },
    /** Tampilkan pop-up pengumuman wajib baca & konfirmasi (memblokir fitur lain hingga dikonfirmasi). */
    cekPengumumanWajib: function () {
      var list = (S.boot && S.boot.pengumumanWajib) || [];
      if (!list.length) return;
      var g = list[0], ov = $('overlay');
      if (ov && ov.classList.contains('on') && ov.dataset.tag === 'pgm:' + g.id) return;
      var scopeLbl = g.target === 'kelas'
        ? 'Pengumuman Kelas: ' + (g.kelas_nama || 'Kelas Anda')
        : (g.target === 'pengajar' ? 'Pengumuman Resmi Admin untuk Pengajar' : (g.target === 'peserta' ? 'Pengumuman Resmi Admin untuk Peserta' : 'Pengumuman Resmi Admin'));
      var body =
        '<div class="pgm-meta">' +
          '<span class="badge b-pri">' + ico('bell', 12) + ' ' + esc(scopeLbl) + '</span>' +
          (list.length > 1 ? '<span class="badge b-amb">1 dari ' + list.length + ' pengumuman</span>' : '') +
        '</div>' +
        '<h3 class="pgm-judul">' + esc(g.judul) + '</h3>' +
        '<div class="pgm-isi">' + Ui.md(g.isi) + '</div>' +
        '<div class="sm mute">Dari: <b>' + esc(g.pembuat_nama || 'Admin') + '</b> (' + esc(Ui.ROLE_L[g.pembuat_role] || g.pembuat_role) + ')' + (g.dibuat ? ' · ' + esc(Wkt.fmt(g.dibuat)) : '') + '</div>' +
        '<label class="pgm-ack"><input type="checkbox" id="pgm-chk" data-ch="pgmChk"><span>Saya telah membaca dan memahami isi pengumuman ini.</span></label>';
      Ui.modal({
        title: 'Pengumuman Penting',
        locked: true,
        tag: 'pgm:' + g.id,
        noFocus: true,
        body: body,
        foot: '<button type="button" class="btn blk" id="pgm-ok" data-act="pgmKonfirm" data-id="' + esc(g.id) + '" disabled>' + ico('check', 16) + ' Konfirmasi & Lanjutkan</button>'
      });
    },

    /* ---------- SHELL ---------- */
    shell: function () {
      var role = S.me.role, items = menu(), mini = false, savedW = 0;
      try { mini = localStorage.getItem('lms_mini') === '1'; savedW = parseInt(localStorage.getItem('lms_side_w') || '0', 10) || 0; } catch (e) { }
      var side = $('side'); side.className = 'side' + (mini ? ' mini' : '') + (side.classList.contains('open') ? ' open' : '');
      if (savedW >= 210 && savedW <= 380) side.style.setProperty('--side-w', savedW + 'px');
      var lblMini = mini ? 'Perlebar menu' : 'Ciutkan menu';
      side.innerHTML = '<div class="side-cap"><div class="brand"><span class="logo">' + ico('school', 24) + '</span><div class="grow trunc"><b>' + esc(K.namaApp()) + '</b><small>Portal Pembelajaran</small></div><button class="iconbtn side-tog" data-act="miniSide" aria-controls="side" aria-expanded="' + (!mini) + '" aria-label="' + lblMini + '" title="' + lblMini + '">' + ico('panel', 18) + '</button></div></div><div class="side-sheet"><nav class="nav" aria-label="Menu utama"><span class="nav-pill" id="nav-pill" aria-hidden="true"></span>' + items.map(function (m) { return '<a href="' + m[1] + '" data-nav="' + m[0] + '" title="' + esc(m[2]) + '">' + ico(m[3], 19) + '<span class="lbl">' + esc(m[2]) + '</span></a>'; }).join('') + '</nav><div class="side-foot"><button type="button" class="side-install" id="btn-install" data-act="installApp" title="Pasang Aplikasi" aria-label="Pasang aplikasi ke layar utama"' + (App._installEv ? '' : ' hidden') + '>' + ico('download', 18) + '<span class="lbl">Pasang Aplikasi</span></button><button type="button" class="side-exit" data-act="logout" title="Keluar" aria-label="Keluar dari akun">' + ico('logout', 18) + '<span class="lbl">Keluar</span></button></div></div><div class="side-resizer" id="side-resizer" role="separator" aria-orientation="vertical" aria-label="Seret untuk mengubah lebar sidebar" title="Seret untuk mengatur lebar sidebar (klik ganda untuk reset)"></div>';
      App.initSideResize();
      var bn = (BNAV[role] || []).map(function (k) { return items.find(function (m) { return m[0] === k; }); }).filter(Boolean);
      $('bnav').innerHTML = '<span class="bnav-ink" id="bnav-ink" aria-hidden="true"></span>' + bn.map(function (m) { return '<a href="' + m[1] + '" data-nav="' + m[0] + '">' + ico(m[3], 22) + '<span>' + esc(m[2].replace('Tugas & Penilaian', 'Penilaian').replace('Pertemuan & Materi', 'Materi').replace('Tugas & Nilai', 'Tugas')) + '</span></a>'; }).join('') + (items.length > bn.length ? '<a href="#" data-act="bukaSide">' + ico('menu', 22) + '<span>Menu</span></a>' : '');
      requestAnimationFrame(function () { App.syncNavIndicator(true); });
    },
    syncNavIndicator: function (instant) {
      var pill = $('nav-pill'), nav = pill && pill.parentNode, onSide = nav && nav.querySelector('a.on');
      if (pill && onSide) {
        if (instant) pill.style.transition = 'none';
        pill.style.transform = 'translateY(' + onSide.offsetTop + 'px)';
        pill.style.height = onSide.offsetHeight + 'px';
        pill.style.opacity = '1';
        if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
      } else if (pill) { pill.style.opacity = '0'; }
      var ink = $('bnav-ink'), bn = $('bnav'), onBn = bn && bn.querySelector('a.on');
      if (ink && onBn) {
        if (instant) ink.style.transition = 'none';
        ink.style.transform = 'translateX(' + onBn.offsetLeft + 'px)';
        ink.style.width = onBn.offsetWidth + 'px';
        ink.style.opacity = '1';
        if (instant) { void ink.offsetWidth; ink.style.transition = ''; }
      } else if (ink) { ink.style.opacity = '0'; }
    },
    initSideResize: function () {
      var handle = $('side-resizer'), side = $('side'); if (!handle || !side) return;
      handle.ondblclick = function () {
        side.classList.remove('mini'); side.style.removeProperty('--side-w');
        try { localStorage.removeItem('lms_side_w'); localStorage.setItem('lms_mini', '0'); } catch (e) { }
        var btn = side.querySelector('[data-act="miniSide"]'); if (btn) { btn.setAttribute('aria-label', 'Ciutkan menu'); btn.setAttribute('title', 'Ciutkan menu'); }
      };
      handle.onmousedown = function (e) {
        if (window.innerWidth <= 900) return;
        e.preventDefault();
        var wasMini = side.classList.contains('mini');
        if (wasMini) { side.classList.remove('mini'); }
        side.classList.add('resizing'); document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none';
        var onMove = function (ev) {
          var w = Math.max(210, Math.min(380, ev.clientX));
          side.style.setProperty('--side-w', w + 'px');
        };
        var onUp = function (ev) {
          window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp);
          side.classList.remove('resizing'); document.body.style.cursor = ''; document.body.style.userSelect = '';
          var w = Math.max(210, Math.min(380, ev.clientX));
          side.style.setProperty('--side-w', w + 'px');
          try { localStorage.setItem('lms_side_w', String(w)); localStorage.setItem('lms_mini', '0'); } catch (err) { }
          var btn = side.querySelector('[data-act="miniSide"]'); if (btn) { btn.setAttribute('aria-label', 'Ciutkan menu'); btn.setAttribute('title', 'Ciutkan menu'); }
        };
        window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
      };
    },
    topbar: function (p, animate) {
      var nama = S.me.nama, name = p[0] || 'dashboard', m = menu().find(function (x) { return x[0] === name; });
      var judul = name === 'dashboard' ? 'Dashboard' : (name === 'ruang' ? 'Ruang Pertemuan' : (m ? m[2] : K.namaApp()));
      var n = App.notif().length, roleLbl = Ui.ROLE_L[S.me.role] || S.me.role;
      $('top').innerHTML =
        '<button class="iconbtn menu-btn" data-act="bukaSide" aria-controls="side" aria-expanded="false" aria-label="Buka menu">' + ico('menu') + '</button>' +
        '<div class="grow' + (animate ? ' top-swap' : '') + '"><div class="top-title">' + esc(judul) + '</div></div>' +
        '<button type="button" class="top-search hide-m" data-act="cari" aria-label="Cari kelas, materi, atau tugas">' + ico('search', 16) + '<span>Cari apa saja...</span><kbd>Ctrl K</kbd></button>' +
        '<button type="button" class="iconbtn show-m-only" data-act="cari" aria-label="Cari">' + ico('search') + '</button>' +
        App.themeBtnHtml() +
        '<button type="button" class="iconbtn" data-act="bell" aria-label="Pemberitahuan">' + ico('bell') + (n ? '<span class="bell-cnt">' + (n > 9 ? '9+' : n) + '</span>' : '') + '</button>' +
        '<button type="button" class="iconbtn hide-m" data-act="bantuan" aria-label="Bantuan">' + ico('help') + '</button>' +
        '<a class="top-prof" href="#/profil" aria-label="Profil ' + esc(nama) + '">' + Ui.avatar(nama, 's') + '<div class="tp-meta hide-m"><span class="tp-name trunc">Halo, ' + esc(nama.split(' ')[0]) + '</span><span class="tp-role trunc">' + esc(roleLbl) + '</span></div></a>';
    },
    notif: function () {
      var out = [], b = S.boot; if (!b) return out;
      if (S.me.role === 'admin' || S.me.role === 'pengajar') {
        (b.antreanNilai || []).slice(0, 5).forEach(function (a) { out.push({ ico: 'clipboard', t: a.peserta_nama + ' mengumpulkan ' + a.tugas_judul, s: a.kelas_nama + ' · ' + Wkt.rel(a.waktu), h: '#/penilaian/' + a.id }); });
        (b.pasif || []).slice(0, 3).forEach(function (p) { out.push({ ico: 'alert', t: p.nama + ' belum aktif ' + (p.hari > 999 ? '(belum mulai)' : p.hari + ' hari'), s: 'Peserta pasif', h: '#/laporan' }); });
      } else { var d = K.D(); if (d) { K.tenggat(d).filter(function (x) { return x.sisa < 3; }).slice(0, 5).forEach(function (x) { out.push({ ico: 'clock', t: 'Tenggat ' + x.t.judul, s: P.dayLabel(x.sisa, x.t.tenggat)[0] + ' · ' + x.k.nama, h: S.me.role === 'peserta' ? '#/ruang/' + x.p.id : '#/' }); }); K.nilaiTerbaru(d).slice(0, 2).forEach(function (x) { out.push({ ico: 'star', t: 'Nilai baru: ' + x.t.judul, s: x.c.status === 'revisi' ? 'Perlu revisi' : Math.round(x.c.nilai) + '/100', h: '#/' }); }); } }
      return out;
    }
  };
  window.App = App;

  /* ---------- ROUTER & RENDER ---------- */
  var pending = false, lastNavIdx = -1, lastMain = '', lastDepth = 0, barTimer = null;
  function typing() { var a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('view').contains(a)); }
  var lastRoute = '';
  function navIndex(name) { var k = name === 'ruang' ? 'kelas' : (name || 'dashboard'); return menu().findIndex(function (m) { return m[0] === k; }); }
  function fireRouteBar() {
    var rb = $('route-bar'); if (!rb) return;
    clearTimeout(barTimer); rb.classList.remove('go'); void rb.offsetWidth; rb.classList.add('go');
    barTimer = setTimeout(function () { rb.classList.remove('go'); }, 420);
  }
  function triggerPageMotion(view, name, depth) {
    var idx = navIndex(name), cls = 'pg-in-fwd';
    if (lastMain && lastMain === name && depth !== lastDepth) cls = depth > lastDepth ? 'pg-in-deep' : 'pg-in-bwd';
    else if (lastNavIdx >= 0 && idx >= 0 && idx < lastNavIdx) cls = 'pg-in-bwd';
    else if (lastNavIdx < 0) cls = 'pg-in-pop';
    view.classList.remove('pg-in-fwd', 'pg-in-bwd', 'pg-in-deep', 'pg-in-pop');
    void view.offsetWidth;
    view.classList.add(cls);
    // Staggered entrance for cards/stats/nodes (capped at 8 items for crispness)
    var items = view.querySelectorAll(':scope > .dash-banner, :scope > .kpi-grid > .kpi, :scope > .g > .card, :scope > .card, :scope > .lap-grid > .lap-card, :scope > .col > .mcard');
    for (var i = 0; i < items.length && i < 8; i++) {
      items[i].style.setProperty('--st', i);
      items[i].classList.add('stagger-in');
    }
    fireRouteBar();
    lastNavIdx = idx; lastMain = name; lastDepth = depth;
  }
  Ui.render = function () {
    if (!S.me || !S.boot || $('app').hidden) return;
    K.dirty();
    var p = parts(), name = p[0] || 'dashboard', view = $('view');
    if (!boleh(p[0] || '')) { location.hash = '#/'; return; }
    var same = lastRoute === location.hash, y = window.scrollY;
    // simpan ketikan pengguna (draf) agar tidak hilang saat tampilan disegarkan di latar belakang
    var draft = {};
    view.querySelectorAll('input[id],textarea[id]').forEach(function (e) { if (e.type !== 'file' && e.type !== 'checkbox' && e.value !== e.defaultValue) draft[e.id] = { v: e.value, dv: e.defaultValue }; });
    document.body.classList.toggle('sd', K.sd());
    ['sd', 'standar', 'dewasa'].forEach(function (m) { document.body.classList.toggle('mode-' + m, K.mode() === m); });
    var html;
    try { html = Ui.pilihHalaman(name, p); } catch (e) { console.error(e); html = '<div class="card">' + Ui.empty('alert', 'Terjadi kesalahan saat menampilkan halaman ini.', '<div class="mt8"><button class="btn sm" onclick="location.reload()">Muat ulang</button></div>') + '</div>'; }
    var prevMain = lastMain;
    view.innerHTML = html; lastRoute = location.hash;
    Object.keys(draft).forEach(function (id) { var e = document.getElementById(id); if (e && e.defaultValue === draft[id].dv) e.value = draft[id].v; });
    App.topbar(p, !same && prevMain !== name);
    document.querySelectorAll('[data-nav]').forEach(function (a) { var k = a.dataset.nav, on = k === name || (name === 'ruang' && k === 'kelas') || (k === 'dashboard' && name === 'dashboard'); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('side').classList.remove('open'); $('scrim').classList.remove('on');
    requestAnimationFrame(function () { App.syncNavIndicator(false); });
    if (!same) triggerPageMotion(view, name, p.length);
    window.scrollTo(0, same ? y : 0);
    App.cekPengumumanWajib();
  };
  Ui.pilihHalaman = function (name, p) {
    switch (name) {
      case 'dashboard': return Pages.dashboard();
      case 'kelas': return p[1] ? Pages.kelasDetail(p) : Pages.kelasList();
      case 'jalur': return Pages.jalurList();
      case 'pertemuan': return p[1] ? Pages.pertemuanDetail(p) : Pages.pertemuanList();
      case 'penilaian': return Pages.penilaian(p);
      case 'pengguna': return Pages.pengguna();
      case 'pengumuman': return Pages.pengumuman();
      case 'notifikasi': return Pages.notifikasi(p);
      case 'laporan': return Pages.laporan();
      case 'audit': return Pages.auditLog();
      case 'pengaturan': return Pages.pengaturan();
      case 'profil': return Pages.profil();
      case 'ruang': return Pages.ruang(p);
      case 'tugas': return Pages.tugasSaya();
      default: return Pages.dashboard();
    }
  };
  Ui.safeRender = function () { if (Ui.isModalOpen() || typing()) { pending = true; return; } pending = false; Ui.render(); };
  Ui.flush = function () { if (pending && !Ui.isModalOpen() && !typing()) { pending = false; Ui.render(); } };
  document.addEventListener('focusout', function () { setTimeout(Ui.flush, 80); });
  window.addEventListener('hashchange', function () { if (S.me) Ui.render(); });

  /* ---------- AKSI GLOBAL ---------- */
  Acts.modalX = function () { Ui.closeModal(); };
  Acts.logout = function () { App.logout(); };
  Acts.pgmChk = function (el) { var b = $('pgm-ok'); if (b) b.disabled = !el.checked; };
  Acts.pgmKonfirm = async function (el) {
    var id = el.dataset.id;
    Ui.sibuk(el, true, 'Menyimpan konfirmasi...');
    var r = await Api.call('pengumuman.baca', { id: id }, { write: true });
    if (!r.success) { Ui.sibuk(el, false); return Ui.toast(r.message || 'Gagal menyimpan konfirmasi.', 'err'); }
    if (S.boot && S.boot.pengumumanWajib) S.boot.pengumumanWajib = S.boot.pengumumanWajib.filter(function (x) { return x.id !== id; });
    K.save();
    Ui.closeModal(true);
    if (S.boot && S.boot.pengumumanWajib && S.boot.pengumumanWajib.length) setTimeout(function () { App.cekPengumumanWajib(); }, 190);
    else Ui.toast('Terima kasih, pengumuman telah dikonfirmasi.', 'ok');
  };
  Acts.togTheme = function () { App.setTheme(App.theme() === 'dark' ? 'light' : 'dark'); };
  Acts.bukaSide = function (el, e) { if (e) e.preventDefault(); $('side').classList.add('open'); $('scrim').classList.add('on'); if (el) el.setAttribute('aria-expanded', 'true'); };
  Acts.miniSide = function (el) {
    var s = $('side'); s.classList.toggle('mini');
    var mini = s.classList.contains('mini');
    var lbl = mini ? 'Perlebar menu' : 'Ciutkan menu';
    if (el) { el.setAttribute('aria-label', lbl); el.setAttribute('title', lbl); el.setAttribute('aria-expanded', String(!mini)); }
    try { localStorage.setItem('lms_mini', mini ? '1' : '0'); } catch (e) { }
    setTimeout(function () { App.syncNavIndicator(false); }, 210);
  };
  Acts.loginBantuan = function () { Ui.modal({ title: 'Butuh bantuan masuk?', body: '<p>Gunakan <b>email</b> yang didaftarkan admin beserta <b>PIN 6 digit</b> (peserta/orang tua) atau <b>kata sandi</b> (admin/pengajar) yang diberikan kepada Anda.</p><ul style="padding-left:18px;color:var(--ink2)"><li>Lupa PIN atau kata sandi? Klik <b>Lupa PIN / Kata Sandi?</b> untuk menerima kode OTP lewat email/WhatsApp, atau hubungi admin.</li><li>Anda dapat mengganti PIN/kata sandi sendiri di menu Profil setelah masuk.</li><li>Orang tua: gunakan akun yang dibuat admin untuk Anda.</li></ul>', foot: '<button class="btn" data-act="modalX">Mengerti</button>' }); };
  /** Pemulihan akses mandiri (OTP via Email / WhatsApp) dari layar login. */
  Acts.loginLupa = function () {
    var emDef = ($('lf-email') && $('lf-email').value.trim()) || '';
    Ui.modal({
      title: 'Pemulihan PIN / Kata Sandi (OTP)',
      body: '<div id="otp-s1">' +
          '<p class="sm mute">Masukkan alamat email akun Anda. Kami akan mengirimkan <b>kode OTP 6 digit</b> ke email (dan WhatsApp bila aktif) untuk mengatur ulang akses Anda.</p>' +
          '<div class="fld mt16"><label for="otp-em">Alamat Email *</label><input type="email" class="inp" id="otp-em" value="' + esc(emDef) + '" placeholder="email@sekolah.sch.id" autocomplete="email"></div>' +
          '<div class="ferr mt8" id="otp-err" role="alert"></div>' +
        '</div>' +
        '<div id="otp-s2" hidden>' +
          '<div class="callout info mb">' + ico('mail', 18) + '<div class="sm" id="otp-info">Kode OTP 6 digit telah dikirim (berlaku 10 menit).</div></div>' +
          '<div class="fld"><label for="otp-kode">Kode OTP (6 digit) *</label><input class="inp" id="otp-kode" inputmode="numeric" maxlength="6" placeholder="6 digit kode OTP" autocomplete="one-time-code"></div>' +
          '<div class="fld mt8"><label for="otp-baru" id="otp-lbl-baru">PIN / Kata Sandi Baru *</label>' + Ui.pw('otp-baru', '6 digit PIN (peserta) atau min 8 kar huruf+angka (staf)', 'new-password') + '</div>' +
          '<div class="fld mt8"><label for="otp-ulang">Ulangi PIN / Kata Sandi Baru *</label>' + Ui.pw('otp-ulang', 'Ketik ulang akses baru', 'new-password') + '</div>' +
          '<div class="ferr mt8" id="otp-err2" role="alert"></div>' +
        '</div>',
      foot: '<button type="button" class="btn sec" data-act="modalX">Batal</button><button type="button" class="btn" id="otp-go1" data-act="otpMinta">' + ico('send', 15) + ' Kirim Kode OTP</button><button type="button" class="btn" id="otp-go2" data-act="otpReset" hidden>' + ico('check', 15) + ' Simpan Akses Baru</button>'
    });
  };
  Acts.otpMinta = async function (el) {
    var em = ($('otp-em') && $('otp-em').value.trim()) || '', err = $('otp-err'); if (err) err.textContent = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { if (err) err.textContent = 'Masukkan format email yang valid.'; return; }
    Ui.sibuk(el, true, 'Mengirim OTP...');
    var r = await Api.call('auth.otpMinta', { email: em }, { write: true });
    Ui.sibuk(el, false);
    if (!r.success) { if (err) err.textContent = r.message || 'Gagal mengirim OTP.'; return; }
    $('otp-s1').hidden = true; $('otp-s2').hidden = false; $('otp-go1').hidden = true; $('otp-go2').hidden = false;
    if ($('otp-info')) $('otp-info').textContent = r.message || 'Kode OTP 6 digit telah dikirim.';
    if (r.data && r.data.kuat && $('otp-lbl-baru')) $('otp-lbl-baru').textContent = 'Kata Sandi Baru (min. 8 karakter, huruf + angka) *';
    setTimeout(function () { if ($('otp-kode')) $('otp-kode').focus(); }, 40);
  };
  Acts.otpReset = async function (el) {
    var em = ($('otp-em') && $('otp-em').value.trim()) || '', otp = ($('otp-kode') && $('otp-kode').value.trim()) || '';
    var baru = ($('otp-baru') && $('otp-baru').value.trim()) || '', ulang = ($('otp-ulang') && $('otp-ulang').value.trim()) || '';
    var err = $('otp-err2'); if (err) err.textContent = '';
    if (!/^\d{6}$/.test(otp)) { if (err) err.textContent = 'Masukkan 6 digit kode OTP.'; return; }
    if (!baru || baru !== ulang) { if (err) err.textContent = 'Konfirmasi PIN / kata sandi baru tidak sama.'; return; }
    Ui.sibuk(el, true, 'Menyimpan...');
    var r = await Api.call('auth.otpReset', { email: em, otp: otp, baru: baru }, { write: true });
    Ui.sibuk(el, false);
    if (!r.success) { if (err) err.textContent = r.message || 'Gagal mengatur ulang akses.'; return; }
    Ui.closeModal(true);
    Ui.toast(r.message || 'Akses berhasil diatur ulang.', 'ok');
    if ($('lf-email')) $('lf-email').value = em;
    if ($('lf-kode')) { $('lf-kode').value = ''; $('lf-kode').focus(); }
  };
  /** Toolbar format Markdown ringan untuk textarea (materi, tugas, kuis, pengumuman). */
  Acts.mdFmt = function (el) {
    var ta = document.getElementById(el.dataset.t); if (!ta) return;
    var k = el.dataset.k, a = ta.selectionStart || 0, b = ta.selectionEnd || 0, sel = ta.value.slice(a, b);
    var rep = sel, cur = a;
    if (k === 'b') { rep = '**' + (sel || 'teks tebal') + '**'; cur = a + 2; }
    else if (k === 'i') { rep = '*' + (sel || 'teks miring') + '*'; cur = a + 1; }
    else if (k === 'code') { rep = '`' + (sel || 'rumus/kode') + '`'; cur = a + 1; }
    else if (k === 'h') { rep = '\n## ' + (sel || 'Subjudul') + '\n'; cur = a + 4; }
    else if (k === 'ul') { rep = (sel ? sel.split('\n').map(function (l) { return '- ' + l; }).join('\n') : '\n- Poin 1\n- Poin 2'); cur = a + 3; }
    else if (k === 'ol') { rep = (sel ? sel.split('\n').map(function (l, i) { return (i + 1) + '. ' + l; }).join('\n') : '\n1. Langkah 1\n2. Langkah 2'); cur = a + 4; }
    else if (k === 'q') { rep = '\n> ' + (sel || 'Catatan penting'); cur = a + 3; }
    else if (k === 'link') { rep = '[' + (sel || 'Nama tautan') + '](https://)'; cur = a + rep.length - 1; }
    ta.value = ta.value.slice(0, a) + rep + ta.value.slice(b);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = sel ? a + rep.length : cur;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  };
  function setLoginMode(isDar) {
    var d = $('lf-dar'), s = $('lf-std'), ttl = $('lf-title'), lnk = $('lf-dar-link');
    if (!d || !s) return;
    d.hidden = !isDar; s.hidden = isDar; $('lf-err').textContent = '';
    if (ttl) ttl.textContent = isDar ? 'Akses Darurat Admin' : 'Masuk ke Akun Anda';
    if (lnk) lnk.innerHTML = isDar ? ico('arrowL', 16) + ' Kembali ke Login Akun' : ico('shield', 16) + ' Akses Darurat Admin';
    setTimeout(function () { var f = $(isDar ? 'lf-du' : 'lf-email'); if (f) f.focus(); }, 40);
  }
  Acts.loginDarurat = function () { setLoginMode($('lf-dar').hidden); };
  Acts.bell = function () { var l = App.notif(); Ui.modal({ title: 'Pemberitahuan', body: l.length ? l.map(function (x) { return '<a class="lrow click" href="' + esc(x.h) + '" data-act="modalX"><span class="ibox">' + ico(x.ico) + '</span><div class="grow"><div class="t">' + esc(x.t) + '</div><div class="s">' + esc(x.s) + '</div></div></a>'; }).join('') : Ui.empty('circleCheck', 'Tidak ada pemberitahuan baru.'), foot: '<button class="btn" data-act="modalX">Tutup</button>' }); };
  Acts.bantuan = function () {
    var T = { admin: ['Buat akun di menu <b>Pengguna</b> (atau Impor CSV).', 'Buat <b>Kelas</b>, tetapkan pengajar, tambahkan peserta.', 'Susun pertemuan dan prasyarat di detail kelas.', 'Pantau di <b>Dashboard</b> dan <b>Laporan</b>.'], pengajar: ['Buka <b>Kelas</b> Anda, tambahkan pertemuan, materi, dan tugas.', 'Atur urutan dengan seret kartu; atur prasyarat di panel kanan.', 'Nilai pengumpulan di <b>Tugas & Penilaian</b>.', 'Lihat peserta pasif di Dashboard.'], peserta: ['Mulai dari kartu <b>Langkah berikutnya</b> di Beranda.', 'Pertemuan terkunci akan terbuka setelah prasyaratnya selesai.', 'Kumpulkan tugas di Ruang Pertemuan, lalu tandai selesai.', 'Cek nilai dan umpan balik di <b>Tugas & Nilai</b>.'], ortu: ['Pilih nama anak di bagian atas (bila lebih dari satu).', 'Lihat progres, tenggat, dan nilai.', 'Akun orang tua hanya bisa melihat, tidak bisa mengubah.', 'Hubungi pengajar bila ada pertanyaan.'] };
    Ui.modal({ title: 'Panduan Singkat', body: '<ol style="padding-left:20px;display:flex;flex-direction:column;gap:8px">' + T[S.me.role].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>', foot: '<button class="btn" data-act="modalX">Mengerti</button>' });
  };
  Acts.cari = function () {
    Ui.modal({
      title: 'Pencarian Cepat',
      body: '<div class="iw"><span>' + ico('search', 18) + '</span><input class="inp" id="cr-q" placeholder="Cari kelas, pertemuan, tugas, materi' + (S.me.role === 'admin' ? ', pengguna' : '') + '" data-in="cariQ" autocomplete="off" aria-label="Kata kunci pencarian"></div><div id="cr-hasil" class="cr-hasil" role="listbox" aria-label="Hasil pencarian">' + Ui.empty('search', 'Ketik untuk mencari. Pintasan: Ctrl+K') + '</div>',
      foot: '<div class="cr-hint grow sm mute"><kbd>↑</kbd><kbd>↓</kbd> Pilih &nbsp; <kbd>Enter</kbd> Buka &nbsp; <kbd>Esc</kbd> Tutup</div><button type="button" class="btn sec sm" data-act="modalX">Tutup</button>'
    });
  };
  Acts.cariQ = Ui.debounce(function (el) {
    var q = el.value.trim().toLowerCase(), d = K.D(), hasil = $('cr-hasil'), peran = S.me.role === 'peserta' || S.me.role === 'ortu';
    if (!hasil) return;
    if (!q) { hasil.innerHTML = Ui.empty('search', 'Ketik untuk mencari. Pintasan: Ctrl+K'); return; }
    if (!d) { hasil.innerHTML = Ui.empty('search', 'Belum ada data kelas yang terhubung.'); return; }
    var X = K.ix(d);
    var ptHref = function (id) { return (peran ? '#/ruang/' : '#/pertemuan/') + id; };
    var groups = [
      ['Kelas', []], ['Pertemuan', []], ['Tugas', []], ['Materi', []], ['Pengguna', []]
    ];
    (d.kelas || []).forEach(function (k) { if (k.nama.toLowerCase().indexOf(q) > -1) groups[0][1].push(['school', k.nama, 'Kelas · ' + (k.status || 'aktif'), '#/kelas/' + k.id]); });
    (d.pertemuan || []).forEach(function (p) { if (p.judul.toLowerCase().indexOf(q) > -1 && X.kelas[p.kelas_id]) groups[1][1].push(['video', p.judul, 'Pertemuan ' + p.urutan + ' · ' + X.kelas[p.kelas_id].nama, ptHref(p.id)]); });
    (d.tugas || []).forEach(function (t) { var p = X.pt[t.pertemuan_id]; if (p && X.kelas[p.kelas_id] && t.judul.toLowerCase().indexOf(q) > -1) groups[2][1].push(['clipboard', t.judul, 'Pertemuan ' + p.urutan + ' · ' + X.kelas[p.kelas_id].nama, ptHref(p.id)]); });
    (d.materi || []).forEach(function (m) { var p = X.pt[m.pertemuan_id]; if (p && X.kelas[p.kelas_id] && m.judul.toLowerCase().indexOf(q) > -1) groups[3][1].push(['folder', m.judul, 'Pertemuan ' + p.urutan + ' · ' + X.kelas[p.kelas_id].nama, ptHref(p.id)]); });
    if (S.me.role === 'admin') (d.users || []).forEach(function (u) { if ((u.nama + ' ' + u.email).toLowerCase().indexOf(q) > -1) groups[4][1].push(['user', u.nama, Ui.ROLE_L[u.role] + ' · ' + u.email, '#/pengguna', u.nama]); });
    var total = 0, html = '';
    groups.forEach(function (g) {
      if (!g[1].length) return;
      var slice = g[1].slice(0, 5);
      html += '<div class="cr-grp">' + esc(g[0]) + ' <span>(' + g[1].length + ')</span></div>';
      slice.forEach(function (r) {
        var isFirst = total === 0;
        html += '<a class="lrow click cr-item' + (isFirst ? ' cr-on' : '') + '" role="option" aria-selected="' + isFirst + '" href="' + esc(r[3]) + '" data-act="' + (r[4] ? 'cariUser' : 'modalX') + '"' + (r[4] ? ' data-q="' + esc(r[4]) + '"' : '') + '><span class="ibox">' + ico(r[0]) + '</span><div class="grow"><div class="t trunc">' + esc(r[1]) + '</div><div class="s trunc">' + esc(r[2]) + '</div></div></a>';
        total++;
      });
    });
    hasil.innerHTML = total ? html : Ui.empty('search', 'Tidak ada hasil untuk “' + el.value.trim() + '”.');
  }, 120);
  Acts.installApp = async function () {
    var ev = App._installEv; if (!ev) return;
    ev.prompt();
    try { await ev.userChoice; } catch (e) { }
    App._installEv = null; App.syncInstallBtn();
  };
  App._installEv = null;
  App.syncInstallBtn = function () { var b = $('btn-install'); if (b) b.hidden = !App._installEv; };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); App._installEv = e; App.syncInstallBtn(); });
  window.addEventListener('appinstalled', function () { App._installEv = null; App.syncInstallBtn(); Ui.toast('Aplikasi berhasil dipasang di perangkat Anda.', 'ok'); });
  /** Hasil pencarian pengguna: buka halaman Pengguna dengan filter terisi. */
  Acts.cariUser = function (el) { V.usr = V.usr || { q: '', role: '', status: '', page: 1 }; V.usr.q = el.dataset.q; V.usr.page = 1; Ui.closeModal(); };
  Acts.togPw = function (el) {
    var inp = el.parentNode.querySelector('input'), tampil = inp.type === 'password';
    inp.type = tampil ? 'text' : 'password'; el.innerHTML = ico(tampil ? 'eyeOff' : 'eye', 18);
    el.setAttribute('aria-label', tampil ? 'Sembunyikan PIN' : 'Tampilkan PIN'); el.setAttribute('aria-pressed', tampil ? 'true' : 'false');
  };
  Acts.skipKonten = function (el, e) { if (e) e.preventDefault(); var v = $('view'); v.focus(); };
  Acts.sortTbl = function (el) {
    V.sort = V.sort || {}; var t = el.dataset.t, k = el.dataset.k, st = V.sort[t];
    V.sort[t] = st && st.k === k ? { k: k, d: -st.d } : { k: k, d: 1 };
    if (Pages.refresh && Pages.refresh[t]) Pages.refresh[t](); else Ui.render();
  };

  /* ---------- DELEGASI EVENT ---------- */
  document.addEventListener('click', function (e) {
    var ov = $('overlay'); if (e.target === ov) { Ui.closeModal(); return; }
    var nav = e.target.closest('.side .nav a, .bnav a[data-nav]'); if (nav) { $('side').classList.remove('open'); $('scrim').classList.remove('on'); }
    if (e.target === $('scrim')) { $('side').classList.remove('open'); $('scrim').classList.remove('on'); return; }
    var row = e.target.closest('tr[data-href]'); if (row && !e.target.closest('button,a,input,select,label')) { location.hash = row.dataset.href; return; }
    var el = e.target.closest('[data-act]'); if (!el) return;
    var fn = Acts[el.dataset.act]; if (fn) { if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('input', function (e) { var el = e.target.closest && e.target.closest('[data-in]'); if (el && Acts[el.dataset.in]) Acts[el.dataset.in](el, e); });
  document.addEventListener('change', function (e) { var el = e.target.closest && e.target.closest('[data-ch]'); if (el && Acts[el.dataset.ch]) Acts[el.dataset.ch](el, e); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && Ui.isModalOpen()) Ui.closeModal(); });
  // seret-lepas file ke area unggah (abaikan drag kartu pertemuan)
  document.addEventListener('dragover', function (e) {
    var z = e.target.closest && e.target.closest('.dz[data-for]');
    var hasFiles = e.dataTransfer && e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') > -1;
    if (z && hasFiles) { e.preventDefault(); z.classList.add('over'); }
  });
  document.addEventListener('dragleave', function (e) { var z = e.target.closest && e.target.closest('.dz[data-for]'); if (z) z.classList.remove('over'); });
  document.addEventListener('drop', function (e) { var z = e.target.closest && e.target.closest('.dz[data-for]'); if (!z || !e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); z.classList.remove('over'); var inp = (z.dataset.for && $(z.dataset.for)) || z.querySelector('input[type=file]'); if (inp) { inp.files = e.dataTransfer.files; inp.dispatchEvent(new Event('change', { bubbles: true })); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.me) Sync.check(); });

  // Keyboard: Enter/Spasi mengaktifkan elemen klik non-native; Ctrl+K membuka pencarian; panah navigasi hasil pencarian
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && S.me && !$('app').hidden) { e.preventDefault(); if (!Ui.isModalOpen()) Acts.cari(); else { var q = $('cr-q'); if (q) q.focus(); } return; }
    var crBox = $('cr-hasil');
    if (crBox && Ui.isModalOpen() && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || (e.key === 'Enter' && t && t.id === 'cr-q'))) {
      var items = crBox.querySelectorAll('.cr-item');
      if (!items.length) return;
      e.preventDefault();
      if (e.key === 'Enter') { var act = crBox.querySelector('.cr-item.cr-on') || items[0]; if (act) act.click(); return; }
      var cur = -1; items.forEach(function (x, i) { if (x.classList.contains('cr-on')) cur = i; });
      var nxt = e.key === 'ArrowDown' ? (cur + 1) % items.length : (cur <= 0 ? items.length - 1 : cur - 1);
      items.forEach(function (x, i) { x.classList.toggle('cr-on', i === nxt); x.setAttribute('aria-selected', i === nxt ? 'true' : 'false'); });
      items[nxt].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!t || /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    if (t.matches && t.matches('[data-act],tr[data-href],th.sortable')) { e.preventDefault(); t.click(); }
  });
  // indikator offline
  function statusJaringan() { var o = $('offline'); if (!o) return; var off = navigator.onLine === false; o.hidden = !off; o.innerHTML = off ? ico('wifiOff', 16) + ' Anda sedang offline. Perubahan baru bisa disimpan setelah tersambung kembali.' : ''; if (!off && S.me && S.boot) Sync.soon(300); }
  window.addEventListener('online', statusJaringan); window.addEventListener('offline', statusJaringan);
  window.addEventListener('resize', Ui.debounce(function () { App.syncNavIndicator(true); }, 80));
  // aksesibilitas otomatis untuk konten yang dirender ulang
  var a11yT; function jadwalA11y() { clearTimeout(a11yT); a11yT = setTimeout(function () { Ui.a11y($('view')); }, 30); }
  if (window.MutationObserver) new MutationObserver(jadwalA11y).observe(document.getElementById('view'), { childList: true, subtree: true });

  Api.onAuth = function (msg) {
    if (S.me) {
      Ui.closeModal(true); Sync.stop(); V = {}; if (window.NT) NT.reset();
      K.clear(); location.hash = '#/';
      App.showLogin(msg || 'Sesi berakhir. Silakan masuk kembali.');
    }
  };

  /* ---------- MULAI ---------- */
  function init() {
    Api.warm('boot');
    statusJaringan();
    if (K.load()) { App.masuk(); Sync.check(true); }
    else App.showLogin();
    $('boot').hidden = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
  }
})();
