/* DLMS Mini - Halaman YouTube dengan ANTREAN (dibuka dari tombol YOUTUBE di dashboard).
 * Halaman ini hidup di luar semua halaman (.page), jadi musik terus berputar
 * saat pindah ke halaman OUT, INPUT, SYSTEM, dst. Saat musik main dan halaman
 * ditutup, tombol 🎵 di bagian atas halaman INPUT dan OUT membuka halaman ini lagi.
 * Audio mengikuti keluaran HP (mis. Bluetooth A2DP ke mixer). BLE ke ESP32 tidak disentuh.
 *
 * Antrean: tempel satu atau banyak link (pisahkan dengan spasi / baris baru), tekan + TAMBAH.
 * Lagu berikutnya otomatis diputar. Daftar tersimpan di perangkat.
 */
(function () {
  'use strict';
  if (window.DLMSMusic) return;

  var STORE_KEY = 'dlms_music_last';
  var QUEUE_KEY = 'dlms_music_queue';
  var MAX_QUEUE = 100;
  var player = null;
  var apiState = 'idle';
  var apiWaiters = [];
  var isPlaying = false;
  var panelOpen = false;
  var el = {};
  var headBtns = [];

  var queue = [];      // [{ video, list, title }]
  var idx = -1;        // indeks lagu yang sedang dipilih/diputar
  var repeatAll = false;
  var skipTimer = null;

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

  // Pecah teks tempelan jadi beberapa link (dipisah spasi, koma, atau baris baru).
  function parseMany(text) {
    var parts = String(text || '').split(/[\s,]+/);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      var it = parseYT(parts[i]);
      if (it) out.push({ video: it.video, list: it.list, title: '' });
    }
    return out;
  }

  function store(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function restore(key) {
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
  }

  function saveQueue() {
    store(QUEUE_KEY, JSON.stringify({ q: queue, i: idx, r: repeatAll ? 1 : 0 }));
  }
  function loadQueue() {
    try {
      var d = JSON.parse(restore(QUEUE_KEY) || 'null');
      if (d && Array.isArray(d.q)) {
        queue = d.q.filter(function (x) { return x && (x.video || x.list); })
          .slice(0, MAX_QUEUE)
          .map(function (x) { return { video: x.video || null, list: x.list || null, title: typeof x.title === 'string' ? x.title : '' }; });
        idx = (typeof d.i === 'number' && d.i >= 0 && d.i < queue.length) ? d.i : (queue.length ? 0 : -1);
        repeatAll = !!d.r;
      }
    } catch (e) {}
  }

  function setStatus(msg) {
    if (el.status) el.status.textContent = msg || '';
  }

  function labelOf(item, n) {
    if (item.title) return item.title;
    if (item.video) return 'Video ' + item.video;
    return 'Playlist ' + (item.list || '').slice(0, 12);
  }

  function renderQueue() {
    if (!el.list) return;
    el.list.textContent = '';
    if (!queue.length) {
      var empty = document.createElement('div');
      empty.className = 'mp-empty';
      empty.textContent = 'Antrean kosong. Tempel link lalu tekan + TAMBAH.';
      el.list.appendChild(empty);
    }
    queue.forEach(function (item, i) {
      var row = document.createElement('div');
      row.className = 'mp-item' + (i === idx ? ' cur' : '');
      var num = document.createElement('span');
      num.className = 'mp-num';
      num.textContent = (i === idx && isPlaying) ? '▶' : String(i + 1);
      var title = document.createElement('span');
      title.className = 'mp-title';
      title.textContent = labelOf(item) + (item.list && !item.video ? ' (playlist)' : '');
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'mp-del';
      del.textContent = '✕';
      del.setAttribute('aria-label', 'Hapus dari antrean');
      row.appendChild(num); row.appendChild(title); row.appendChild(del);
      title.addEventListener('click', function () { playIndex(i); });
      num.addEventListener('click', function () { playIndex(i); });
      del.addEventListener('click', function () { removeAt(i); });
      el.list.appendChild(row);
    });
    if (el.count) el.count.textContent = queue.length ? (queue.length + ' lagu') : '';
    if (el.repeat) el.repeat.classList.toggle('on', repeatAll);
  }

  function injectUI() {
    var css = document.createElement('style');
    css.textContent =
      '.mp-head-btn{flex-shrink:0;margin-left:4px;background:var(--panel-bg,var(--t-0d1627));color:var(--neon-blue,var(--t-00e5ff));border:1px solid var(--neon-blue,var(--t-00e5ff));' +
      'padding:3px 8px;border-radius:4px;font-size:12px;line-height:1.2;cursor:pointer}' +
      '#page-setting .mp-head-btn{border-radius:14px}' +
      '.mp-head-btn.playing{color:var(--neon-green,#00ff88);border-color:var(--neon-green,#00ff88);box-shadow:0 0 6px var(--neon-green,#00ff88)}' +
      '#dlms-music-panel{position:fixed;inset:0;z-index:9999;box-sizing:border-box;display:flex;flex-direction:column;overflow-y:auto;' +
      'padding:calc(4px + env(safe-area-inset-top,0px)) 8px calc(8px + env(safe-area-inset-bottom,0px));' +
      'background:var(--bg-dark,var(--t-050a14));color:#fff;transform:translateX(100%);transition:transform .2s ease-in-out;pointer-events:none}' +
      '#dlms-music-panel.open{transform:translateX(0);pointer-events:auto}' +
      '#dlms-music-panel .mp-row{display:flex;gap:6px;margin-bottom:8px;flex-shrink:0}' +
      '#dlms-music-panel textarea{flex:1;min-width:0;resize:none;font-family:inherit;background:var(--panel-bg,var(--t-0d1627));color:#fff;border:1px solid var(--t-1a2a40);border-radius:4px;padding:9px;font-size:14px}' +
      '#dlms-music-panel .mp-btn{flex:1;background:transparent;color:var(--neon-green,#00ff88);border:1px solid var(--neon-green,#00ff88);border-radius:4px;padding:9px 4px;font-size:12px;font-weight:bold;cursor:pointer}' +
      '#dlms-music-panel .mp-btn.add{color:var(--neon-blue,var(--t-00e5ff));border-color:var(--neon-blue,var(--t-00e5ff))}' +
      '#dlms-music-panel .mp-btn.on{background:rgba(0,255,136,.18);box-shadow:0 0 6px var(--neon-green,#00ff88)}' +
      '#dlms-music-panel .mp-video{position:relative;width:min(100%,calc(46vh * 16 / 9));aspect-ratio:16/9;margin:0 auto 8px;background:#000;flex-shrink:0}' +
      '#dlms-music-panel .mp-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
      '#dlms-music-panel .mp-status{min-height:16px;font-size:12px;color:var(--text-dim,var(--t-8ab4f8));margin-bottom:6px;flex-shrink:0}' +
      '#dlms-music-panel .mp-qhead{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:bold;color:var(--neon-blue,var(--t-00e5ff));margin:2px 0 4px;flex-shrink:0}' +
      '#dlms-music-panel .mp-qhead button{background:transparent;color:var(--text-dim,var(--t-8ab4f8));border:1px solid var(--t-1a2a40);border-radius:4px;padding:3px 8px;font-size:11px;margin-left:4px}' +
      '#dlms-music-panel .mp-qhead button.on{color:var(--neon-green,#00ff88);border-color:var(--neon-green,#00ff88)}' +
      '#dlms-music-panel .mp-list{flex:1 1 auto;min-height:90px;overflow-y:auto;border:1px solid var(--t-1a2a40);border-radius:6px;background:rgba(255,255,255,.03)}' +
      '#dlms-music-panel .mp-item{display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px}' +
      '#dlms-music-panel .mp-item.cur{background:rgba(var(--r-0-229-255),.12)}' +
      '#dlms-music-panel .mp-num{width:22px;text-align:center;color:var(--text-dim,var(--t-8ab4f8));flex-shrink:0}' +
      '#dlms-music-panel .mp-item.cur .mp-num{color:var(--neon-green,#00ff88)}' +
      '#dlms-music-panel .mp-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}' +
      '#dlms-music-panel .mp-del{background:transparent;border:0;color:#ff6b81;font-size:15px;padding:2px 6px;cursor:pointer}' +
      '#dlms-music-panel .mp-empty{padding:14px;font-size:12px;color:var(--text-dim,var(--t-8ab4f8));text-align:center}' +
      '#dlms-music-panel .mp-note{margin-top:8px;font-size:11px;color:var(--text-dim,var(--t-8ab4f8));line-height:1.4;flex-shrink:0}';
    document.head.appendChild(css);

    var panel = document.createElement('div');
    panel.id = 'dlms-music-panel';
    panel.innerHTML =
      '<div class="sub-page-header"><button type="button" class="back-btn" id="mp-close">⬅ KEMBALI</button>' +
      '<div class="sub-page-title">▶ YOUTUBE</div><span style="width:70px"></span></div>' +
      '<div class="mp-row"><textarea id="mp-url" rows="2" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tempel link atau ID YouTube (boleh banyak, satu per baris)"></textarea></div>' +
      '<div class="mp-row"><button type="button" class="mp-btn add" id="mp-add">＋ TAMBAH</button>' +
      '<button type="button" class="mp-btn" id="mp-play">▶ PUTAR</button>' +
      '<button type="button" class="mp-btn" id="mp-ext">↗ YOUTUBE</button></div>' +
      '<div class="mp-video"><div id="mp-slot"></div></div>' +
      '<div class="mp-row"><button type="button" class="mp-btn" id="mp-prev">⏮</button>' +
      '<button type="button" class="mp-btn" id="mp-toggle">⏯ JEDA</button>' +
      '<button type="button" class="mp-btn" id="mp-stop">⏹ STOP</button>' +
      '<button type="button" class="mp-btn" id="mp-next">⏭</button></div>' +
      '<div class="mp-status" id="mp-status"></div>' +
      '<div class="mp-qhead"><span>ANTREAN <span id="mp-count"></span></span>' +
      '<span><button type="button" id="mp-repeat">🔁 ULANG</button><button type="button" id="mp-clear">HAPUS SEMUA</button></span></div>' +
      '<div class="mp-list" id="mp-list"></div>' +
      '<div class="mp-note">Musik tetap berputar saat kamu kembali dan pindah ke halaman lain. Tombol 🎵 ada di bagian atas halaman INPUT dan OUT. Lagu berikutnya diputar otomatis. Jangan nyalakan RTA (mikrofon) sambil memutar musik.</div>';

    document.body.appendChild(panel);

    el.panel = panel;
    el.url = panel.querySelector('#mp-url');
    el.status = panel.querySelector('#mp-status');
    el.list = panel.querySelector('#mp-list');
    el.count = panel.querySelector('#mp-count');
    el.repeat = panel.querySelector('#mp-repeat');
    el.url.value = restore(STORE_KEY);

    panel.querySelector('#mp-close').addEventListener('click', function () { setPanel(false); });
    panel.querySelector('#mp-add').addEventListener('click', function () { addFromInput(false); });
    panel.querySelector('#mp-play').addEventListener('click', playFromInput);
    panel.querySelector('#mp-toggle').addEventListener('click', toggle);
    panel.querySelector('#mp-stop').addEventListener('click', stop);
    panel.querySelector('#mp-prev').addEventListener('click', prev);
    panel.querySelector('#mp-next').addEventListener('click', next);
    panel.querySelector('#mp-ext').addEventListener('click', openExternal);
    panel.querySelector('#mp-clear').addEventListener('click', clearAll);
    el.repeat.addEventListener('click', function () { repeatAll = !repeatAll; saveQueue(); renderQueue(); });
    renderQueue();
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
    renderQueue();
  }

  function ensureApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    apiWaiters.push(cb);
    if (apiState === 'loading') return;
    apiState = 'loading';
    setStatus('Memuat pemutar YouTube...');
    var prevCb = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevCb === 'function') { try { prevCb(); } catch (e) {} }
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

  // ---- Antrean ----
  function playIndex(i) {
    clearTimeout(skipTimer);
    if (i < 0 || i >= queue.length) return;
    idx = i;
    saveQueue();
    renderQueue();
    setStatus('Memuat...');
    playItem(queue[i]);
  }

  function addFromInput(thenPlay) {
    var raw = el.url.value;
    var items = parseMany(raw);
    if (!items.length) { setStatus('Link YouTube tidak dikenali. Tempel link video atau playlist.'); return -1; }
    var room = MAX_QUEUE - queue.length;
    if (room <= 0) { setStatus('Antrean penuh (maks ' + MAX_QUEUE + ' lagu).'); return -1; }
    if (items.length > room) items = items.slice(0, room);
    var first = queue.length;
    queue = queue.concat(items);
    if (idx < 0) idx = 0;
    store(STORE_KEY, raw.trim());
    el.url.value = '';
    saveQueue();
    renderQueue();
    setStatus('Ditambahkan ' + items.length + ' ke antrean.');
    if (thenPlay) playIndex(first);
    return first;
  }

  function playFromInput() {
    if (el.url.value.trim()) {
      addFromInput(true);          // tempel link lalu PUTAR: masuk antrean dan langsung main
    } else if (queue.length) {
      playIndex(idx >= 0 ? idx : 0);
    } else {
      setStatus('Tempel link YouTube dulu.');
    }
  }

  function next() {
    if (!queue.length) return;
    var n = idx + 1;
    if (n >= queue.length) {
      if (repeatAll) n = 0; else { setStatus('Ini lagu terakhir di antrean.'); return; }
    }
    playIndex(n);
  }

  function prev() {
    if (!queue.length) return;
    var p = idx - 1;
    if (p < 0) p = repeatAll ? queue.length - 1 : 0;
    playIndex(p);
  }

  function removeAt(i) {
    if (i < 0 || i >= queue.length) return;
    var wasCurrent = (i === idx);
    queue.splice(i, 1);
    if (i < idx) idx--;
    if (idx >= queue.length) idx = queue.length - 1;
    if (wasCurrent && player) {
      try { player.stopVideo(); } catch (e) {}
      setPlaying(false);
    }
    saveQueue();
    renderQueue();
  }

  function clearAll() {
    if (!queue.length) return;
    queue = [];
    idx = -1;
    clearTimeout(skipTimer);
    if (player) { try { player.stopVideo(); } catch (e) {} }
    setPlaying(false);
    saveQueue();
    renderQueue();
    setStatus('Antrean dikosongkan.');
  }

  function onState(e) {
    var S = window.YT.PlayerState;
    setPlaying(e.data === S.PLAYING || e.data === S.BUFFERING);
    if (e.data === S.PLAYING) {
      var title = '';
      try { title = player.getVideoData().title || ''; } catch (err) {}
      if (title && idx >= 0 && queue[idx] && queue[idx].video && queue[idx].title !== title) {
        queue[idx].title = title;      // simpan judul supaya daftar mudah dibaca
        saveQueue();
        renderQueue();
      }
      setStatus(title ? '▶ ' + title : '▶ Memutar');
    } else if (e.data === S.PAUSED) {
      setStatus('⏸ Dijeda');
    } else if (e.data === S.ENDED) {
      var hasNext = idx + 1 < queue.length;
      if (hasNext || (repeatAll && queue.length)) { next(); }
      else setStatus('Antrean selesai');
    }
  }

  function onError(e) {
    setPlaying(false);
    var code = e && e.data;
    var msg;
    if (code === 101 || code === 150 || code === 153) {
      msg = 'Video ini tidak boleh diputar di aplikasi lain (kode ' + code + ').';
    } else if (code === 100) {
      msg = 'Video tidak ditemukan atau dibuat privat.';
    } else if (code === 2) {
      msg = 'Link atau ID video tidak valid.';
    } else {
      msg = 'Gagal memutar (kode ' + code + ').';
    }
    // Ada lagu berikutnya: lewati otomatis setelah 2 detik.
    if (idx + 1 < queue.length) {
      setStatus(msg + ' Lanjut ke lagu berikutnya...');
      clearTimeout(skipTimer);
      skipTimer = setTimeout(next, 2000);
    } else {
      setStatus(msg + ' Coba video lain atau tekan ↗ YOUTUBE.');
    }
  }

  function toggle() {
    if (!player || !player.getPlayerState) {
      if (queue.length) playIndex(idx >= 0 ? idx : 0); else playFromInput();
      return;
    }
    try {
      if (isPlaying) player.pauseVideo(); else player.playVideo();
    } catch (e) {}
  }

  function stop() {
    clearTimeout(skipTimer);
    if (!player) return;
    try { player.stopVideo(); } catch (e) {}
    setPlaying(false);
    setStatus('Berhenti');
  }

  function openExternal() {
    var item = parseYT(el.url.value.split(/[\s,]+/)[0]) || (idx >= 0 ? queue[idx] : null);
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
    loadQueue();
    injectUI();
    injectHeaderButtons();
    window.DLMSMusic = {
      open: function () { setPanel(true); },
      close: function () { setPanel(false); },
      play: function (text) { el.url.value = text; playFromInput(); },
      add: function (text) { el.url.value = text; return addFromInput(false); },
      next: next,
      prev: prev,
      _parse: parseYT,
      _parseMany: parseMany,
      _queue: function () { return queue.slice(); }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
