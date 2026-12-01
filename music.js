/* DLMS Mini - Pemutar YouTube mengambang.
 * Pemutar hidup di luar semua halaman (.page), jadi musik terus berputar
 * saat pindah ke halaman OUT, INPUT, SYSTEM, dst. Tombol 🎵 membuka/menutup panel.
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
      '#dlms-music-fab{position:fixed;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:42px;height:42px;' +
      'border-radius:50%;border:1px solid var(--neon-blue,#00e5ff);background:rgba(13,22,39,.92);color:var(--neon-blue,#00e5ff);' +
      'font-size:20px;line-height:40px;text-align:center;padding:0;z-index:9998;cursor:pointer;opacity:.85}' +
      '#dlms-music-fab.playing{border-color:var(--neon-green,#00ff88);color:var(--neon-green,#00ff88);box-shadow:0 0 10px var(--neon-green,#00ff88)}' +
      '#dlms-music-panel{position:fixed;left:0;right:0;bottom:0;z-index:9999;box-sizing:border-box;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));' +
      'background:var(--panel-bg,#0d1627);border-top:1px solid var(--neon-blue,#00e5ff);color:#fff;font-family:inherit;' +
      'transform:translateY(110%);transition:transform .2s ease-in-out;pointer-events:none}' +
      '#dlms-music-panel.open{transform:translateY(0);pointer-events:auto}' +
      '#dlms-music-panel .mp-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;font-weight:bold;color:var(--neon-blue,#00e5ff)}' +
      '#dlms-music-panel .mp-row{display:flex;gap:6px;margin-bottom:6px}' +
      '#dlms-music-panel input{flex:1;min-width:0;background:#050a14;color:#fff;border:1px solid #1a2a40;border-radius:4px;padding:7px;font-size:13px}' +
      '#dlms-music-panel button{background:transparent;color:var(--neon-green,#00ff88);border:1px solid var(--neon-green,#00ff88);border-radius:4px;padding:7px 10px;font-size:12px;font-weight:bold;cursor:pointer}' +
      '#dlms-music-panel button.mp-x{color:var(--neon-red,#ff0033);border-color:var(--neon-red,#ff0033)}' +
      '#dlms-music-panel .mp-video{position:relative;width:min(100%,56vh);aspect-ratio:16/9;margin:0 auto 6px;background:#000}' +
      '#dlms-music-panel .mp-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
      '#dlms-music-panel .mp-status{min-height:16px;font-size:11px;color:var(--text-dim,#8ab4f8)}';
    document.head.appendChild(css);

    var fab = document.createElement('button');
    fab.id = 'dlms-music-fab';
    fab.type = 'button';
    fab.textContent = '🎵';
    fab.setAttribute('aria-label', 'Pemutar musik');
    fab.addEventListener('click', function () { setPanel(!panelOpen); });

    var panel = document.createElement('div');
    panel.id = 'dlms-music-panel';
    panel.innerHTML =
      '<div class="mp-head"><span>🎵 PEMUTAR YOUTUBE</span><button type="button" class="mp-x" id="mp-close">✕ TUTUP</button></div>' +
      '<div class="mp-row"><input id="mp-url" type="text" inputmode="url" autocomplete="off" placeholder="Tempel link atau ID YouTube"></div>' +
      '<div class="mp-row"><button type="button" id="mp-play">▶ PUTAR</button>' +
      '<button type="button" id="mp-toggle">⏯ JEDA</button>' +
      '<button type="button" id="mp-stop">⏹ STOP</button>' +
      '<button type="button" id="mp-ext">↗ YOUTUBE</button></div>' +
      '<div class="mp-video"><div id="mp-slot"></div></div>' +
      '<div class="mp-status" id="mp-status"></div>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    el.fab = fab;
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
  }

  function setPlaying(p) {
    isPlaying = !!p;
    el.fab.classList.toggle('playing', isPlaying);
    el.fab.textContent = isPlaying ? '⏸' : '🎵';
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
