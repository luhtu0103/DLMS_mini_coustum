/* DLMS Mini - Halaman YouTube (dibuka dari tombol YOUTUBE di dashboard).
 * Halaman ini hidup di luar semua halaman (.page), jadi musik terus berputar
 * saat pindah ke halaman OUT, INPUT, SYSTEM, dst. Saat musik main dan halaman
 * ditutup, tombol 🎵 di bagian atas halaman INPUT dan OUT membuka halaman ini lagi.
 * Audio mengikuti keluaran HP (mis. Bluetooth A2DP ke mixer). BLE ke ESP32 tidak disentuh.
 */
(function () {
  'use strict';
  if (window.DLMSMusic) return;

  var STORE_KEY = 'dlms_music_last';
  var player = null;
  var apiState = 'idle';
  var apiWaiters = [];
  var isPlaying = false;
  var panelOpen = false;
  var el = {};
  var headBtns = [];

  // <parse>
  function parseYT(text) {
    text = (text || '').trim();
    if (!text) return null;
    if (/^[\w-]{11}$/.test(text)) return { video: text, list: null };
    var u;
    try {
      u = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
    } catch (e) {
      return null;
    }
    var host = u.hostname.replace(/^(www|m|music)\./, '');
    var list = u.searchParams.get('list');
    var v = null;
    if (host === 'youtu.be') {
      v = u.pathname.split('/')[1] || null;
    } else if (host === 'youtube.com') {
      v = u.searchParams.get('v');
      if (!v) {
        var m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/);
        if (m) v = m[1];
      }
    } else {
      return null;
    }
    if (v && !/^[\w-]{11}$/.test(v)) v = null;
    if (!v && !list) return null;
    return { video: v, list: list };
  }
  // </parse>

  function store(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function restore(key) {
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
  }

  function setStatus(msg) {
    if (el.status) el.status.textContent = msg || '';
  }

  function injectUI() {
    var css = document.createElement('style');
    css.textContent =
      '.mp-head-btn{flex-shrink:0;margin-left:4px;background:var(--panel-bg,#0d1627);color:var(--neon-blue,#00e5ff);border:1px solid var(--neon-blue,#00e5ff);' +
      'padding:3px 8px;border-radius:4px;font-size:12px;line-height:1.2;cursor:pointer}' +
      '#page-setting .mp-head-btn{border-radius:14px}' +
      '.mp-head-btn.playing{color:var(--neon-green,#00ff88);border-color:var(--neon-green,#00ff88);box-shadow:0 0 6px var(--neon-green,#00ff88)}' +
      '#dlms-music-panel{position:fixed;inset:0;z-index:9999;box-sizing:border-box;display:flex;flex-direction:column;overflow-y:auto;' +
      'padding:calc(4px + env(safe-area-inset-top,0px)) 8px calc(8px + env(safe-area-inset-bottom,0px));' +
      'background:var(--bg-dark,#050a14);color:#fff;transform:translateX(100%);transition:transform .2s ease-in-out;pointer-events:none}' +
      '#dlms-music-panel.open{transform:translateX(0);pointer-events:auto}' +
      '#dlms-music-panel .mp-row{display:flex;gap:6px;margin-bottom:8px;flex-shrink:0}' +
      '#dlms-music-panel input{flex:1;min-width:0;background:var(--panel-bg,#0d1627);color:#fff;border:1px solid #1a2a40;border-radius:4px;padding:9px;font-size:14px}' +
      '#dlms-music-panel .mp-btn{flex:1;background:transparent;color:var(--neon-green,#00ff88);border:1px solid var(--neon-green,#00ff88);border-radius:4px;padding:9px 4px;font-size:12px;font-weight:bold;cursor:pointer}' +
      '#dlms-music-panel .mp-video{position:relative;width:min(100%,calc(62vh * 16 / 9));aspect-ratio:16/9;margin:0 auto 8px;background:#000;flex-shrink:0}' +
      '#dlms-music-panel .mp-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
      '#dlms-music-panel .mp-status{min-height:16px;font-size:12px;color:var(--text-dim,#8ab4f8)}' +
      '#dlms-music-panel .mp-note{margin-top:10px;font-size:11px;color:var(--text-dim,#8ab4f8);line-height:1.4}';
    document.head.appendChild(css);

    var panel = document.createElement('div');
    panel.id = 'dlms-music-panel';
    panel.innerHTML =
      '<div class="sub-page-header"><button type="button" class="back-btn" id="mp-close">⬅ KEMBALI</button>' +
      '<div class="sub-page-title">▶ YOUTUBE</div><span style="width:70px"></span></div>' +
      '<div class="mp-row"><input id="mp-url" type="text" inputmode="url" autocomplete="off" placeholder="Tempel link atau ID YouTube"></div>' +
      '<div class="mp-row"><button type="button" class="mp-btn" id="mp-play">▶ PUTAR</button>' +
      '<button type="button" class="mp-btn" id="mp-toggle">⏯ JEDA</button>' +
      '<button type="button" class="mp-btn" id="mp-stop">⏹ STOP</button>' +
      '<button type="button" class="mp-btn" id="mp-ext">↗ YOUTUBE</button></div>' +
      '<div class="mp-video"><div id="mp-slot"></div></div>' +
      '<div class="mp-status" id="mp-status"></div>' +
      '<div class="mp-note">Musik tetap berputar saat kamu kembali dan pindah ke halaman lain. Tombol 🎵 ada di bagian atas halaman INPUT dan OUT. Jangan nyalakan RTA (mikrofon) sambil memutar musik.</div>';

    document.body.appendChild(panel);

    el.panel = panel;
    el.url = panel.querySelector('#mp-url');
    el.status = panel.querySelector('#mp-status');
    el.url.value = restore(STORE_KEY);

    panel.querySelector('#mp-close').addEventListener('click', function () { setPanel(false); });
    panel.querySelector('#mp-play').addEventListener('click', playFromInput);
    panel.querySelector('#mp-toggle').addEventListener('click', toggle);
    panel.querySelector('#mp-stop').addEventListener('click', stop);
    panel.querySelector('#mp-ext').addEventListener('click', openExternal);
    el.url.addEventListener('keydown', function (e) { if (e.key === 'Enter') playFromInput(); });
  }

  function setPanel(open) {
    panelOpen = !!open;
    el.panel.classList.toggle('open', panelOpen);
    updateFab();
  }

  function updateFab() {
    headBtns.forEach(function (b) { b.classList.toggle('playing', isPlaying); });
  }

  // Tombol 🎵 di bagian atas halaman INPUT dan OUT (halaman depan sengaja kosong).
  function injectHeaderButtons() {
    ['page-input-setting', 'page-setting'].forEach(function (id) {
      var header = document.querySelector('#' + id + ' .setting-header');
      if (!header) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mp-head-btn';
      btn.textContent = '🎵';
      btn.setAttribute('aria-label', 'Buka halaman YouTube');
      btn.addEventListener('click', function () { setPanel(true); });
      var last = header.lastElementChild;
      if (last && last.tagName === 'DIV' && last.children.length === 0 && !last.textContent.trim()) {
        btn.style.minWidth = '50px';
        header.replaceChild(btn, last);   // ganti penyeimbang kosong di halaman INPUT
      } else {
        header.appendChild(btn);
      }
      headBtns.push(btn);
    });
  }

  function setPlaying(p) {
    isPlaying = !!p;
    updateFab();
  }

  function ensureApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    apiWaiters.push(cb);
    if (apiState === 'loading') return;
    apiState = 'loading';
    setStatus('Memuat pemutar YouTube...');
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prev === 'function') { try { prev(); } catch (e) {} }
      apiState = 'ready';
      var waiters = apiWaiters.splice(0);
      waiters.forEach(function (f) { f(); });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () {
      apiState = 'idle';
      apiWaiters = [];
      setStatus('Gagal memuat YouTube. Periksa koneksi internet HP.');
    };
    document.head.appendChild(s);
  }

  function loadItem(item) {
    try {
      if (item.video) {
        player.loadVideoById(item.video);
      } else {
        player.loadPlaylist({ list: item.list, listType: 'playlist' });
      }
    } catch (e) {
      setStatus('Gagal memutar: ' + (e && e.message ? e.message : e));
    }
  }

  function playItem(item) {
    ensureApi(function () {
      if (player) { loadItem(item); return; }
      var vars = { playsinline: 1, rel: 0, controls: 1, modestbranding: 1 };
      if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
      player = new window.YT.Player('mp-slot', {
        width: '100%',
        height: '100%',
        playerVars: vars,
        events: {
          onReady: function () { loadItem(item); },
          onStateChange: onState,
          onError: onError
        }
      });
    });
  }

  function onState(e) {
    var S = window.YT.PlayerState;
    setPlaying(e.data === S.PLAYING || e.data === S.BUFFERING);
    if (e.data === S.PLAYING) {
      var title = '';
      try { title = player.getVideoData().title || ''; } catch (err) {}
      setStatus(title ? '▶ ' + title : '▶ Memutar');
    } else if (e.data === S.PAUSED) {
      setStatus('⏸ Dijeda');
    } else if (e.data === S.ENDED) {
      setStatus('Selesai');
    }
  }

  function onError(e) {
    setPlaying(false);
    var code = e && e.data;
    if (code === 101 || code === 150 || code === 153) {
      setStatus('Video ini tidak boleh diputar di aplikasi lain (kode ' + code + '). Coba video lain atau tekan ↗ YOUTUBE.');
    } else if (code === 100) {
      setStatus('Video tidak ditemukan atau dibuat privat.');
    } else if (code === 2) {
      setStatus('Link atau ID video tidak valid.');
    } else {
      setStatus('Gagal memutar (kode ' + code + ').');
    }
  }

  function playFromInput() {
    var raw = el.url.value;
    var item = parseYT(raw);
    if (!item) { setStatus('Link YouTube tidak dikenali. Tempel link video atau playlist.'); return; }
    store(STORE_KEY, raw.trim());
    setStatus('Memuat...');
    playItem(item);
  }

  function toggle() {
    if (!player || !player.getPlayerState) { playFromInput(); return; }
    try {
      if (isPlaying) player.pauseVideo(); else player.playVideo();
    } catch (e) {}
  }

  function stop() {
    if (!player) return;
    try { player.stopVideo(); } catch (e) {}
    setPlaying(false);
    setStatus('Berhenti');
  }

  function openExternal() {
    var item = parseYT(el.url.value);
    var url = !item ? 'https://www.youtube.com/' :
      item.video ? 'https://www.youtube.com/watch?v=' + item.video :
      'https://www.youtube.com/playlist?list=' + item.list;
    var L = window.DLMSAppLauncher;
    if (L && typeof L.openUrl === 'function') {
      L.openUrl({ url: url }).catch(function () { window.open(url, '_blank'); });
    } else {
      window.open(url, '_blank');
    }
  }

  function init() {
    injectUI();
    injectHeaderButtons();
    window.DLMSMusic = {
      open: function () { setPanel(true); },
      close: function () { setPanel(false); },
      play: function (text) { el.url.value = text; playFromInput(); },
      _parse: parseYT
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
