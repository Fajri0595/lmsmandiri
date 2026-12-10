/** cfg.js — Nilai bawaan aplikasi digabung dengan config.js. Umumnya tidak perlu diubah. */
(function () {
  var DEFAULT = {
    API_URL: '',
    NAMA_APP: 'LMS TERPADU',
    TZ_OFFSET_JAM: 7,       // WIB = 7, WITA = 8, WIT = 9
    POLL_DETIK: 45,         // cek perubahan data di latar belakang
    IDLE_LOGOUT_MENIT: 60   // keluar otomatis bila tidak aktif (aman untuk komputer lab)
  };
  window.CFG = Object.assign(DEFAULT, window.LMS_CONFIG || {});
})();
