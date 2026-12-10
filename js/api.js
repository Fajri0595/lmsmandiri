/** api.js: Klien REST PRO ke Google Apps Script (gas-instant-ux-pro + gas-scale-turbo).
 *  - Dedupe baca in-flight + write-epoch (cegah data basi setelah simpan).
 *  - Idempotensi reqId untuk aksi tulis (aman retry saat jaringan HP putus-sambung).
 *  - Pengukur performa Perf.table() & Perf.summary() di console. */
(function () {
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function newReqId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function waitOnline(ms) {
    return new Promise(function (res) {
      if (navigator.onLine !== false) return res();
      var done = function () { clearTimeout(t); window.removeEventListener('online', done); res(); };
      var t = setTimeout(done, ms || 15000);
      window.addEventListener('online', done);
    });
  }

  /* ---------- Pengukur Performa (Prinsip 0) ---------- */
  var Perf = {
    rows: [],
    add: function (action, total, server, cached) {
      this.rows.push({
        action: action,
        totalMs: total,
        serverMs: server != null ? server : null,
        netMs: server != null ? Math.max(0, total - server) : null,
        cache: cached ? 'HIT' : '',
        at: new Date().toLocaleTimeString('id-ID')
      });
      if (this.rows.length > 200) this.rows.shift();
    },
    table: function () { console.table(this.rows.slice(-30)); },
    summary: function () {
      var m = {};
      this.rows.forEach(function (r) {
        var g = m[r.action] = m[r.action] || { n: 0, tot: 0, srv: 0, hit: 0 };
        g.n++; g.tot += r.totalMs; g.srv += (r.serverMs || 0); if (r.cache) g.hit++;
      });
      var out = Object.keys(m).map(function (k) {
        var g = m[k];
        return { action: k, calls: g.n, avgTotalMs: Math.round(g.tot / g.n), avgServerMs: Math.round(g.srv / g.n), cacheHit: g.hit };
      });
      console.table(out);
      return out;
    }
  };

  var Api = {
    token: null,
    onAuth: null,
    _in: {},
    _epoch: 0,
    ok: function () { return typeof CFG.API_URL === 'string' && /^https?:\/\//.test(CFG.API_URL); },
    warm: function (scope) {
      if (!this.ok()) return;
      scope = scope || 'app';
      try {
        var k = 'lms_warm_' + scope, prev = Number(sessionStorage.getItem(k) || 0);
        if (Date.now() - prev < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
      } catch (e) { }
      try { fetch(CFG.API_URL + '?w=' + encodeURIComponent(scope), { mode: 'no-cors', cache: 'no-store' }).catch(function () { }); } catch (e) { }
    },
    call: function (action, data, o) {
      o = o || {};
      var self = this;
      if (o.write) { self._epoch++; return self._do(action, data, o); }
      var key = self._epoch + '|' + action + '|' + (self.token ? self.token.slice(-12) : '') + '|' + JSON.stringify(data || {});
      if (self._in[key]) return self._in[key];
      var p = self._do(action, data, o);
      self._in[key] = p;
      p.then(function () { delete self._in[key]; }, function () { delete self._in[key]; });
      return p;
    },
    _do: async function (action, data, o) {
      if (!this.ok()) return { success: false, message: 'URL API belum diatur. Isi API_URL di js/config.js.', offline: true };
      var isWrite = !!o.write;
      var reqId = isWrite ? (o.reqId || newReqId()) : '';
      var body = JSON.stringify({ action: action, data: data || {}, token: this.token, reqId: reqId });
      var tries = isWrite ? 2 : 3;
      for (var i = 0; i < tries; i++) {
        if (i > 0) {
          await sleep(1000 * i);
          if (navigator.onLine === false) await waitOnline(15000);
        }
        var timeout = o.timeout || (isWrite ? 90000 : (i === 0 ? 25000 : 40000));
        var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, timeout), t0 = performance.now();
        try {
          var res = await fetch(CFG.API_URL, {
            method: 'POST', redirect: 'follow', cache: 'no-store',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: body, signal: ctl.signal
          });
          clearTimeout(t);
          var txt = await res.text(), j;
          try { j = JSON.parse(txt); }
          catch (pe) {
            if ((res.status >= 500 || res.status === 429) && i + 1 < tries) continue;
            return { success: false, message: 'Server merespons tidak valid (HTTP ' + res.status + ').', offline: true };
          }
          Perf.add(action, Math.round(performance.now() - t0), j && j.ms, j && j.cached);
          if (j && j.code === 'AUTH' && this.onAuth) this.onAuth(j.message);
          return j;
        } catch (e) {
          clearTimeout(t);
          if (i + 1 < tries) continue;
        }
      }
      return { success: false, message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.', offline: true };
    }
  };
  window.Api = Api;
  window.Perf = Perf;
})();
