/** api.js: Klien REST PRO ke Google Apps Script (gas-instant-ux-pro + gas-scale-turbo).
 *  - Dedupe baca in-flight + write-epoch (cegah data basi setelah simpan).
 *  - Idempotensi reqId untuk aksi tulis (aman retry saat jaringan HP putus-sambung).
 *  - Auto-batcher (Api.q) menggabungkan panggilan baca paralel dalam 1 tik menjadi 1 POST batch.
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

  /* ---------- Auto-Batcher Panggilan Baca (Bagian 4.3) ---------- */
  var Batcher = {
    q: null,
    add: function (action, data) {
      var self = this;
      return new Promise(function (resolve) {
        if (!self.q) { self.q = []; setTimeout(function () { self.flush(); }, 0); }
        self.q.push({ action: action, data: data || {}, resolve: resolve });
      });
    },
    flush: function () {
      var list = this.q || []; this.q = null;
      if (!list.length) return;
      if (list.length === 1) {
        Api.call(list[0].action, list[0].data).then(list[0].resolve);
        return;
      }
      // Gabungkan panggilan identik dalam 1 batch (maks 10 per chunk)
      var uniq = [], byKey = {};
      list.forEach(function (it) {
        var k = it.action + '|' + JSON.stringify(it.data);
        if (!byKey[k]) { byKey[k] = { action: it.action, data: it.data, cbs: [] }; uniq.push(byKey[k]); }
        byKey[k].cbs.push(it.resolve);
      });
      for (var i = 0; i < uniq.length; i += 10) {
        (function (chunk) {
          if (chunk.length === 1) {
            Api.call(chunk[0].action, chunk[0].data).then(function (r) { chunk[0].cbs.forEach(function (fn) { fn(r); }); });
            return;
          }
          Api.call('batch', { calls: chunk.map(function (c) { return { action: c.action, data: c.data }; }) }).then(function (r) {
            if (r && r.success && Array.isArray(r.data)) {
              chunk.forEach(function (c, idx) {
                var res = r.data[idx] || { success: false, message: 'Gagal memuat data.' };
                c.cbs.forEach(function (fn) { fn(res); });
              });
            } else {
              var err = r || { success: false, message: 'Gagal memuat data.' };
              chunk.forEach(function (c) { c.cbs.forEach(function (fn) { fn(err); }); });
            }
          });
        })(uniq.slice(i, i + 10));
      }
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
    q: function (action, data) { return Batcher.add(action, data); },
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
