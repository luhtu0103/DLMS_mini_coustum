window.TH_HEX=["001018", "00131a", "00c9ff", "00d9ef", "00dff5", "00e2f4", "00e5f7", "00e5ff", "00e6f7", "00e7f5", "00e7f8", "00f1ff", "02040a", "02050a", "02050b", "03060a", "03060d", "030811", "03131b", "040912", "050a14", "050a16", "050b16", "06070d", "060b16", "060c18", "06101d", "06101f", "063044", "07101d", "07101f", "07111e", "07111f", "07122a", "07142b", "071525", "080d18", "080f1b", "08111e", "08111f", "08142b", "090d1a", "091321", "0a0b12", "0a1018", "0a1222", "0a1420", "0a1424", "0a1530", "0a1630", "0a1829", "0a1a27", "0a1a33", "0a1a36", "0a1b36", "0a1d3d", "0a6bff", "0aa8c0", "0c1222", "0c1426", "0c1728", "0c1928", "0d1220", "0d1627", "0d1a27", "0d1b2d", "0d2a58", "0f1d38", "0f2142", "0f2447", "10162a", "101a2a", "101f32", "102035", "120f1c", "121e36", "12274a", "12305c", "141a30", "141b30", "14325f", "152238", "161c30", "16233a", "171f33", "19c3ff", "1a2742", "1a2a40", "1b2a47", "1b2b47", "1b3047", "1d3044", "1e90ff", "1f3a6b", "203047", "20364d", "214677", "22365a", "232c44", "243850", "263b52", "283749", "2a2f4a", "2a3a5a", "2b5a9c", "3a4d72", "3d5075", "4a5a7a", "4a5f88", "536171", "60738b", "7c9ec9", "7e8aa8", "7f93b5", "7fa6e0", "7fc4ff", "7fe9ff", "88a8d0", "8aa4c8", "8aa5ca", "8ab4f8", "8ea5bf", "8fc8f4", "8fdcff", "9aabc2", "9bbbe2", "9fb0c8", "9fb3d1", "a5bedc", "a8b3cc", "a8c8e9", "a9c6e8", "a9c9ed", "c9d6ea", "cfd9e8", "cfe3ff", "cfeaff", "d5deed", "dcecff", "e3ebf6", "e7f1ff", "e8f0ff"];window.TH_RGB=[[0, 90, 200], [0, 110, 255], [0, 120, 255], [0, 140, 255], [0, 150, 255], [0, 217, 239], [0, 223, 245], [0, 226, 244], [0, 229, 255], [4, 8, 18], [4, 22, 40], [6, 11, 22], [6, 12, 24], [6, 12, 26], [8, 14, 28], [8, 14, 30], [9, 15, 30], [10, 18, 34], [10, 20, 35], [13, 22, 39], [20, 60, 120], [28, 44, 76], [30, 52, 96], [34, 52, 88], [34, 54, 90], [40, 44, 70], [40, 62, 104], [120, 190, 255], [140, 190, 255]];
/* ===== TEMA (warna bisa diganti; disimpan di HP) ===== */
window.TH = (function () {
  'use strict';
  var LS = 'dlms_theme_v1';
  var PRESETS = {
    neon:   { n: 'NEON BIRU', acc: '#00e5ff', bg: '#050a14', o: ['#00e5ff', '#ff9100', '#00ff88', '#ff0033'] },
    emas:   { n: 'EMAS',      acc: '#ffb020', bg: '#0b0804', o: ['#ffb020', '#ff6a3d', '#ffe082', '#ff3b5c'] },
    merah:  { n: 'MERAH',     acc: '#ff3b5c', bg: '#0d0507', o: ['#ff3b5c', '#ff9100', '#ffd24a', '#ff5fa2'] },
    hijau:  { n: 'HIJAU',     acc: '#2dff9a', bg: '#040b07', o: ['#2dff9a', '#ffd24a', '#00e5ff', '#ff5a6e'] },
    ungu:   { n: 'UNGU',      acc: '#b06bff', bg: '#08050f', o: ['#b06bff', '#ff6bd6', '#6bd6ff', '#ffb020'] }
  };
  var cur = null;
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; return [parseInt(h.substr(0,2),16), parseInt(h.substr(2,2),16), parseInt(h.substr(4,2),16)]; }
  function hex(r, g, b) { function p(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + p(r) + p(g) + p(b); }
  function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (!s) { var v = l * 255; return [v, v, v]; }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function f(t) { t = (t + 1) % 1; if (t < 1/6) return p + (q - p) * 6 * t; if (t < 1/2) return q; if (t < 2/3) return p + (q - p) * (2/3 - t) * 6; return p; }
    return [f(h + 1/3) * 255, f(h) * 255, f(h - 1/3) * 255];
  }
  var P = { ah: 187, as: 1, al: 0.5, bh: 216, bs: 0.6, bl: 0.047 };   // nilai dasar tema NEON (acuan pemetaan)
  var A = { ah: 187, as: 1, al: 0.5, bh: 216, bs: 0.6, bl: 0.047 };   // tema aktif
  function mapRGB(r, g, b) {
    var c = toHsl(r, g, b), h = c[0], s = c[1], l = c[2], o;
    if (l <= 0.22) {                                   // permukaan gelap (latar, panel, garis)
      var ls = Math.max(0.4, Math.min(3, A.bl / P.bl));
      o = fromHsl(A.bh + (h - P.bh) * 0.5, Math.min(1, s * (A.bs / P.bs)), Math.min(0.3, l * ls));
    } else {                                           // warna terang (aksen, teks)
      o = fromHsl(A.ah + (h - P.ah) * 0.35, Math.min(1, s * A.as), Math.max(0.05, Math.min(0.95, l + (A.al - P.al) * 0.4)));
    }
    return o;
  }
  function parse(str) {
    var m, s = String(str).trim();
    if ((m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s))) { var h = m[1]; var a = ''; if (h.length === 8) { a = h.substr(6); h = h.substr(0, 6); } var c = hex2rgb(h); return { r: c[0], g: c[1], b: c[2], hexA: a }; }
    if ((m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(s))) return { r: +m[1], g: +m[2], b: +m[3], alpha: m[4] };
    return null;
  }
  function m(str) {                                    // dipakai kanvas & gaya JS
    var c = parse(str); if (!c) return str;
    var o = mapRGB(c.r, c.g, c.b);
    if (c.alpha !== undefined) return 'rgba(' + Math.round(o[0]) + ',' + Math.round(o[1]) + ',' + Math.round(o[2]) + ',' + c.alpha + ')';
    return hex(o[0], o[1], o[2]) + (c.hexA || '');
  }
  function rp(r, g, b) { var o = mapRGB(r, g, b); return 'rgba(' + Math.round(o[0]) + ',' + Math.round(o[1]) + ',' + Math.round(o[2]) + ','; }
  function oc(i) { var c = TH.o[i - 1], k = hex2rgb(c); return { stroke: c, fill: 'rgba(' + k.join(',') + ',.15)', glow: 'rgba(' + k.join(',') + ',.6)' }; }
  function analyse(cfg) {
    var a = toHsl.apply(null, hex2rgb(cfg.acc)), b = toHsl.apply(null, hex2rgb(cfg.bg));
    A.ah = a[0]; A.as = Math.max(0.15, Math.min(1, a[1])); A.al = Math.max(0.3, Math.min(0.8, a[2]));
    A.bh = b[0]; A.bs = Math.max(0.15, b[1] * 1.0); A.bl = Math.max(0.01, Math.min(0.09, b[2]));
  }
  function apply(cfg, save) {
    cfg = cfg || cur || PRESETS.neon; cur = cfg; analyse(cfg);
    var st = document.documentElement.style, i;
    (window.TH_HEX || []).forEach(function (k) { var c = hex2rgb(k), o = mapRGB(c[0], c[1], c[2]); st.setProperty('--t-' + k, hex(o[0], o[1], o[2])); });
    (window.TH_RGB || []).forEach(function (k) { var o = mapRGB(k[0], k[1], k[2]); st.setProperty('--r-' + k[0] + '-' + k[1] + '-' + k[2], Math.round(o[0]) + ',' + Math.round(o[1]) + ',' + Math.round(o[2])); });
    TH.o = cfg.o.slice();
    for (i = 0; i < 4; i++) st.setProperty('--color-out' + (i + 1), cfg.o[i]);
    if (save) { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch (e) {} }
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    TH.hooks.forEach(function (fn) { try { fn(); } catch (e) {} });
    setTimeout(function () { try { if (typeof window.updateGraph === 'function') window.updateGraph(); } catch (e) {} }, 60);
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(LS)); if (s && s.acc && s.bg && s.o && s.o.length === 4) return s; } catch (e) {} return PRESETS.neon; }
  var TH = { hooks: [], m: m, rp: rp, oc: oc, o: PRESETS.neon.o.slice(), presets: PRESETS, apply: apply, load: load, get cur() { return cur; } };
  return TH;
})();

TH.apply(TH.load());
/* =====================================================================
   DLMS CUSTOM - script.js  (FINAL-13, tombol fisik)
   Urutan isi file:
   1. Kode dasar   : BLE, state, halaman OUT/INPUT, mixer, preset, notes
   2. Tambahan     : tiap blok "===== ... =====" di bawah menambah/menyesuaikan
                     fitur (tema, PEQ 7 band, noise gate, delay, grafik respons,
                     nama preset, scene, panduan). Blok memakai pola pembungkus
                     (wrapper) agar fungsi dasar tetap dipakai.
   Fungsi lama yang sudah pasti tidak terpakai sudah dihapus.
   ===================================================================== */
        let bleDevice, bleCharacteristic;
        let bleNativeConnected = false;
        let detectedFirmwareVersion = '';
        let detectedSampleRate = 0;

        function getNativeBLE() {
            if (!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())) return null;
            return window.DLMSNativeBLEBundle && window.DLMSNativeBLEBundle.nativeBLE ? window.DLMSNativeBLEBundle.nativeBLE : null;
        }

        function isBLEConnected() {
            const nativeBLE = getNativeBLE();
            if (nativeBLE) return bleNativeConnected && nativeBLE.isConnected();
            return !!(bleDevice && bleDevice.gatt && bleDevice.gatt.connected);
        }
        const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
        const CHARACTERISTIC_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

        let currentOut = 1;
        let currentInput = 'L';
        let saveMode = false;
        let dashActiveOut = 1;
        let graphMode = 'RTA'; 
        let isLinked = false; 
        let oscData = new Array(50).fill(50);
        // Oscilloscope data arrives from firmware as OSC_OUT1..OSC_OUT4.
        const oscOutData = {
            1: Array(50).fill(50), 2: Array(50).fill(50),
            3: Array(50).fill(50), 4: Array(50).fill(50)
        };
        const oscOutVisible = {1:true,2:true,3:true,4:true};
        const OSC_OUT_COLORS = {get 1(){return TH.o[0]},get 2(){return TH.o[1]},get 3(){return TH.o[2]},get 4(){return TH.o[3]}};
        let oscOutCanvas = null, oscOutCtx = null, oscOutFrozen = false, oscOutFrame = null;

        const bleCommandQueue = [];
        let bleQueueBusy = false;

        let globalState = {
            1: { hpfOn: true, hpfFreq: 80, hpfSlope: 24, lpfOn: false, lpfFreq: 20000, lpfSlope: 24, p1f: 100, p1g: 0, p2f: 1000, p2g: 0, p3f: 5000, p3g: 0, gain: 0, delay: 0, limitOn: true, limit: 0, routing: 0, isMute: false, phase180: false, compOn: false, compThresh: -20, compRatio: 4, compAtk: 10, compRel: 200 },
            2: { hpfOn: true, hpfFreq: 80, hpfSlope: 24, lpfOn: false, lpfFreq: 20000, lpfSlope: 24, p1f: 100, p1g: 0, p2f: 1000, p2g: 0, p3f: 5000, p3g: 0, gain: 0, delay: 0, limitOn: true, limit: 0, routing: 1, isMute: false, phase180: false, compOn: false, compThresh: -20, compRatio: 4, compAtk: 10, compRel: 200 },
            3: { hpfOn: false, hpfFreq: 80, hpfSlope: 24, lpfOn: true, lpfFreq: 100, lpfSlope: 24, p1f: 100, p1g: 0, p2f: 1000, p2g: 0, p3f: 5000, p3g: 0, gain: 0, delay: 0, limitOn: true, limit: 0, routing: 0, isMute: false, phase180: false, compOn: false, compThresh: -20, compRatio: 4, compAtk: 10, compRel: 200 },
            4: { hpfOn: false, hpfFreq: 80, hpfSlope: 24, lpfOn: true, lpfFreq: 85, lpfSlope: 24, p1f: 100, p1g: 0, p2f: 1000, p2g: 0, p3f: 5000, p3g: 0, gain: 0, delay: 0, limitOn: true, limit: 0, routing: 1, isMute: false, phase180: false, compOn: false, compThresh: -20, compRatio: 4, compAtk: 10, compRel: 200 }
        };

        let inputState = {
            L: { gain: 0, peqFreq: 1000, peqGain: 0, isMute: false },
            R: { gain: 0, peqFreq: 1000, peqGain: 0, isMute: false }
        };

        function editDeviceName() {
            let currentName = document.getElementById('dash-title').innerText;
            let newName = prompt("Masukkan Nama Perangkat DLMS Anda:", currentName);
            if (newName !== null && newName.trim() !== "") {
                document.getElementById('dash-title').innerText = newName.trim();
                localStorage.setItem('DLMS_DEVICE_NAME', newName.trim());
            }
        }

        function stepValue(sliderId, step) {
            let slider = document.getElementById(sliderId);
            let val = parseFloat(slider.value) + step;
            if(val < parseFloat(slider.min)) val = parseFloat(slider.min);
            if(val > parseFloat(slider.max)) val = parseFloat(slider.max);
            val = Math.round(val * 100) / 100;
            slider.value = val;
            slider.dispatchEvent(new Event('input')); 
        }

        let bleReconnectTimer = null;
        let bleReconnectAttempts = 0;
        let bleReconnectInProgress = false;
        const BLE_RECONNECT_MAX_ATTEMPTS = 5;

        function clearBLEReconnect() {
            if (bleReconnectTimer !== null) clearTimeout(bleReconnectTimer);
            bleReconnectTimer = null;
            bleReconnectInProgress = false;
        }

        async function attachWebBLE(device) {
            const server = await device.gatt.connect();
            const service = await server.getPrimaryService(SERVICE_UUID);
            const characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);
            await characteristic.startNotifications();
            characteristic.addEventListener('characteristicvaluechanged', handleBLEMessage);
            device.removeEventListener('gattserverdisconnected', onDisconnected);
            device.addEventListener('gattserverdisconnected', onDisconnected);
            bleDevice = device;
            bleCharacteristic = characteristic;
        }

        async function connectBLE(isAutomatic = false) {
            if (isBLEConnected()) {
                if (!isAutomatic) alert('Sudah terhubung ke ' + ((bleDevice && bleDevice.name) || 'perangkat BLE'));
                return;
            }
            if (!isAutomatic) {
                clearBLEReconnect();
                bleReconnectAttempts = 0;
            }
            try {
                const nativeBLE = getNativeBLE();
                if (nativeBLE) {
                    // Native BLE bridge owns scanning/connection; automatic retries are
                    // intentionally disabled for this path to avoid reopening a picker.
                    const onNativeData = value => handleBLEMessage({ target: { value } });
                    // Sambung otomatis memakai perangkat yang sama tanpa membuka pemilih perangkat.
                    bleDevice = (isAutomatic && nativeBLE.hasDevice())
                        ? await nativeBLE.reconnect(onNativeData, onDisconnected)
                        : await nativeBLE.connect(onNativeData, onDisconnected);
                    bleNativeConnected = true;
                    if (bleDevice && bleDevice.mtu) showToast('ℹ️ MTU BLE: ' + bleDevice.mtu + ' byte');
                } else {
                    let device = bleDevice;
                    if (!device) {
                        device = await navigator.bluetooth.requestDevice({ filters: [{ services: [SERVICE_UUID] }] });
                    }
                    await attachWebBLE(device);
                    bleReconnectAttempts = 0;
                }
                document.body.classList.add('ble-active');
                updateBLEStatus(true);
                updateSystemInfo();
                // Ambil pengaturan dari ESP32 (bukan sebaliknya) supaya tampilan = isi perangkat.
                sendBLEData('GET_STATE,1');
                sendBLEData('INFO,1');
                sendBLEData('PRESET_INFO,1');
                if (!isAutomatic) alert('✅ Terhubung ke ' + ((bleDevice && bleDevice.name) || 'ESP32-S3'));
                else showToast('✅ BLE tersambung kembali');
            } catch (error) {
                console.error('Error BLE:', error);
                if (isAutomatic) {
                    scheduleBLEReconnect();
                } else if (error.name !== 'NotFoundError') {
                    alert('❌ Gagal terhubung: ' + error.message);
                }
            }
        }

        function scheduleBLEReconnect() {
            const isNativeBLE = !!getNativeBLE();
            const maxAttempts = isNativeBLE ? Infinity : BLE_RECONNECT_MAX_ATTEMPTS;   // APK: coba terus sampai tersambung
            if (!bleDevice || bleReconnectTimer !== null || bleReconnectAttempts >= maxAttempts) {
                if (bleReconnectAttempts >= maxAttempts) {
                    const status = document.getElementById('bleStatusText');
                    if (status) status.innerText = 'BLE: GAGAL MENYAMBUNG — TEKAN CONNECT';
                    showToast('⚠️ Sambungan BLE gagal. Tekan CONNECT BLE untuk mencoba lagi.');
                }
                return;
            }
            const delayMs = isNativeBLE ? Math.min(4000, 1000 + 500 * bleReconnectAttempts)
                                        : Math.min(16000, 1000 * Math.pow(2, bleReconnectAttempts));
            bleReconnectAttempts++;
            const status = document.getElementById('bleStatusText');
            if (status) status.innerText = isNativeBLE ? 'BLE: MENYAMBUNG ULANG… (percobaan ' + bleReconnectAttempts + ')'
                                                      : 'BLE: MENYAMBUNG ULANG (' + bleReconnectAttempts + '/' + BLE_RECONNECT_MAX_ATTEMPTS + ')';
            const sysStatus = document.getElementById('sys-ble-status');
            if (sysStatus) { sysStatus.innerText = 'RECONNECTING'; sysStatus.className = 'sys-info-value'; }
            bleReconnectTimer = setTimeout(async () => {
                bleReconnectTimer = null;
                if (bleReconnectInProgress || isBLEConnected()) return;
                bleReconnectInProgress = true;
                try {
                    await connectBLE(true);
                } finally {
                    bleReconnectInProgress = false;
                }
            }, delayMs);
        }

        function onDisconnected() {
            showCpuLoad(NaN, NaN);
            currentToneMode = 'off';
            bleNativeConnected = false;
            bleCommandQueue.length = 0;
            document.body.classList.remove('ble-active', 'reactive-glow', 'reactive-bass');
            document.querySelectorAll('.led-block, .mini-led').forEach(led => { led.style.backgroundColor = ''; led.style.boxShadow = ''; });
            document.querySelectorAll('#dash-rta-bars rect').forEach(rect => { rect.setAttribute('height', 0); rect.setAttribute('y', 100); });
            updateBLEStatus(false, true);
            updateToneUIOff();
            updateSystemInfo();
            // Perangkat yang sama disambung ulang otomatis (Web Bluetooth maupun APK).
            scheduleBLEReconnect();
        }
        
                function updateBLEStatus(isConnected, preserveDevice = false) {
            const btn = document.getElementById('btnConnectBLE'); const dot = document.getElementById('bleStatusDot'); const text = document.getElementById('bleStatusText');
            if (isConnected) {
                btn.innerText = 'CONNECTED'; btn.classList.add('connected'); dot.classList.add('on');
                text.innerText = 'BLE: CONNECTED (' + ((bleDevice && bleDevice.name) || 'ESP32-S3') + ')';
                clearBLEReconnect(); bleReconnectAttempts = 0;
            } else {
                btn.innerText = 'CONNECT BLE'; btn.classList.remove('connected'); dot.classList.remove('on');
                if (!preserveDevice) { text.innerText = 'BLE: DISCONNECTED'; bleDevice = null; }
                bleCharacteristic = null; bleNativeConnected = false;
            }
        }

        async function sendBLEData(text) {
            if (window.__noSend) return;   // tampilan sedang disinkronkan dari ESP32: jangan kirim balik
            if (!isBLEConnected()) return;
            const command = String(text);
            const commandKey = command.split(',')[0];
            // Coalesce pending updates for the same control while dragging sliders.
            const queuedIndex = bleCommandQueue.findIndex(item => item.split(',')[0] === commandKey);
            if (queuedIndex >= 0) bleCommandQueue[queuedIndex] = command;
            else bleCommandQueue.push(command);
            if (bleQueueBusy) return;
            bleQueueBusy = true;
            try {
                while (bleCommandQueue.length && isBLEConnected()) {
                    const command = bleCommandQueue.shift();
                    const nativeBLE = getNativeBLE();
                    if (nativeBLE) await nativeBLE.write(command + '\n');
                    else await bleCharacteristic.writeValue(new TextEncoder().encode(command + '\n'));
                    await new Promise(resolve => setTimeout(resolve, 12));
                }
            } catch (error) {
                console.error('Gagal kirim BLE:', error);
                bleCommandQueue.length = 0;
            } finally {
                bleQueueBusy = false;
            }
        }

        function toggleComp(btn) {
            btn.classList.toggle('on');
            const isOn = btn.classList.contains('on');
            btn.innerText = isOn ? 'ON' : 'OFF';
            globalState[currentOut].compOn = isOn;
            sendBLEData('OUT' + currentOut + '_COMP_ON,' + (isOn ? 1 : 0));
            applyGlobalLink(currentOut);
        }

        function updateComp(param, val) {
            const st = globalState[currentOut];
            if (param === 'COMP_THRESH') st.compThresh = Number(val);
            if (param === 'COMP_RATIO') st.compRatio = Number(val);
            if (param === 'COMP_ATK') st.compAtk = Number(val);
            if (param === 'COMP_REL') st.compRel = Number(val);
            sendBLEData('OUT' + currentOut + '_' + param + ',' + val);
            if(param === 'COMP_THRESH') document.getElementById('compThreshVal').innerText = val;
            if(param === 'COMP_RATIO') document.getElementById('compRatioVal').innerText = Number(val).toFixed(1);
            if(param === 'COMP_ATK') document.getElementById('compAtkVal').innerText = val;
            if(param === 'COMP_REL') document.getElementById('compRelVal').innerText = val;
            applyGlobalLink(currentOut);
        }

        // Beban CPU tugas audio dari ESP32: rata-rata dan puncak (% dari waktu satu blok).
        function showCpuLoad(avg, peak) {
            const el = document.getElementById('cpu-load'); if (!el) return;
            const ok = Number.isFinite(avg) && Number.isFinite(peak);
            el.innerText = ok ? 'CPU: ' + avg + '% (puncak ' + peak + '%)' : 'CPU: --';
            el.style.color = ok && peak >= 80 ? '#ff4d6d' : '';
        }

        function handleBLEMessage(event) {
            const text = new TextDecoder().decode(event.target.value).trim();
            if (text.startsWith('PV:') || text.startsWith('STATUS:PV_')) { try { if (window.__pvFeed) window.__pvFeed(text); } catch (e) {} return; }
            if (text.startsWith('ST:')) {
                const parts = text.split(':');
                if (parts.length !== 4) return;
                const group = parts[1], key = parts[2], value = Number(parts[3]);
                if (!Number.isFinite(value)) return;
                const boolValue = value >= 0.5;
                const outMatch = /^O([1-4])$/.exec(group);
                if (outMatch) {
                    const st = globalState[Number(outMatch[1])];
                    { const mt = /^P([1-7])T$/.exec(key); if (mt) { if (!Array.isArray(st.peqType)) st.peqType = [0,0,0,0,0,0,0]; st.peqType[Number(mt[1]) - 1] = Math.max(0, Math.min(3, Math.round(value))); syncDashboardUI(); return; } }
                    const map = {HO:'hpfOn',HF:'hpfFreq',HS:'hpfSlope',LO:'lpfOn',LF:'lpfFreq',LS:'lpfSlope',P1F:'p1f',P1G:'p1g',P2F:'p2f',P2G:'p2g',P3F:'p3f',P3G:'p3g',GO:'gateOn',GT:'gateThresh',GA:'gateAtk',GE:'gateRel',P1Q:'p1q',P2Q:'p2q',P3Q:'p3q',P4Q:'p4q',P5Q:'p5q',P6Q:'p6q',P7Q:'p7q',P4F:'p4f',P4G:'p4g',P5F:'p5f',P5G:'p5g',P6F:'p6f',P6G:'p6g',P7F:'p7f',P7G:'p7g',GF:'gain',DY:'delay',LM:'limitOn',LT:'limit',CO:'compOn',CT:'compThresh',CR:'compRatio',CA:'compAtk',CE:'compRel',DSO:'dsOn',DSF:'dsFreq',DST:'dsThresh',DSA:'dsAmt',MU:'isMute',PH:'phase180',RT:'routing'};
                    const field = map[key];
                    if (!field) return;
                    st[field] = ['hpfOn','lpfOn','limitOn','compOn','gateOn','dsOn','isMute','phase180'].includes(field) ? boolValue : (['hpfSlope','lpfSlope','routing','compAtk','compRel','gateAtk','gateRel'].includes(field) ? Math.round(value) : value);
                    if (Number(outMatch[1]) === currentOut) loadStateToUI(currentOut);
                    syncDashboardUI();
                } else if (group === 'IL' || group === 'IR') {
                    const ch = group === 'IL' ? 'L' : 'R', st = inputState[ch];
                    const map = {GF:'gain',PF:'peqFreq',PG:'peqGain',MU:'isMute'};
                    if (!map[key]) return;
                    st[map[key]] = key === 'MU' ? boolValue : value;
                    if (currentInput === ch) {
                        loadInputUI(ch);
                        const muteBtn = document.querySelector('#page-input-setting .util-btn.mute');
                        if (muteBtn) muteBtn.classList.toggle('on', !st.isMute);
                    }
                } else if (group === 'SYS') {
                    if (key === 'MV') {
                        const master = document.querySelector('#page-front input[type="range"][oninput*="MASTER,"]');
                        if (master) { master.value = value; const label = document.getElementById(master.id + 'Val'); if (label) label.innerText = value + ' dB'; }
                    } else if (key === 'BY') {
                        document.querySelectorAll('#bypass-all-btn, .preset-btn.bypass').forEach(btn => btn.classList.toggle('active', boolValue));
                    } else if (key === 'HM') {
                        if (typeof window.__hwMuteShow === 'function') window.__hwMuteShow(boolValue);
                    } else if (key === 'DT') {
                        if (typeof window.__dirtyShow === 'function') window.__dirtyShow(boolValue);
                    } else if (key === 'PS') {
                        updatePresetButtons(Math.round(value));
                    } else if (key === 'IGO' || key === 'IGT' || key === 'IGA' || key === 'IGE') {
                        if (!inputState.G) inputState.G = { on: false, thresh: -60, atk: 3, rel: 250 };
                        if (key === 'IGO') inputState.G.on = boolValue;
                        else if (key === 'IGT') inputState.G.thresh = value;
                        else if (key === 'IGA') inputState.G.atk = Math.round(value);
                        else inputState.G.rel = Math.round(value);
                        if (typeof window.__inGateShow === 'function') window.__inGateShow();
                    }
                }
                return;
            }
            if (text.startsWith('STATUS:')) {
                const status = text.slice(7).trim();
                const messages = {
                    SAVE_OK: '✓ Parameter DSP tersimpan di NVS ESP32.',
                    SAVE_FAIL: '❌ Gagal menyimpan parameter ke NVS ESP32.',
                    LOAD_OK: '✓ Parameter dimuat dari NVS ESP32. Menyelaraskan tampilan…',
                    LOAD_FAIL: '❌ Data NVS tidak tersedia atau gagal dibaca.',
                    PRESET_SAVED: '✓ Preset juga tersimpan di ESP32 (bisa dipanggil dengan tombol fisik).',
                    PRESET_EMPTY: '⚠️ Slot preset itu masih kosong di ESP32. Simpan dulu lewat SAVE → P1–P4 di aplikasi.'
                };
                if (status === 'PRESET_SAVED') window.__presetAck = true;
                if (status === 'PRESET_EMPTY' && typeof window.__presetEmpty === 'function') { try { window.__presetEmpty(); } catch (e) {} }
                if (/^PMAP\d+$/.test(status)) {
                    const m = Number(status.slice(4));
                    showToast('Slot di ESP32: ' + [1,2,3,4].map(n => 'P' + n + ((m >> (n - 1)) & 1 ? '✓' : '✗')).join('  '));
                    return;
                }
                if (messages[status]) showToast(messages[status]);
                if (status === 'LOAD_OK' || status === 'SAVE_OK') sendBLEData('GET_STATE,1');   // setelah simpan/muat: tampilan dicocokkan lagi dengan isi ESP32
                if (status === 'STATE_DONE') {
                    try { localStorage.setItem('DLMS_STATE_V2', JSON.stringify({ outs: globalState, ins: inputState })); } catch (e) {}   // salinan HP = cermin ESP32
                    showToast('✓ Tampilan aplikasi sudah diselaraskan dengan ESP32.');
                }
                return;
            }
            if (text.startsWith('INFO:')) {
                const fields = text.slice(5).split(';').map(item => item.split('=')).reduce((o, kv) => { o[kv[0]] = kv[1]; return o; }, {});
                if (fields.FW) detectedFirmwareVersion = fields.FW;
                const rate = Number(fields.SR);
                if (Number.isFinite(rate) && rate > 0) detectedSampleRate = rate;
                updateSystemInfo();
                return;
            }
            if (text.startsWith('SPEC:')) { try { if (window.__specFeed) window.__specFeed(text); } catch (e) {} return; }
            if (text.startsWith('SPECTRUM4:')) { handleSpectrum4Data(text); return; }
            if (text.startsWith('CPU:')) { const c = text.split(':'); showCpuLoad(Number(c[1]), Number(c[2])); return; }
            if (text.startsWith('SPECTRUM:')) {
                // SKIP update spectrum bar jika sedang di halaman RTA
                if (rtaPageActive && rtaActive) return;

                const parts = text.split(':')[1].split(',');
                if (parts.length === 7) {
                    const monitorSpectrum = parts.map(p => { const n = parseInt(p, 10); return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0; });
                    if (monitorActive) updateSpectrumMini(monitorSpectrum);
                    for (let i = 0; i < 7; i++) {
                        const val = Math.min(100, Math.max(0, parseInt(parts[i])));
                        const bar = document.getElementById('spec-bar-' + i);
                        if (bar) {
                            bar.style.height = Math.max(2, val) + '%';
                            if (val > 85) bar.style.background = 'var(--neon-red)';
                            else if (val > 65) bar.style.background = 'var(--neon-yellow)';
                            else bar.style.background = 'var(--neon-blue)';
                        }
                        const dashBars = document.querySelectorAll('#dash-rta-bars rect');
                        if(dashBars[i]) {
                            const barHeight = (val / 100) * 100;
                            dashBars[i].setAttribute('height', barHeight);
                            dashBars[i].setAttribute('y', 100 - barHeight);
                            if (val > 85) dashBars[i].setAttribute('fill', 'var(--neon-red)');
                            else if (val > 65) dashBars[i].setAttribute('fill', 'var(--neon-yellow)');
                            else dashBars[i].setAttribute('fill', 'var(--neon-blue)');
                        }
                    }
                    const bassLevel = parseInt(parts[0]) + parseInt(parts[1]); 
                    const trebleLevel = parseInt(parts[5]) + parseInt(parts[6]); 
                    if (bassLevel > 120) {
                        document.body.classList.add('reactive-bass');
                        document.body.classList.remove('reactive-glow');
                    } else if (trebleLevel > 100) {
                        document.body.classList.add('reactive-glow');
                        document.body.classList.remove('reactive-bass');
                    } else {
                        document.body.classList.remove('reactive-bass', 'reactive-glow');
                    }
                }
            }
            else if (/^OSC_OUT[1-4]:/.test(text)) {
                handleOscData(text);
            }
            else if (text.startsWith('OSC:')) {
                const monitorOscParts = text.split(':')[1].split(',');
                const monitorOscValues = monitorOscParts.map(p => { const n = parseInt(p, 10); return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 50; });
                if (monitorActive) updateOscData(monitorOscValues);
                if (graphMode === 'OSC') {
                    const parts = text.split(':')[1].split(',');
                    for(let i=0; i<parts.length; i++) {
                        if(i < oscData.length) oscData[i] = Math.min(100, Math.max(0, parseInt(parts[i])));
                    }
                    drawOscilloscope();
                }
            }
            else if (text.startsWith('LEVEL:')) {
                const parts = text.split(':');
                if(parts.length === 3) {
                    const target = parts[1].replace('_','').toLowerCase();
                    const parsedLevel = parseInt(parts[2], 10);
                    const level = Number.isFinite(parsedLevel) ? Math.min(100, Math.max(0, parsedLevel)) : 0;
                    const monitorTarget = target === 'inl' ? 'inL' : target === 'inr' ? 'inR' : target;
                    // LEVEL from firmware is encoded as dBFS + 60 (0..60). Convert to percent only for meters.
                    const levelPercent = Math.round(Math.max(0, Math.min(60, level)) / 60 * 100);
                    if (monitorActive && METER_CHANNELS.includes(monitorTarget)) { updateMeterVisual(monitorTarget, level); updateRmsDisplay(); }
                    document.querySelectorAll('[data-meter="' + target + '"]').forEach(el => { updateBarVisual(el, levelPercent); });
                    if (target.startsWith('out')) {
                        const chId = parseInt(target.replace('out',''), 10);
                        if (chId >= 1 && chId <= 4) updateStripMeter(chId, levelPercent);
                        // Lampu indikator di halaman edit OUT: ikuti output yang sedang dipilih.
                        if (chId === currentOut) {
                            const editMeter = document.querySelector('#page-setting .col-meters .mini-vu');
                            if (editMeter) updateBarVisual(editMeter, levelPercent);
                        }
                    }
                }
            }
        }

        function updateBarVisual(container, level) {
            const leds = Array.from(container.querySelectorAll('.mini-led, .led-block')).filter(l => !l.classList.contains('top-led'));
            const topLed = container.querySelector('.top-led');
            leds.forEach((led, i) => {
                const threshold = ((i + 1) / leds.length) * 100;
                if (level >= threshold) {
                    const ratio = (i + 1) / leds.length;
                    let color = 'var(--neon-green)';
                    if (ratio > 0.85) color = 'var(--neon-red)';
                    else if (ratio > 0.65) color = 'var(--neon-yellow)';
                    led.style.backgroundColor = color;
                    led.style.boxShadow = '0 0 3px ' + color;
                } else {
                    led.style.backgroundColor = '#111';
                    led.style.boxShadow = 'none';
                }
            });
            if (topLed) {
                if (level >= 95) { topLed.style.backgroundColor = 'var(--neon-red)'; topLed.style.boxShadow = '0 0 5px var(--neon-red)'; } 
                else { topLed.style.backgroundColor = '#111'; topLed.style.boxShadow = 'none'; }
            }
        }

        function drawOscilloscope() {
            // Renderer SVG lama: abaikan jika dashboard sudah memakai canvas.
            const oscLine = document.getElementById('dash-osc-line');
            if (!oscLine) return;
            let path = 'M 0 100 ';
            const step = 200 / (oscData.length - 1);
            for (let i = 0; i < oscData.length; i++) {
                path += `L ${i * step} ${oscData[i]} `;
            }
            oscLine.setAttribute('d', path);
        }

        function initOscilloscope() {
            oscOutCanvas = document.getElementById('osc-canvas');
            if (!oscOutCanvas) return;
            oscOutCtx = oscOutCanvas.getContext('2d');
            resizeOscCanvas();
            if (!oscOutCanvas.dataset.resizeBound) {
                window.addEventListener('resize', resizeOscCanvas);
                oscOutCanvas.dataset.resizeBound = '1';
            }
            if (oscOutFrame) cancelAnimationFrame(oscOutFrame);
            renderOscilloscope();
        }

        function resizeOscCanvas() {
            if (!oscOutCanvas || !oscOutCtx) return;
            const rect = oscOutCanvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const dpr = window.devicePixelRatio || 1;
            oscOutCanvas.width = Math.round(rect.width * dpr);
            oscOutCanvas.height = Math.round(rect.height * dpr);
            oscOutCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            drawOscOutFrame();
        }

        function handleOscData(text) {
            const match = /^OSC_OUT([1-4]):(.*)$/.exec(text);
            if (!match) return;
            const channel = Number(match[1]);
            const values = match[2].split(',').map(v => Number.parseInt(v.trim(), 10));
            if (values.length !== 50 || values.some(v => !Number.isFinite(v))) return;
            oscOutData[channel] = values.map(v => Math.max(0, Math.min(100, v)));
        }

        function toggleOscChannel(channel) {
            if (!Object.prototype.hasOwnProperty.call(oscOutVisible, channel)) return;
            oscOutVisible[channel] = !oscOutVisible[channel];
            const button = document.querySelector('.osc-legend-item[data-osc-ch="' + channel + '"]');
            if (button) button.classList.toggle('hidden', !oscOutVisible[channel]);
            drawOscOutFrame();
        }

        function renderOscilloscope() {
            if (!oscOutCtx || !oscOutCanvas) return;
            // Self-healing: ukur ulang kanvas bila ukurannya berubah / baru terlihat
            // (di Android WebView kanvas bisa berukuran 0 saat init).
            const rect = oscOutCanvas.getBoundingClientRect();
            if (rect.width && rect.height) {
                const dpr = window.devicePixelRatio || 1;
                const wantW = Math.round(rect.width * dpr), wantH = Math.round(rect.height * dpr);
                if (oscOutCanvas.width !== wantW || oscOutCanvas.height !== wantH) {
                    oscOutCanvas.width = wantW;
                    oscOutCanvas.height = wantH;
                    oscOutCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                }
            }
            drawOscOutFrame();
            oscOutFrame = requestAnimationFrame(renderOscilloscope);
        }

        let isDragging = false;
        let dragNodeIndex = 0;
        let svgRect = null;

        function onDrag(e) {
            if (!isDragging) return;
            e.preventDefault(); 
            let clientX = e.touches ? e.touches[0].clientX : e.clientX;
            let clientY = e.touches ? e.touches[0].clientY : e.clientY;
            let x = ((clientX - svgRect.left) / svgRect.width) * 200;
            let y = ((clientY - svgRect.top) / svgRect.height) * 100;
            x = Math.max(10, Math.min(190, x));
            y = Math.max(20, Math.min(80, y));
            let gain = (50 - y) / 2;
            gain = Math.round(gain * 10) / 10;
            let freqRatio = (x - 20) / 160;
            let freq = 20 * Math.pow(1000, freqRatio);
            freq = Math.round(freq);
            freq = Math.max(20, freq);
            let st = globalState[dashActiveOut];
            if (dragNodeIndex === 1) { st.p1g = gain; st.p1f = freq; }
            if (dragNodeIndex === 2) { st.p2g = gain; st.p2f = freq; }
            if (dragNodeIndex === 3) { st.p3g = gain; st.p3f = freq; }
            sendBLEData('OUT' + dashActiveOut + '_PEQ' + dragNodeIndex + 'FREQ,' + freq);
            sendBLEData('OUT' + dashActiveOut + '_PEQ' + dragNodeIndex + 'GAIN,' + gain);
            updateDashboardGraph();
        }

        function endDrag() {
            isDragging = false;
            document.removeEventListener('mousemove', onDrag);
            document.removeEventListener('touchmove', onDrag);
            document.removeEventListener('mouseup', endDrag);
            document.removeEventListener('touchend', endDrag);
        }

        function syncDashboardUI() {
            for(let i=1; i<=4; i++) {
                let st = globalState[i];
                let muteBtn = document.getElementById('dash-mute-out' + i);
                if (muteBtn) muteBtn.classList.toggle('active', !!st.isMute);
                let phaseBtn = document.getElementById('dash-phase-' + i);
                if (phaseBtn) {
                    phaseBtn.classList.toggle('active', !!st.phase180);
                    phaseBtn.innerText = st.phase180 ? '180°' : '0°';
                }
                let volSlider = document.getElementById('dash-vol-' + i);
                if(volSlider) volSlider.value = st.gain;
                let volLabel = document.getElementById('val-o' + i);
                if(volLabel) volLabel.innerText = st.gain + ' dB';
            }
            updateRoutingUI();
            updateDashboardGraph();
        }

        function safeLogFreq(freq) {
            freq = Math.max(20, parseInt(freq) || 20);
            return 20 + (Math.log10(freq / 20) / Math.log10(20000 / 20)) * 160;
        }

        function updateDashboardGraph() {
            // Dashboard kini memakai canvas; jangan jalankan renderer SVG lama jika SVG tidak ada.
            if (!document.getElementById('dash-path-out1')) return;
            for(let i = 1; i <= 4; i++) {
                let st = globalState[i];
                let hpfX = st.hpfOn ? ((parseInt(st.hpfFreq) - 20) / 1980) * 150 : 0;
                let lpfX = st.lpfOn ? 50 + ((parseInt(st.lpfFreq) - 500) / 19500) * 150 : 200;
                let x1 = safeLogFreq(st.p1f);
                let x2 = safeLogFreq(st.p2f);
                let x3 = safeLogFreq(st.p3f);
                let py1 = 50 + (st.p1g * -2); let py2 = 50 + (st.p2g * -2); let py3 = 50 + (st.p3g * -2);
                let path = `M 0 100 `;
                if (st.hpfOn) { path += `L ${hpfX*0.8} 100 Q ${hpfX} 100, ${hpfX+10} 50 `; } else { path += `L 0 50 `; }
                path += `L ${x1-10} 50 Q ${x1} ${py1}, ${x1+10} 50 `;
                path += `L ${x2-10} 50 Q ${x2} ${py2}, ${x2+10} 50 `;
                path += `L ${x3-10} 50 Q ${x3} ${py3}, ${x3+10} 50 `;
                if (st.lpfOn) { path += `L ${lpfX-10} 50 Q ${lpfX} 50, ${lpfX*1.1} 100 L 200 100`; } else { path += `L 200 50`; }
                let pathEl = document.getElementById('dash-path-out' + i);
                pathEl.setAttribute('d', path);
                if(i === dashActiveOut) {
                    pathEl.style.opacity = 1;
                    pathEl.style.strokeWidth = "3";
                    pathEl.style.filter = `drop-shadow(0 0 4px var(--color-out${i}))`;
                } else {
                    pathEl.style.opacity = 0.15;
                    pathEl.style.strokeWidth = "1.5";
                    pathEl.style.filter = "none";
                }
            }
            let activeSt = globalState[dashActiveOut];
            let nx1 = safeLogFreq(activeSt.p1f);
            let nx2 = safeLogFreq(activeSt.p2f);
            let nx3 = safeLogFreq(activeSt.p3f);
            let ny1 = 50 + (activeSt.p1g * -2); let ny2 = 50 + (activeSt.p2g * -2); let ny3 = 50 + (activeSt.p3g * -2);
            let n1 = document.getElementById('node-dash-p1');
            let n2 = document.getElementById('node-dash-p2');
            let n3 = document.getElementById('node-dash-p3');
            n1.setAttribute('cx', nx1); n1.setAttribute('cy', ny1); n1.style.opacity = 1;
            n2.setAttribute('cx', nx2); n2.setAttribute('cy', ny2); n2.style.opacity = 1;
            n3.setAttribute('cx', nx3); n3.setAttribute('cy', ny3); n3.style.opacity = 1;
        }

        function applyGlobalLink(sourceOut) {
            if (!isLinked) return;
            let targetOut = (sourceOut % 2 === 0) ? sourceOut - 1 : sourceOut + 1;
            if (targetOut < 1 || targetOut > 4) return;
            let src = globalState[sourceOut];
            let tgt = globalState[targetOut];
            tgt.hpfOn = src.hpfOn; tgt.hpfFreq = src.hpfFreq; tgt.hpfSlope = src.hpfSlope || 24;
            tgt.lpfOn = src.lpfOn; tgt.lpfFreq = src.lpfFreq; tgt.lpfSlope = src.lpfSlope || 24;
            tgt.p1f = src.p1f; tgt.p1g = src.p1g;
            tgt.p2f = src.p2f; tgt.p2g = src.p2g;
            tgt.p3f = src.p3f; tgt.p3g = src.p3g;
            tgt.gain = src.gain;
            tgt.delay = src.delay;
            tgt.limitOn = src.limitOn; tgt.limit = src.limit;
            tgt.compOn = src.compOn; tgt.compThresh = src.compThresh; tgt.compRatio = src.compRatio;
            tgt.compAtk = src.compAtk; tgt.compRel = src.compRel;
            sendBLEData('OUT' + targetOut + '_HPF_ON,' + (tgt.hpfOn ? 1 : 0));
            sendBLEData('OUT' + targetOut + '_HPFFREQ,' + tgt.hpfFreq);
            sendBLEData('OUT' + targetOut + '_HPFSLOPE,' + tgt.hpfSlope);
            sendBLEData('OUT' + targetOut + '_LPF_ON,' + (tgt.lpfOn ? 1 : 0));
            sendBLEData('OUT' + targetOut + '_LPFFREQ,' + tgt.lpfFreq);
            sendBLEData('OUT' + targetOut + '_LPFSLOPE,' + tgt.lpfSlope);
            sendBLEData('OUT' + targetOut + '_PEQ1FREQ,' + tgt.p1f);
            sendBLEData('OUT' + targetOut + '_PEQ1GAIN,' + tgt.p1g);
            sendBLEData('OUT' + targetOut + '_PEQ2FREQ,' + tgt.p2f);
            sendBLEData('OUT' + targetOut + '_PEQ2GAIN,' + tgt.p2g);
            sendBLEData('OUT' + targetOut + '_PEQ3FREQ,' + tgt.p3f);
            sendBLEData('OUT' + targetOut + '_PEQ3GAIN,' + tgt.p3g);
            sendBLEData('OUT' + targetOut + '_GAIN,' + tgt.gain);
            sendBLEData('OUT' + targetOut + '_DELAY,' + tgt.delay);
            sendBLEData('OUT' + targetOut + '_LIMIT_ON,' + (tgt.limitOn ? 1 : 0));
            sendBLEData('OUT' + targetOut + '_LIMIT,' + tgt.limit);
            sendBLEData('OUT' + targetOut + '_COMP_ON,' + (tgt.compOn ? 1 : 0));
            sendBLEData('OUT' + targetOut + '_COMP_THRESH,' + tgt.compThresh);
            sendBLEData('OUT' + targetOut + '_COMP_RATIO,' + tgt.compRatio);
            sendBLEData('OUT' + targetOut + '_COMP_ATK,' + tgt.compAtk);
            sendBLEData('OUT' + targetOut + '_COMP_REL,' + tgt.compRel);
            if (src.dsOn !== undefined) { tgt.dsOn = src.dsOn; tgt.dsFreq = src.dsFreq; tgt.dsThresh = src.dsThresh; tgt.dsAmt = src.dsAmt;
              sendBLEData('OUT' + targetOut + '_DS_ON,' + (tgt.dsOn ? 1 : 0)); sendBLEData('OUT' + targetOut + '_DS_FREQ,' + tgt.dsFreq);
              sendBLEData('OUT' + targetOut + '_DS_THRESH,' + tgt.dsThresh); sendBLEData('OUT' + targetOut + '_DS_AMT,' + tgt.dsAmt); }
            const targetGainSlider = document.getElementById('dash-vol-' + targetOut);
            if (targetGainSlider) targetGainSlider.value = tgt.gain;
            const targetGainLabel = document.getElementById('val-o' + targetOut);
            if (targetGainLabel) targetGainLabel.innerText = tgt.gain + ' dB';
            updateDashboardGraph();
            if (currentOut === targetOut && document.getElementById('page-setting').classList.contains('active')) {
                loadStateToUI(targetOut);
            }
        }

        function switchOutTab(tabName) {
            const allowed = ['filter', 'eq', 'dynamics', 'delay'];
            if (!allowed.includes(tabName)) return;
            document.querySelectorAll('#page-setting .out-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.tab === tabName);
            });
            document.querySelectorAll('#page-setting .out-tab-panel').forEach(panel => {
                panel.classList.toggle('active', panel.id === 'tab-' + tabName);
            });
        }

        function openSetting(outNum) { 
            currentOut = outNum;
            switchOutTab('filter'); 
            document.querySelectorAll('.out-tab').forEach(t => t.classList.remove('active')); 
            document.getElementById('tab-' + outNum).classList.add('active'); 
            loadStateToUI(outNum); 
            showPage('page-setting'); 
        }
        function switchTab(outNum) { saveCurrentUI(); currentOut = outNum; document.querySelectorAll('.out-tab').forEach(t => t.classList.remove('active')); document.getElementById('tab-' + outNum).classList.add('active'); const meterLabel = document.querySelector('#page-setting .meter-label');
            if (meterLabel) meterLabel.textContent = 'OUT ' + outNum;
            { const em = document.querySelector('#page-setting .col-meters .mini-vu'); if (em) updateBarVisual(em, 0); }   // kosongkan lampu saat ganti OUT
            loadStateToUI(outNum); }
        
        function saveCurrentUI() { 
            let st = globalState[currentOut]; 
            st.hpfOn = document.getElementById('hpfToggle').classList.contains('on'); st.hpfFreq = document.getElementById('hpfFreq').value; 
            st.lpfOn = document.getElementById('lpfToggle').classList.contains('on'); st.lpfFreq = document.getElementById('lpfFreq').value; 
            st.p1f = document.getElementById('peq1_freq').value; st.p1g = document.getElementById('peq1_gain').value; 
            st.p2f = document.getElementById('peq2_freq').value; st.p2g = document.getElementById('peq2_gain').value; 
            st.p3f = document.getElementById('peq3_freq').value; st.p3g = document.getElementById('peq3_gain').value; 
            st.gain = document.getElementById('gain').value; st.delay = document.getElementById('delay').value; 
            st.limitOn = document.getElementById('limToggle').classList.contains('on'); st.limit = Number(document.getElementById('limit').value);
            st.compOn = document.getElementById('compToggle').classList.contains('on');
            st.compThresh = Number(document.getElementById('compThresh').value);
            st.compRatio = Number(document.getElementById('compRatio').value);
            st.compAtk = Number(document.getElementById('compAtk').value);
            st.compRel = Number(document.getElementById('compRel').value);
        }

        function loadStateToUI(outNum) { 
            let st = globalState[outNum]; 
            document.getElementById('hpfFreq').value = st.hpfFreq; document.getElementById('hpfToggle').className = st.hpfOn ? 'toggle-switch on' : 'toggle-switch'; document.getElementById('hpfToggle').innerText = st.hpfOn ? 'ON' : 'OFF';
            const hpfSlope = st.hpfSlope || 24;
            const lpfSlope = st.lpfSlope || 24;
            const hpfCard = document.getElementById('hpfToggle').parentElement;
            const lpfCard = document.getElementById('lpfToggle').parentElement;
            hpfCard.querySelectorAll('.slope-btn').forEach(b => b.classList.toggle('active', Number(b.innerText.trim()) === hpfSlope));
            lpfCard.querySelectorAll('.slope-btn').forEach(b => b.classList.toggle('active', Number(b.innerText.trim()) === lpfSlope));
            document.getElementById('lpfFreq').value = st.lpfFreq; document.getElementById('lpfToggle').className = st.lpfOn ? 'toggle-switch on lpf' : 'toggle-switch lpf'; document.getElementById('lpfToggle').innerText = st.lpfOn ? 'ON' : 'OFF'; 
            document.getElementById('peq1_freq').value = st.p1f; document.getElementById('peq1_gain').value = st.p1g; 
            document.getElementById('peq2_freq').value = st.p2f; document.getElementById('peq2_gain').value = st.p2g; 
            document.getElementById('peq3_freq').value = st.p3f; document.getElementById('peq3_gain').value = st.p3g; 
            document.getElementById('gain').value = st.gain; document.getElementById('delay').value = st.delay; 
            document.getElementById('limit').value = st.limit; document.getElementById('limToggle').className = st.limitOn ? 'toggle-switch on' : 'toggle-switch'; document.getElementById('limToggle').innerText = st.limitOn ? 'ON' : 'OFF';
            document.getElementById('compToggle').className = st.compOn ? 'toggle-switch on' : 'toggle-switch'; document.getElementById('compToggle').innerText = st.compOn ? 'ON' : 'OFF';
            document.getElementById('compThresh').value = st.compThresh; document.getElementById('compThreshVal').innerText = st.compThresh;
            document.getElementById('compRatio').value = st.compRatio; document.getElementById('compRatioVal').innerText = Number(st.compRatio).toFixed(1);
            document.getElementById('compAtk').value = st.compAtk; document.getElementById('compAtkVal').innerText = st.compAtk;
            document.getElementById('compRel').value = st.compRel; document.getElementById('compRelVal').innerText = st.compRel;
            document.getElementById('gainVal').innerText = st.gain + ' dB'; document.getElementById('delayVal').innerText = st.delay + ' ms'; document.getElementById('limitVal').innerText = st.limit + ' dB'; 
            let phaseUtilBtn = document.querySelector('.graph-utils .util-btn.phase');
            if(phaseUtilBtn) { if(st.phase180) { phaseUtilBtn.classList.add('active'); phaseUtilBtn.innerText = '180°'; } else { phaseUtilBtn.classList.remove('active'); phaseUtilBtn.innerText = '0°'; } }
            let muteUtilBtn = document.querySelector('.graph-utils .util-btn.mute');
            if(muteUtilBtn) { if(st.isMute) muteUtilBtn.classList.add('active'); else muteUtilBtn.classList.remove('active'); }
            updateGraph(); 
        }

        function sendOutputStateToDevice(outNum, st) {
            const prefix = 'OUT' + outNum + '_';
            const commands = [
                ['HPF_ON', st.hpfOn ? 1 : 0], ['HPFFREQ', st.hpfFreq], ['HPFSLOPE', st.hpfSlope || 24],
                ['LPF_ON', st.lpfOn ? 1 : 0], ['LPFFREQ', st.lpfFreq], ['LPFSLOPE', st.lpfSlope || 24],
                ['PEQ1FREQ', st.p1f], ['PEQ1GAIN', st.p1g],
                ['PEQ2FREQ', st.p2f], ['PEQ2GAIN', st.p2g],
                ['PEQ3FREQ', st.p3f], ['PEQ3GAIN', st.p3g],
                ['GAIN', st.gain], ['DELAY', st.delay],
                ['LIMIT_ON', st.limitOn ? 1 : 0], ['LIMIT', st.limit],
                ['COMP_ON', st.compOn ? 1 : 0], ['COMP_THRESH', st.compThresh],
                ['COMP_RATIO', st.compRatio], ['COMP_ATK', st.compAtk], ['COMP_REL', st.compRel],
                ['MUTE', st.isMute ? 1 : 0], ['PHASE', st.phase180 ? 1 : 0],
                ['ROUTING', Number.isInteger(st.routing) ? st.routing : 2]
            ];
            commands.forEach(([param, value]) => {
                sendBLEData(prefix + param + ',' + value);
            });
        }

        function sendInputStateToDevice(input, st) {
            sendBLEData('IN_' + input + '_GAIN,' + st.gain);
            sendBLEData('IN_' + input + '_PEQFREQ,' + st.peqFreq);
            sendBLEData('IN_' + input + '_PEQGAIN,' + st.peqGain);
            sendBLEData('IN_' + input + '_MUTE,' + (st.isMute ? 1 : 0));
        }

        // Full UI -> firmware sync. loadStateToUI() remains presentation-only;
        // switching pages/tabs must never write DSP parameters over BLE.

        function openInputSetting(ch) {
            if (ch !== 'L' && ch !== 'R') return;
            currentInput = ch;
            const tab = document.getElementById('tab-in-' + ch);
            document.querySelectorAll('#page-input-setting .out-tab').forEach(t => t.classList.remove('active'));
            if (tab) tab.classList.add('active');
            showPage('page-input-setting');
            try { loadInputUI(ch); }
            catch (err) { console.error('[DLMS] Gagal memuat Input ' + ch, err); }
        }
        function switchInputTab(ch) { saveInputUI(); currentInput = ch; document.querySelectorAll('#page-input-setting .out-tab').forEach(t => t.classList.remove('active')); document.getElementById('tab-in-' + ch).classList.add('active'); loadInputUI(ch); }
        function saveInputUI() { let st = inputState[currentInput]; st.gain = document.getElementById('inputGain').value; st.peqFreq = document.getElementById('in_peq_freq').value; st.peqGain = document.getElementById('in_peq_gain').value; }
        function loadInputUI(ch) { let st = inputState[ch]; document.getElementById('inputGain').value = st.gain; document.getElementById('inputGainVal').innerText = st.gain + ' dB'; document.getElementById('in_peq_freq').value = st.peqFreq; document.getElementById('in_peq_freqVal').innerText = (st.peqFreq >= 1000) ? (st.peqFreq/1000).toFixed(1)+'k' : st.peqFreq; document.getElementById('in_peq_gain').value = st.peqGain; document.getElementById('in_peq_gainVal').innerText = st.peqGain; }
        function updateInputVal(id, unit) { let val = document.getElementById(id).value; document.getElementById(id + 'Val').innerText = val + ' ' + unit; sendBLEData('IN_' + currentInput + '_GAIN,' + val); inputState[currentInput].gain = val; }
        function updateInputGraph() { let f = document.getElementById('in_peq_freq').value; let g = document.getElementById('in_peq_gain').value; document.getElementById('in_peq_freqVal').innerText = (f >= 1000) ? (f/1000).toFixed(1)+'k' : f; document.getElementById('in_peq_gainVal').innerText = g; sendBLEData('IN_' + currentInput + '_PEQFREQ,' + f); sendBLEData('IN_' + currentInput + '_PEQGAIN,' + g); inputState[currentInput].peqFreq = f; inputState[currentInput].peqGain = g; }
        function toggleInputMute(btn) {
            btn.classList.toggle('on');
            const isMute = !btn.classList.contains('on');
            inputState[currentInput].isMute = isMute;
            sendBLEData('IN_' + currentInput + '_MUTE,' + (isMute ? 1 : 0));
        }

        function updateVal(elementId, unit) { 
            let slider = document.getElementById(elementId); 
            let display = document.getElementById(elementId + 'Val'); 
            let val = slider.value; 
            if (unit === 'Hz' && val >= 1000) display.innerText = (val / 1000).toFixed(1) + ' kHz'; 
            else display.innerText = val + ' ' + unit; 
            sendBLEData('OUT' + currentOut + '_' + elementId.toUpperCase() + ',' + val); 
            if(elementId === 'gain') { 
                { const dv = document.getElementById('dash-vol-' + currentOut); if (dv) dv.value = val; } 
            }
            applyGlobalLink(currentOut);
        }

        function updateGraph() { 
            let hpfVal = parseInt(document.getElementById('hpfFreq').value); let lpfVal = parseInt(document.getElementById('lpfFreq').value); let hpfToggle = document.getElementById('hpfToggle').classList.contains('on'); let lpfToggle = document.getElementById('lpfToggle').classList.contains('on'); 
            document.getElementById('hpfFreqVal').innerText = (hpfVal >= 1000) ? (hpfVal/1000).toFixed(1)+'kHz' : hpfVal+'Hz'; document.getElementById('lpfFreqVal').innerText = (lpfVal >= 1000) ? (lpfVal/1000).toFixed(1)+'kHz' : lpfVal+'Hz'; 
            let hpfX = ((hpfVal - 20) / 1980) * 150; let lpfX = 50 + ((lpfVal - 500) / 19500) * 150; if(!hpfToggle) hpfX = 0; if(!lpfToggle) lpfX = 200; 
            let peq1_f = parseInt(document.getElementById('peq1_freq').value); let peq2_f = parseInt(document.getElementById('peq2_freq').value); let peq3_f = parseInt(document.getElementById('peq3_freq').value); 
            let peq1_g = parseInt(document.getElementById('peq1_gain').value); let peq2_g = parseInt(document.getElementById('peq2_gain').value); let peq3_g = parseInt(document.getElementById('peq3_gain').value); 
            let x1 = safeLogFreq(peq1_f);
            let x2 = safeLogFreq(peq2_f);
            let x3 = safeLogFreq(peq3_f);
            let path = `M 0 100 `; 
            if (hpfToggle) { path += `L ${hpfX*0.8} 100 Q ${hpfX} 100, ${hpfX+10} 50 `; } else { path += `L 0 50 `; } 
            let py1 = 50 + (peq1_g * -2); path += `L ${x1-10} 50 Q ${x1} ${py1}, ${x1+10} 50 `; 
            let py2 = 50 + (peq2_g * -2); path += `L ${x2-10} 50 Q ${x2} ${py2}, ${x2+10} 50 `; 
            let py3 = 50 + (peq3_g * -2); path += `L ${x3-10} 50 Q ${x3} ${py3}, ${x3+10} 50 `; 
            if (lpfToggle) { path += `L ${lpfX-10} 50 Q ${lpfX} 50, ${lpfX*1.1} 100 L 200 100`; } else { path += `L 200 50`; } 
            document.getElementById('curvePath').setAttribute('d', path); document.getElementById('hpfNode').setAttribute('cx', hpfX+5); document.getElementById('hpfNode').setAttribute('cy', 70); document.getElementById('hpfNode').style.opacity = hpfToggle ? 1 : 0; document.getElementById('lpfNode').setAttribute('cx', lpfX-5); document.getElementById('lpfNode').setAttribute('cy', 70); document.getElementById('lpfNode').style.opacity = lpfToggle ? 1 : 0; 
            document.getElementById('peq1_freqVal').innerText = (peq1_f >= 1000) ? (peq1_f/1000).toFixed(1)+'k' : peq1_f+'';
            document.getElementById('peq1_gainVal').innerText = peq1_g;
            document.getElementById('peq2_freqVal').innerText = (peq2_f >= 1000) ? (peq2_f/1000).toFixed(1)+'k' : peq2_f+'';
            document.getElementById('peq2_gainVal').innerText = peq2_g;
            document.getElementById('peq3_freqVal').innerText = (peq3_f >= 1000) ? (peq3_f/1000).toFixed(1)+'k' : peq3_f+'';
            document.getElementById('peq3_gainVal').innerText = peq3_g;
            sendBLEData('OUT' + currentOut + '_HPFFREQ,' + hpfVal); sendBLEData('OUT' + currentOut + '_LPFFREQ,' + lpfVal); sendBLEData('OUT' + currentOut + '_PEQ1FREQ,' + peq1_f); sendBLEData('OUT' + currentOut + '_PEQ1GAIN,' + peq1_g); sendBLEData('OUT' + currentOut + '_PEQ2FREQ,' + peq2_f); sendBLEData('OUT' + currentOut + '_PEQ2GAIN,' + peq2_g); sendBLEData('OUT' + currentOut + '_PEQ3FREQ,' + peq3_f); sendBLEData('OUT' + currentOut + '_PEQ3GAIN,' + peq3_g); 
            applyGlobalLink(currentOut);
        }
        
        function toggleFilter(btn) { btn.classList.toggle('on'); let isOn = btn.classList.contains('on'); btn.innerText = isOn ? 'ON' : 'OFF'; sendBLEData('OUT' + currentOut + '_' + btn.id.replace('Toggle', '').toUpperCase() + '_ON,' + (isOn ? 1 : 0)); if(btn.id === 'hpfToggle' || btn.id === 'lpfToggle') updateGraph(); applyGlobalLink(currentOut); }
        // Q tiap tahap crossover, sama persis dengan firmware.
        function xoverQ(slope) {
            return ({ 12: [0.7071], 36: [0.5, 1, 1], 48: [0.5412, 1.3066, 0.5412, 1.3066] })[Number(slope)] || [0.7071, 0.7071];
        }

        function setSlope(btn, type) {
            const slope = Number(btn.innerText.trim());
            if (![12, 24, 36, 48].includes(slope)) return;
            btn.parentElement.querySelectorAll('.slope-btn').forEach(b => b.classList.toggle('active', b === btn));
            const key = type.toLowerCase() + 'Slope';
            if (globalState[currentOut]) globalState[currentOut][key] = slope;
            sendBLEData('OUT' + currentOut + '_' + type + 'SLOPE,' + slope);
            applyGlobalLink(currentOut);
        }
        
        function toggleMute(btn, targetName) { 
            btn.classList.toggle('active'); let isMute = btn.classList.contains('active'); sendBLEData(targetName + '_MUTE,' + (isMute ? 1 : 0)); 
            if(targetName.startsWith('OUT')) { let num = parseInt(targetName.replace('OUT', '')); globalState[num].isMute = isMute; }
        }
        
        function togglePhase(btn, outNum) { 
            btn.classList.toggle('active'); let is180 = btn.classList.contains('active'); btn.innerText = is180 ? '180°' : '0°'; 
            sendBLEData('OUT' + outNum + '_PHASE,' + (is180 ? 1 : 0)); 
            globalState[outNum].phase180 = is180;
            let dashBtn = document.getElementById('dash-phase-' + outNum);
            if(dashBtn) { if(is180) { dashBtn.classList.add('active'); dashBtn.innerText='180°'; } else { dashBtn.classList.remove('active'); dashBtn.innerText='0°'; } }
            let settingBtn = document.querySelector('.graph-utils .util-btn.phase');
            if(settingBtn && currentOut == outNum) { if(is180) { settingBtn.classList.add('active'); settingBtn.innerText='180°'; } else { settingBtn.classList.remove('active'); settingBtn.innerText='0°'; } }
        }

        function setRouting(outNum, channel, toggle) {
            if (outNum < 1 || outNum > 4 || !globalState[outNum] || !toggle) return;
            const out = globalState[outNum];
            const current = Number.isInteger(out.routing) ? out.routing : 3;
            // Encoding used by firmware: 0=L, 1=R, 2=L+R, 3=OFF.
            const transitions = {
                L: { 0: 3, 1: 2, 2: 1, 3: 0 },
                R: { 0: 2, 1: 3, 2: 0, 3: 1 }
            };
            if (!transitions[channel]) return;
            const newRouting = transitions[channel][current];
            if (!Number.isInteger(newRouting)) return;
            out.routing = newRouting;
            sendBLEData('OUT' + outNum + '_ROUTING,' + newRouting);
            updateRoutingUI();
        }

        function updateRoutingUI() {
            // Kurva Bézier halus; tiap output memakai koridor berbeda agar jalur mudah dibaca.
            const outputY = { 1: 28, 2: 74, 3: 112, 4: 158 };

            for (let i = 1; i <= 4; i++) {
                const out = globalState[i];
                const leftNode = document.getElementById('route-' + i + '-L');
                const rightNode = document.getElementById('route-' + i + '-R');
                if (!out || !leftNode || !rightNode) continue;

                const routing = Number.isInteger(out.routing) ? out.routing : 3;
                const leftActive = routing === 0 || routing === 2;
                const rightActive = routing === 1 || routing === 2;
                leftNode.classList.toggle('active', leftActive);
                rightNode.classList.toggle('active', rightActive);

                // Saat L+R menuju output yang sama, pisahkan titik masuk sedikit supaya tidak menumpuk.
                const targetY = outputY[i];
                const targetLeftY = routing === 2 ? targetY - 4 : targetY;
                const targetRightY = routing === 2 ? targetY + 4 : targetY;
                const lane = { 1: 34, 2: 70, 3: 110, 4: 146 }[i];

                [['L', leftActive, 45, targetLeftY, -1], ['R', rightActive, 135, targetRightY, 1]].forEach(([channel, active, sourceY, endY, side]) => {
                    const path = document.getElementById('route-flow-' + i + '-' + channel);
                    if (!path) return;
                    // Jalur masuk menyebar lembut, lalu melengkung ke output; tidak memakai sudut siku.
                    const corridor = lane + (routing === 2 ? side * 5 : 0);
                    const d = 'M 18 ' + sourceY +
                        ' C 62 ' + sourceY + ', 78 ' + corridor + ', 128 ' + corridor +
                        ' S 190 ' + endY + ', 238 ' + endY +
                        ' C 310 ' + endY + ', 365 ' + endY + ', 500 ' + endY;
                    path.setAttribute('d', active ? d : '');
                    path.style.opacity = active ? '0.96' : '0';
                    path.style.strokeWidth = routing === 2 ? '2.2' : '2.7';
                    path.classList.toggle('flow-active', active);
                });

                const label = document.getElementById('routing-status-' + i);
                const bar = document.getElementById('routing-status-bar-' + i);
                if (label) label.textContent = routing === 0 ? 'L' : routing === 1 ? 'R' : routing === 2 ? 'L+R' : 'OFF';
                if (bar) {
                    bar.style.width = routing === 3 ? '0%' : routing === 2 ? '100%' : '62%';
                    bar.classList.toggle('inactive', routing === 3);
                    bar.classList.toggle('sum', routing === 2);
                }
            }
        }

        function applyRoutingPreset(mode, button) {
            const presets = {
                stereo: [0, 1, 3, 3],
                dual: [0, 1, 0, 1],
                sum: [2, 2, 2, 2],
                reset: [0, 1, 0, 1]
            };
            const values = presets[mode];
            if (!values || !globalState) return;
            for (let i = 1; i <= 4; i++) {
                if (!globalState[i]) continue;
                globalState[i].routing = values[i - 1];
                sendBLEData('OUT' + i + '_ROUTING,' + values[i - 1]);
            }
            document.querySelectorAll('#routing-quick-setup .routing-preset').forEach(item => item.classList.toggle('active', item === button));
            updateRoutingUI();
        }

        function toggleSaveMode() { saveMode = !saveMode; let btnSave = document.getElementById('btn-save'); if(saveMode) { btnSave.classList.add('saving'); btnSave.innerText = 'PILIH P1-P4'; } else { btnSave.classList.remove('saving'); btnSave.innerText = 'SAVE'; } }
        function handlePresetClick(presetNum) {
            if (document.getElementById('page-setting').classList.contains('active')) saveCurrentUI();
            if (document.getElementById('page-input-setting').classList.contains('active')) saveInputUI();
            if (saveMode) {
                localStorage.setItem('DLMS_PRESET_' + presetNum, JSON.stringify({ outs: globalState, ins: inputState }));
                alert('✅ Settingan disimpan ke P' + presetNum);
                toggleSaveMode();
                updatePresetButtons(presetNum);
                return;
            }
            const savedData = localStorage.getItem('DLMS_PRESET_' + presetNum);
            if (!savedData) { alert('⚠️ Belum ada data di P' + presetNum); return; }
            try {
                const parsed = JSON.parse(savedData);
                if (!parsed.outs || !parsed.ins) throw new Error('Format preset tidak valid');
                for (let i = 1; i <= 4; i++) {
                    const st = parsed.outs[i];
                    if (!st) throw new Error('Data OUT ' + i + ' tidak lengkap');
                    if (st.compOn === undefined) st.compOn = false;
                    if (st.compThresh === undefined) st.compThresh = -20;
                    if (st.compRatio === undefined) st.compRatio = 4;
                    if (st.compAtk === undefined) st.compAtk = 10;
                    if (st.compRel === undefined) st.compRel = 200;
                }
                globalState = parsed.outs;
                inputState = parsed.ins;
                loadStateToUI(currentOut);
                for (let i = 1; i <= 4; i++) sendOutputStateToDevice(i, globalState[i]);
                sendInputStateToDevice('L', inputState.L);
                sendInputStateToDevice('R', inputState.R);
                syncDashboardUI();
                updatePresetButtons(presetNum);
                alert('🔄 Settingan P' + presetNum + ' dimuat ke aplikasi dan perangkat!');
            } catch (error) {
                console.error('Gagal memuat preset:', error);
                alert('❌ Preset tidak valid: ' + error.message);
            }
        }
        function updatePresetButtons(activeNum) { for(let i=1; i<=4; i++) { const btn = document.getElementById('preset-btn-p' + i) || document.getElementById('btn-p' + i); if(btn) btn.classList.toggle('active', i === activeNum); } }
        
        // === TEST TONE / SIGNAL GENERATOR ===
let currentToneMode = 'off';
let currentToneFreq = 1000;
let currentToneVolume = -12;
function formatFreq(freq){return freq>=1000?(freq/1000).toFixed(freq%1000===0?0:1)+' kHz':freq+' Hz'}
function updateToneUIOff(){
    document.querySelectorAll('.tone-mode-btn').forEach(btn=>btn.classList.toggle('active',btn.id==='tone-off'));
    const icon=document.getElementById('tone-status-icon'), label=document.getElementById('tone-status-text'), freq=document.getElementById('tone-freq-display');
    if(icon){icon.innerText='🔇';icon.classList.remove('active');}
    if(label) label.innerText='OFF';
    if(freq) freq.innerText='—';
}
function setToneMode(mode){
    if(!['off','pink','sine'].includes(mode)) return;
    currentToneMode=mode;
    document.querySelectorAll('.tone-mode-btn').forEach(btn=>btn.classList.remove('active'));
    const selected=document.getElementById('tone-'+mode); if(selected) selected.classList.add('active');
    const icon=document.getElementById('tone-status-icon'), label=document.getElementById('tone-status-text'), freq=document.getElementById('tone-freq-display');
    if(!icon||!label||!freq) return;
    if(mode==='off'){icon.innerText='🔇';icon.classList.remove('active');label.innerText='OFF';freq.innerText='—';sendBLEData('SIG_GEN,0')}
    else if(mode==='pink'){icon.innerText='🌸';icon.classList.add('active');label.innerText='PINK NOISE';freq.innerText='Full Range';sendBLEData('SIG_GEN,1')}
    else{icon.innerText='〰️';icon.classList.add('active');label.innerText='SINE WAVE';freq.innerText=formatFreq(currentToneFreq);sendBLEData('SIG_GEN,2');sendBLEData('SIG_FREQ,'+currentToneFreq)}
    const card=document.getElementById('freq-selector-card');if(card){card.style.opacity=mode==='sine'?'1':'0.4';card.style.pointerEvents=mode==='sine'?'auto':'none'}
}
function setToneFreq(freq){
    currentToneFreq=Number(freq);
    document.querySelectorAll('.freq-btn').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.freq)===currentToneFreq));
    const display=document.getElementById('tone-freq-display');if(display&&currentToneMode==='sine')display.innerText=formatFreq(currentToneFreq);
    sendBLEData('SIG_FREQ,'+currentToneFreq);
}
function updateToneVolume(val){
    const n = Number(val);
    if (!Number.isFinite(n)) return;
    currentToneVolume = Math.max(-60, Math.min(0, n));
    const display=document.getElementById('tone-volume-val');
    if(display) display.innerText=currentToneVolume+' dB';
    // Dedicated generator level; does not modify MASTER.
    sendBLEData('TONE_LEVEL,'+currentToneVolume);
}
function initTestTonePage(){
    const slider=document.getElementById('tone-volume');
    if(slider) slider.value=String(currentToneVolume);
    const val=document.getElementById('tone-volume-val');if(val)val.innerText=currentToneVolume+' dB';
    // Jangan reset tone saat halaman dibuka lagi: cukup sinkronkan tampilan
    // dengan mode yang sedang aktif (tanpa mengirim perintah BLE).
    const mode = currentToneMode;
    document.querySelectorAll('.tone-mode-btn').forEach(btn => btn.classList.toggle('active', btn.id === 'tone-' + mode));
    document.querySelectorAll('.freq-btn').forEach(btn => btn.classList.toggle('active', Number(btn.dataset.freq) === currentToneFreq));
    const icon = document.getElementById('tone-status-icon'), label = document.getElementById('tone-status-text'), freq = document.getElementById('tone-freq-display');
    if (icon && label && freq) {
        if (mode === 'off') { icon.innerText = '🔇'; icon.classList.remove('active'); label.innerText = 'OFF'; freq.innerText = '—'; }
        else if (mode === 'pink') { icon.innerText = '🌸'; icon.classList.add('active'); label.innerText = 'PINK NOISE'; freq.innerText = 'Full Range'; }
        else { icon.innerText = '〰️'; icon.classList.add('active'); label.innerText = 'SINE WAVE'; freq.innerText = formatFreq(currentToneFreq); }
    }
    const card = document.getElementById('freq-selector-card');
    if (card) { card.style.opacity = mode === 'sine' ? '1' : '0.4'; card.style.pointerEvents = mode === 'sine' ? 'auto' : 'none'; }
}
function isSystemBLEConnected(){return isBLEConnected();}
function saveToNVS(){if(!isSystemBLEConnected()){showToast('⚠️ BLE belum terhubung!');return;}sendBLEData('SAVE_TO_NVS,1');showToast('Permintaan simpan dikirim ke ESP32…');}
function loadFromNVS(){if(!isSystemBLEConnected()){showToast('⚠️ BLE belum terhubung!');return;}sendBLEData('LOAD_FROM_NVS,1');showToast('Permintaan muat dikirim ke ESP32…');}

function renameDevice(){const el=document.getElementById('dash-title'),old=el.innerText,n=prompt('Nama perangkat baru:',old);if(n===null||!n.trim())return;const name=n.trim().substring(0,20);el.innerText=name;localStorage.setItem('DLMS_DEVICE_NAME',name);showToast('✅ Nama diubah: '+name);}
function resetFactory(){if(!confirm('Reset semua parameter output, input, dan master ke nilai default?'))return;if(!confirm('Yakin? Tindakan ini tidak dapat dibatalkan.'))return;for(let i=1;i<=4;i++){globalState[i]={hpfOn:false,hpfFreq:20,hpfSlope:24,lpfOn:false,lpfFreq:20000,lpfSlope:24,p1f:100,p1g:0,p2f:1000,p2g:0,p3f:5000,p3g:0,gain:0,delay:0,limitOn:false,limit:0,routing:2,isMute:false,phase180:false,compOn:false,compThresh:-20,compRatio:4,compAtk:10,compRel:200};sendOutputStateToDevice(i,globalState[i]);}inputState.L={gain:0,peqFreq:1000,peqGain:0};inputState.R={gain:0,peqFreq:1000,peqGain:0};sendInputStateToDevice('L',inputState.L);sendInputStateToDevice('R',inputState.R);const m=document.querySelector('#page-front input[type="range"][oninput*="MASTER,"]');if(m){m.value=0;m.dispatchEvent(new Event('input',{bubbles:true}));}syncDashboardUI();updateSystemInfo();showToast('Reset parameter selesai; NVS firmware tidak dihapus.');}
function updateSystemInfo(){
 const c=isSystemBLEConnected(),e=document.getElementById('sys-ble-status');
 if(e){e.innerText=c?'CONNECTED':'DISCONNECTED';e.className='sys-info-value '+(c?'connected':'disconnected');}
 const fw=document.getElementById('sys-fw-ver');
 if(fw)fw.innerText=detectedFirmwareVersion?(detectedFirmwareVersion+' (terdeteksi)'):(c?'Menunggu respons firmware':'Belum terhubung');
 const sr=document.getElementById('sys-sample-rate');
 if(sr)sr.innerText=detectedSampleRate?(detectedSampleRate/1000)+' kHz (terdeteksi)':'Belum terdeteksi';
 let n=0;for(let i=1;i<=4;i++)if(localStorage.getItem('DLMS_PRESET_'+i))n++;
 const p=document.getElementById('sys-preset-count');if(p)p.innerText=n+'/4 saved';
}
function refreshSystemPage(){updateSystemInfo();}

// === MONITOR PAGE ===
let monitorActive = false, scopeFrozen = false, clipCounter = 0, lastClipTime = 0;
let peakHoldValues = {inL:0,inR:0,out1:0,out2:0,out3:0,out4:0};
let currentLevels = {inL:0,inR:0,out1:0,out2:0,out3:0,out4:0};
let currentSpectrum = [0,0,0,0,0,0,0];
let currentOscData = new Array(50).fill(50), scopeCanvas, scopeCtx, scopeAnimFrame;
const METER_CHANNELS = ['inL','inR','out1','out2','out3','out4'];
const SEGMENTS_PER_METER = 14;
function initMonitor(){
    monitorActive=true;
    scopeCanvas=document.getElementById('scope-canvas');
    if(scopeCanvas){scopeCtx=scopeCanvas.getContext('2d');resizeScopeCanvas();}
    METER_CHANNELS.forEach(ch=>{
        const wrap=document.getElementById('meter-'+ch); if(!wrap)return;
        wrap.querySelectorAll('.meter-segment').forEach(el=>el.remove());
        for(let i=0;i<SEGMENTS_PER_METER;i++){const el=document.createElement('div');el.className='meter-segment';wrap.appendChild(el);}
    });
    const ble=document.getElementById('monitor-ble-status');
    if(ble){ble.textContent=isBLEConnected()?'ON':'OFF';ble.style.color=isBLEConnected()?'var(--neon-green)':'var(--neon-red)';}
    if(scopeAnimFrame)cancelAnimationFrame(scopeAnimFrame);
    renderMonitor();
}
function stopMonitor(){monitorActive=false;if(scopeAnimFrame){cancelAnimationFrame(scopeAnimFrame);scopeAnimFrame=null;}}
function resizeScopeCanvas(){if(!scopeCanvas)return;const rect=scopeCanvas.getBoundingClientRect();if(rect.width&&rect.height){scopeCanvas.width=Math.round(rect.width*devicePixelRatio);scopeCanvas.height=Math.round(rect.height*devicePixelRatio);scopeCtx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}}
function renderMonitor(){if(!monitorActive)return;drawMonitorScope();updatePeakHolds();updateRmsDisplay();scopeAnimFrame=requestAnimationFrame(renderMonitor);}
function drawMonitorScope(){
 if(!scopeCtx||!scopeCanvas)return;
 const w=scopeCanvas.clientWidth,h=scopeCanvas.clientHeight;if(!w||!h)return;
 scopeCtx.fillStyle=TH.m('#03060a');scopeCtx.fillRect(0,0,w,h);
 scopeCtx.strokeStyle=TH.m('#1a2a40');scopeCtx.lineWidth=.5;
 for(let i=1;i<4;i++){scopeCtx.beginPath();scopeCtx.moveTo(0,h*i/4);scopeCtx.lineTo(w,h*i/4);scopeCtx.stroke();}
 for(let i=1;i<6;i++){scopeCtx.beginPath();scopeCtx.moveTo(w*i/6,0);scopeCtx.lineTo(w*i/6,h);scopeCtx.stroke();}
 scopeCtx.strokeStyle=TH.m('#2a3a5a');scopeCtx.setLineDash([4,4]);scopeCtx.beginPath();scopeCtx.moveTo(0,h/2);scopeCtx.lineTo(w,h/2);scopeCtx.stroke();scopeCtx.setLineDash([]);
 const values=currentOscData,step=w/Math.max(1,values.length-1);
 // Firmware sends one OSC stream from input L. Do not draw a shifted duplicate as fake input R.
 scopeCtx.strokeStyle=TH.m('#00e5ff');scopeCtx.lineWidth=1.8;scopeCtx.shadowBlur=4;scopeCtx.shadowColor=TH.m('#00e5ff');scopeCtx.beginPath();
 values.forEach((v,i)=>{const y=((Math.max(0,Math.min(100,v)))/100)*h;if(i===0)scopeCtx.moveTo(0,y);else scopeCtx.lineTo(i*step,y);});
 scopeCtx.stroke();scopeCtx.shadowBlur=0;
}
function updatePeakHolds(){METER_CHANNELS.forEach(ch=>{const el=document.getElementById('peak-'+ch);if(!el)return;peakHoldValues[ch]=peakHoldValues[ch]>currentLevels[ch]?Math.max(currentLevels[ch],peakHoldValues[ch]-.25):currentLevels[ch];el.style.bottom=peakHoldValues[ch]+'%';});}
function updateMeterVisual(channel,rawLevel){
 if(!METER_CHANNELS.includes(channel))return;
 // Firmware LEVEL is dBFS + 60, not a 0..100 percentage.
 const code=Math.max(0,Math.min(60,Number(rawLevel)||0));
 const level=Math.round(code/60*100);
 currentLevels[channel]=level;
 const wrap=document.getElementById('meter-'+channel);
 if(wrap){
  const segs=wrap.querySelectorAll('.meter-segment'),count=Math.round(level/100*segs.length);
  segs.forEach((seg,i)=>{seg.className='meter-segment';if(i<count){const ratio=(i+1)/segs.length;seg.classList.add(ratio>.85?'peak':ratio>.65?'warn':'on');}});
 }
 const dbEl=document.getElementById('db-'+channel);
 if(dbEl)dbEl.textContent=code>0?(code-60).toFixed(0)+' dBFS':'-∞ dBFS';
 // Near full scale means within roughly 2 dB of 0 dBFS.
 if(code>=58){const now=Date.now();if(now-lastClipTime>500){clipCounter++;lastClipTime=now;const el=document.getElementById('clip-count');if(el){el.textContent=clipCounter;el.className='value clip-alert';setTimeout(()=>{if(el)el.className='value';},1000);}}}
}
function updateSpectrumMini(values){currentSpectrum=values;let peak=0;values.slice(0,7).forEach((v,i)=>{const bar=document.getElementById('sm-bar-'+i);if(bar){const p=Math.max(2,v);bar.style.height=p+'%';bar.style.background=p>85?'var(--neon-red)':p>65?'var(--neon-yellow)':p>40?'var(--neon-green)':'var(--neon-blue)';}peak=Math.max(peak,v);});const label=document.getElementById('spectrum-peak-label');if(label)label.textContent='PEAK: '+peak+'%';}
function updateOscData(values){if(!scopeFrozen&&values.length)currentOscData=values.slice();}
function updateRmsDisplay(){
 const el=document.getElementById('rms-display');if(!el)return;
 const l=currentLevels.inL||0,r=currentLevels.inR||0;
 if(l<=0&&r<=0){el.textContent='-∞ dBFS';return;}
 // Convert the two displayed RMS dBFS estimates to linear power before averaging.
 const dbL=l>0?(l/100*60-60):-60,dbR=r>0?(r/100*60-60):-60;
 const power=(Math.pow(10,dbL/10)+Math.pow(10,dbR/10))/2;
 const db=power>0?10*Math.log10(power):-Infinity;
 el.textContent=Number.isFinite(db)?db.toFixed(1)+' dBFS':'-∞ dBFS';
}
function toggleScopeFreeze(){scopeFrozen=!scopeFrozen;const btn=document.getElementById('scope-trigger');if(btn){btn.textContent=scopeFrozen?'❄ FROZEN':'▶ AUTO';btn.classList.toggle('frozen',scopeFrozen);}}
window.addEventListener('resize',()=>{if(monitorActive)resizeScopeCanvas();});

// === NOTES PAGE ===
let currentNoteTab = 'midhigh';
let notesData = { midhigh: '', low: '', sub: '', general: '' };
const NOTE_LABELS = { midhigh: 'MID-HIGH', low: 'LOW', sub: 'SUB', general: 'GENERAL' };

function loadNotesFromStorage() {
    try {
        const saved = localStorage.getItem('DLMS_NOTES');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                Object.keys(notesData).forEach(key => {
                    if (typeof parsed[key] === 'string') notesData[key] = parsed[key];
                });
            }
        }
    } catch (err) {
        console.warn('Gagal memuat NOTES dari localStorage:', err);
    }
}
function saveNotesToStorage() {
    const area = document.getElementById('notes-textarea');
    if (area) notesData[currentNoteTab] = area.value;
    try {
        localStorage.setItem('DLMS_NOTES', JSON.stringify(notesData));
        const status = document.getElementById('notes-status');
        if (status) status.textContent = '✓ Tersimpan di perangkat ini';
    } catch (err) {
        const status = document.getElementById('notes-status');
        if (status) status.textContent = 'Gagal menyimpan. Periksa ruang penyimpanan browser.';
    }
}
function initNotesPage() {
    // Muat data tersimpan tanpa menyalin textarea lama ke atas data yang baru dimuat.
    loadNotesFromStorage();
    if (!Object.prototype.hasOwnProperty.call(notesData, currentNoteTab)) {
        currentNoteTab = 'midhigh';
    }
    renderNoteTab(currentNoteTab);
}
function renderNoteTab(tab) {
    const area = document.getElementById('notes-textarea');
    document.querySelectorAll('.notes-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.note === tab);
    });
    const title = document.getElementById('notes-editor-title');
    if (title) title.textContent = (NOTE_LABELS[tab] || tab.toUpperCase()) + ' NOTES';
    if (area) area.value = notesData[tab] || '';
    const status = document.getElementById('notes-status');
    if (status) status.textContent = 'Catatan disimpan otomatis di perangkat ini.';
}
function switchNoteTab(tab) {
    if (!Object.prototype.hasOwnProperty.call(notesData, tab)) return;
    const area = document.getElementById('notes-textarea');
    if (area && currentNoteTab) notesData[currentNoteTab] = area.value;
    currentNoteTab = tab;
    renderNoteTab(tab);
}
function updateCurrentNote(value) {
    notesData[currentNoteTab] = value;
    saveNotesToStorage();
}
function clearCurrentNote() {
    if (!confirm('Hapus semua catatan pada kategori ' + (NOTE_LABELS[currentNoteTab] || currentNoteTab) + '?')) return;
    notesData[currentNoteTab] = '';
    const area = document.getElementById('notes-textarea');
    if (area) area.value = '';
    saveNotesToStorage();
}
function exportNotes() {
    // Pastikan isi editor terakhir ikut diekspor, meskipun tombol ditekan sebelum blur.
    const area = document.getElementById('notes-textarea');
    if (area) notesData[currentNoteTab] = area.value;
    saveNotesToStorage();

    const exportedAt = new Date();
    const dateLabel = exportedAt.toLocaleString('id-ID');
    const sections = Object.keys(notesData).map(key =>
        '=== ' + NOTE_LABELS[key] + ' ===\n' + (notesData[key] || '').trim()
    );
    const hasNotes = Object.values(notesData).some(value => String(value || '').trim().length > 0);
    if (!hasNotes) {
        const status = document.getElementById('notes-status');
        if (status) status.textContent = 'Belum ada catatan untuk diekspor.';
        return;
    }

    // BOM membantu aplikasi teks di Android/Windows membaca UTF-8 dengan benar.
    const textContent = '\uFEFFDLMS CUSTOM - CATATAN TUNING\nDiekspor: ' + dateLabel +
        '\n\n' + sections.join('\n\n') + '\n';
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'DLMS-notes.txt';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();

    // Jangan revoke URL pada frame yang sama; beberapa Android WebView belum sempat membacanya.
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    const status = document.getElementById('notes-status');
    if (status) status.textContent = '✓ Ekspor dimulai: DLMS-notes.txt';
}

function showPage(pageId) {
            const page = document.getElementById(pageId);
            if (!page || !page.classList.contains('page')) {
                console.error('[DLMS] Halaman tidak ditemukan:', pageId);
                return;
            }

            const currentPage = document.querySelector('.page.active');
            try {
                // Test tone TIDAK dimatikan saat pindah halaman, agar meter/osiloskop
                // di dashboard bisa dilihat selagi tone menyala. Beri pengingat saja.
                if (currentPage && currentPage.id === 'page-test-tone' &&
                    pageId !== 'page-test-tone' && currentToneMode !== 'off') {
                    showToast('🔊 Test tone masih AKTIF. Buka TEST TONE lalu tekan OFF untuk mematikan.');
                }
            } catch (err) {
                console.error('[DLMS] Gagal menghentikan test tone:', err);
            }

            // Set display secara eksplisit agar navigasi tetap tampil pada Android WebView.
            document.querySelectorAll('.page').forEach(p => {
                p.classList.remove('active');
                p.style.display = 'none';
            });
            page.classList.add('active');
            page.style.display = 'flex';
            page.style.flexDirection = 'column';
            page.style.height = '100%';
            page.style.minHeight = '0';

            rtaPageActive = (pageId === 'page-rta');
            try {
                if (pageId !== 'page-rta' && rtaActive) toggleRTA();
                if (pageId === 'page-front') syncDashboardUI();
                if (pageId === 'page-routing') updateRoutingUI();
                if (pageId === 'page-quick') requestAnimationFrame(() => {
                    try { buildMixer(); } catch (err) { console.error('[DLMS] Mixer:', err); }
                });
                if (pageId === 'page-presets') refreshEffectsPage();
                if (pageId === 'page-test-tone') initTestTonePage();
                if (pageId === 'page-system') refreshSystemPage();
                if (pageId !== 'page-monitor' && monitorActive) stopMonitor();
                if (pageId === 'page-monitor') setTimeout(() => {
                    try { initMonitor(); } catch (err) { console.error('[DLMS] Monitor:', err); }
                }, 100);
                if (pageId === 'page-notes') initNotesPage();
                if (pageId === 'page-spectrum') setTimeout(() => {
                    try { initSpectrum(); } catch (err) { console.error('[DLMS] Spectrum:', err); }
                }, 100);
                if (pageId !== 'page-spectrum') stopSpectrum();
            } catch (err) {
                // Jangan biarkan kegagalan inisialisasi mengosongkan seluruh halaman.
                console.error('[DLMS] Inisialisasi halaman gagal:', pageId, err);
            }
        }

// === MIXER CHANNEL STRIP BUILDER ===
const CHANNEL_CONFIG = [
    { id:1, name:'OUT 1', color:'var(--color-out1)', glow:TH.m('rgba(0,229,255,0.4)'), meterKey:'out1' },
    { id:2, name:'OUT 2', color:'var(--color-out2)', glow:'rgba(255,145,0,0.4)', meterKey:'out2' },
    { id:3, name:'OUT 3', color:'var(--color-out3)', glow:'rgba(0,255,136,0.4)', meterKey:'out3' },
    { id:4, name:'OUT 4', color:'var(--color-out4)', glow:'rgba(255,0,51,0.4)', meterKey:'out4' }
];

function buildMixer() {
    const container = document.getElementById('mixer-container');
    if (!container) return;
    container.innerHTML = '';
    CHANNEL_CONFIG.forEach(ch => {
        const st = globalState[ch.id];
        if (!st) return;
        const strip = document.createElement('div');
        strip.className = 'channel-strip' + (st.isMute ? ' muted' : '');
        strip.style.setProperty('--channel-color', ch.color);
        strip.style.setProperty('--channel-glow', ch.glow);
        strip.dataset.channel = ch.id;
        const knobPercent = Math.max(0, Math.min(100, ((Number(st.gain) + 60) / 72) * 100));
        const knobAngle = -135 + (knobPercent / 100) * 270;
        strip.innerHTML = `
            <div class="channel-header">${ch.name}</div>
            <div class="knob-wrapper">
                <div class="knob-label">GAIN</div>
                <div class="knob" data-knob="${ch.id}" style="--knob-fill:${knobPercent}%;--knob-angle:${knobAngle}deg;" role="slider" aria-label="${ch.name} gain" tabindex="0"></div>
                <div class="knob-value" id="knob-val-${ch.id}">${Number(st.gain).toFixed(1)}</div>
            </div>
            <div class="fader-meter-area">
                <div class="led-meter-vertical" id="meter-${ch.id}">${Array.from({length:12},()=>'<div class="led"></div>').join('')}</div>
                <div class="fader-track" data-fader="${ch.id}" role="slider" aria-label="${ch.name} fader" tabindex="0">
                    <div class="fader-thumb" id="thumb-${ch.id}"></div>
                </div>
            </div>
            <div class="db-display" id="db-${ch.id}">${Number(st.gain).toFixed(1)} dB</div>
            <div class="strip-buttons">
                <button class="strip-btn mute-btn ${st.isMute?'active':''}" id="mute-btn-${ch.id}" onclick="toggleStripMute(${ch.id})" aria-pressed="${!!st.isMute}">MUTE</button>
                <button class="strip-btn phase-btn ${st.phase180?'active':''}" id="phase-btn-${ch.id}" onclick="toggleStripPhase(${ch.id})" aria-pressed="${!!st.phase180}">${st.phase180?'180°':'Ø'}</button>
            </div>`;
        container.appendChild(strip);
    });
    container.querySelectorAll('.fader-track').forEach(attachFaderDrag);
    container.querySelectorAll('.knob').forEach(attachKnobDrag);
    CHANNEL_CONFIG.forEach(ch => updateFaderPosition(ch.id));
}

function updateFaderPosition(chId) {
    const track=document.querySelector('.fader-track[data-fader="'+chId+'"]');
    const thumb=document.getElementById('thumb-'+chId);
    if(!track||!thumb||!globalState[chId]) return;
    const gain=Math.max(-60,Math.min(12,Number(globalState[chId].gain)||0));
    const percent=(gain+60)/72;
    const usable=Math.max(0,track.clientHeight-thumb.offsetHeight);
    thumb.style.top=(usable*(1-percent))+'px';
}

function updateKnobVisual(chId) {
    const knob=document.querySelector('.knob[data-knob="'+chId+'"]');
    if(!knob||!globalState[chId]) return;
    const gain=Math.max(-60,Math.min(12,Number(globalState[chId].gain)||0));
    const percent=((gain+60)/72)*100;
    knob.style.setProperty('--knob-fill',percent+'%');
    knob.style.setProperty('--knob-angle',(-135+(percent/100)*270)+'deg');
    const val=document.getElementById('knob-val-'+chId);
    if(val) val.innerText=gain.toFixed(1);
}

function updateDbDisplay(chId) {
    const el=document.getElementById('db-'+chId);
    if(el) el.innerText=Number(globalState[chId].gain).toFixed(1)+' dB';
    const slider=document.getElementById('dash-vol-'+chId);
    if(slider) slider.value=globalState[chId].gain;
    const label=document.getElementById('val-o'+chId);
    if(label) label.innerText=Number(globalState[chId].gain).toFixed(1)+' dB';
}

function setChannelGain(chId,gain) {
    if(!globalState[chId]) return;
    gain=Math.round(Math.max(-60,Math.min(12,Number(gain)||0))*10)/10;
    globalState[chId].gain=gain;
    sendBLEData('OUT'+chId+'_GAIN,'+gain);
    updateFaderPosition(chId);
    updateKnobVisual(chId);
    updateDbDisplay(chId);
    if(isLinked) applyGlobalLink(chId);
}

function attachFaderDrag(track) {
    const chId=Number(track.dataset.fader);
    let pointerId=null;
    const move=e=>{
        const rect=track.getBoundingClientRect();
        const thumbHeight=14;
        const usable=Math.max(1,rect.height-thumbHeight);
        const percent=Math.max(0,Math.min(1,1-((e.clientY-rect.top-thumbHeight/2)/usable)));
        setChannelGain(chId,-60+percent*72);
    };
    track.addEventListener('pointerdown',e=>{
        e.preventDefault();
        pointerId=e.pointerId;
        track.setPointerCapture(pointerId);
        move(e);
    });
    track.addEventListener('pointermove',e=>{if(pointerId===e.pointerId) move(e);});
    const end=e=>{if(pointerId===e.pointerId) pointerId=null;};
    track.addEventListener('pointerup',end);
    track.addEventListener('pointercancel',end);
    track.addEventListener('keydown',e=>{
        if(e.key==='ArrowUp'||e.key==='ArrowRight'){e.preventDefault();setChannelGain(chId,globalState[chId].gain+1);}
        if(e.key==='ArrowDown'||e.key==='ArrowLeft'){e.preventDefault();setChannelGain(chId,globalState[chId].gain-1);}
    });
}

function attachKnobDrag(knob) {
    const chId=Number(knob.dataset.knob);
    let startY=0,startGain=0,pointerId=null;
    knob.addEventListener('pointerdown',e=>{
        e.preventDefault();pointerId=e.pointerId;startY=e.clientY;startGain=Number(globalState[chId].gain);
        knob.setPointerCapture(pointerId);
    });
    knob.addEventListener('pointermove',e=>{
        if(pointerId!==e.pointerId)return;
        setChannelGain(chId,startGain+(startY-e.clientY)*0.3);
    });
    const end=e=>{if(pointerId===e.pointerId)pointerId=null;};
    knob.addEventListener('pointerup',end);
    knob.addEventListener('pointercancel',end);
    knob.addEventListener('keydown',e=>{
        if(e.key==='ArrowUp'||e.key==='ArrowRight'){e.preventDefault();setChannelGain(chId,globalState[chId].gain+1);}
        if(e.key==='ArrowDown'||e.key==='ArrowLeft'){e.preventDefault();setChannelGain(chId,globalState[chId].gain-1);}
    });
}

function toggleStripMute(chId) {
    const btn=document.getElementById('mute-btn-'+chId);
    const strip=(btn && btn.closest('.channel-strip'));
    if(!btn||!strip||!globalState[chId])return;
    globalState[chId].isMute=!globalState[chId].isMute;
    btn.classList.toggle('active',globalState[chId].isMute);
    btn.setAttribute('aria-pressed',String(globalState[chId].isMute));
    strip.classList.toggle('muted',globalState[chId].isMute);
    sendBLEData('OUT'+chId+'_MUTE,'+(globalState[chId].isMute?1:0));
    syncDashboardUI();
}

function toggleStripPhase(chId) {
    const btn=document.getElementById('phase-btn-'+chId);
    if(!btn||!globalState[chId])return;
    globalState[chId].phase180=!globalState[chId].phase180;
    btn.classList.toggle('active',globalState[chId].phase180);
    btn.innerText=globalState[chId].phase180?'180°':'Ø';
    btn.setAttribute('aria-pressed',String(globalState[chId].phase180));
    sendBLEData('OUT'+chId+'_PHASE,'+(globalState[chId].phase180?1:0));
    syncDashboardUI();
}

function updateStripMeter(chId,level) {
    const meter=document.getElementById('meter-'+chId);
    if(!meter)return;
    level=Math.max(0,Math.min(100,Number(level)||0));
    const leds=meter.querySelectorAll('.led');
    const activeCount=Math.round((level/100)*leds.length);
    leds.forEach((led,i)=>{
        led.className='led';
        if(i<activeCount){
            if(i>=leds.length-1)led.classList.add('peak');
            else if(i>=leds.length-3)led.classList.add('warn');
            else led.classList.add('on');
        }
    });
}

// === QUICK SCENES DATA ===
const SCENE_PRESETS = {
 flat:{name:'FLAT',outs:{1:{p1g:0,p2g:0,p3g:0,gain:0},2:{p1g:0,p2g:0,p3g:0,gain:0},3:{p1g:0,p2g:0,p3g:0,gain:0},4:{p1g:0,p2g:0,p3g:0,gain:0}}},
 bass:{name:'BASS BOOST',outs:{1:{p1g:3,p2g:0,p3g:0,gain:0},2:{p1g:3,p2g:0,p3g:0,gain:0},3:{p1g:5,p2g:0,p3g:0,gain:2},4:{p1g:6,p2g:0,p3g:0,gain:3}}},
 vocal:{name:'VOCAL',outs:{1:{p1g:-2,p2g:4,p3g:2,gain:1},2:{p1g:-2,p2g:4,p3g:2,gain:1},3:{p1g:0,p2g:2,p3g:0,gain:0},4:{p1g:-3,p2g:0,p3g:0,gain:-2}}},
 rock:{name:'ROCK',outs:{1:{p1g:2,p2g:-1,p3g:3,gain:1},2:{p1g:2,p2g:-1,p3g:3,gain:1},3:{p1g:4,p2g:0,p3g:2,gain:2},4:{p1g:5,p2g:0,p3g:0,gain:2}}},
 electronic:{name:'ELECTRONIC',outs:{1:{p1g:-3,p2g:0,p3g:4,gain:0},2:{p1g:-3,p2g:0,p3g:4,gain:0},3:{p1g:3,p2g:-2,p3g:0,gain:1},4:{p1g:6,p2g:0,p3g:-3,gain:3}}},
 acoustic:{name:'ACOUSTIC',outs:{1:{p1g:-1,p2g:2,p3g:1,gain:0},2:{p1g:-1,p2g:2,p3g:1,gain:0},3:{p1g:0,p2g:1,p3g:0,gain:0},4:{p1g:-2,p2g:0,p3g:0,gain:-1}}}
};
let activeScene = null;
let activeUserPreset = null;
let allEffectsBypassed = false;

function loadPreset(num) {
 if(!Number.isInteger(num)||num<1||num>4)return;
 // Gunakan loader bawaan agar migrasi field dan pengiriman BLE tetap konsisten.
 handlePresetClick(num);
 const saved=localStorage.getItem('DLMS_PRESET_'+num);
 if(!saved)return;
 try {
  const parsed=JSON.parse(saved);
  if(parsed.outs&&parsed.ins){
   activeUserPreset=num; activeScene=null;
   document.querySelectorAll('.scene-card').forEach(c=>c.classList.remove('active'));
   document.querySelectorAll('.preset-large-btn').forEach(b=>b.classList.toggle('active',b.id==='preset-btn-p'+num || b.id==='btn-p'+num));
   if(typeof buildMixer==='function')buildMixer();
  }
 } catch(e) { /* handlePresetClick menampilkan pesan jika data tidak valid */ }
}

function toggleAllBypass() {
 allEffectsBypassed=!allEffectsBypassed;
 const btn=document.getElementById('bypass-all-btn');
 if(btn){btn.classList.toggle('active',allEffectsBypassed);btn.innerText=allEffectsBypassed?'⚡ BYPASS AKTIF - TAP UNTUK NORMAL':'⚡ BYPASS ALL EFFECTS';}
 // Samakan tombol bypass lama jika masih ada di bagian UI lain.
 document.querySelectorAll('.preset-btn.bypass').forEach(b=>{b.classList.toggle('active',allEffectsBypassed);});
 sendBLEData('ALL_BYPASS,'+(allEffectsBypassed?1:0));
 showToast(allEffectsBypassed?'⚡ Bypass aktif':'🔊 Mode normal');
}

function refreshEffectsPage() {
 document.querySelectorAll('.scene-card').forEach(c=>c.classList.toggle('active',c.dataset.scene===activeScene));
 document.querySelectorAll('.preset-large-btn').forEach(b=>b.classList.toggle('active',b.id==='preset-btn-p'+activeUserPreset || b.id==='btn-p'+activeUserPreset));
 const btn=document.getElementById('bypass-all-btn');
 if(btn){btn.classList.toggle('active',allEffectsBypassed);btn.innerText=allEffectsBypassed?'⚡ BYPASS AKTIF - TAP UNTUK NORMAL':'⚡ BYPASS ALL EFFECTS';}
}

function showToast(msg) {
 let toast=document.getElementById('toast-msg');
 if(!toast){
  toast=document.createElement('div');toast.id='toast-msg';
  toast.style.cssText='position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:var(--panel-bg);color:var(--neon-green);border:1px solid var(--neon-green);padding:10px 20px;border-radius:20px;font-size:11px;font-weight:bold;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.5);opacity:0;transition:opacity .3s;pointer-events:none;max-width:90vw;text-align:center;';
  document.body.appendChild(toast);
 }
 toast.innerText=msg;toast.style.opacity='1';
 clearTimeout(window._toastTimer);
 window._toastTimer=setTimeout(()=>{toast.style.opacity='0';},2000);
}

        window.onload = () => {
            loadStateToUI(1);
            loadInputUI('L');
            syncDashboardUI();
            const savedName = localStorage.getItem('DLMS_DEVICE_NAME');
            if (savedName) document.getElementById('dash-title').innerText = savedName;
            buildMixer();
        };

      const isNativeCapacitor = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
      if ('serviceWorker' in navigator && !isNativeCapacitor) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
            .then(reg => { reg.update().catch(() => {}); console.log('✅ Service Worker terdaftar / diperbarui'); })
            .catch(err => console.log('❌ Gagal daftar SW:', err));
        });
      }

    // === RTA PAGE VARIABLES ===
    let rtaAudioContext, rtaAnalyser, rtaMicrophone, rtaFrequencyDataArray, rtaTimeDataArray, rtaStream;
    let rtaActive = false;
    let rtaSmoothing = 0.8;
    let rtaSensitivity = 5; // 1 = less sensitive, 10 = more sensitive
    let rtaPeakHold = new Array(16).fill(0);
    let rtaPageActive = false;

    // 16 band logaritmik dari frekuensi aktual, bukan indeks FFT yang diasumsikan.
    // Batas bin dihitung ulang dari sample rate dan ukuran FFT perangkat.
    function buildRTABands(sampleRate, fftSize, bandCount = 16) {
        const nyquist = sampleRate / 2;
        const minHz = 31.5;
        const maxHz = Math.min(16000, nyquist * 0.95);
        const binHz = sampleRate / fftSize;
        const edges = [];
        for (let i = 0; i <= bandCount; i++) {
            edges.push(minHz * Math.pow(maxHz / minHz, i / bandCount));
        }
        return Array.from({ length: bandCount }, (_, i) => {
            let start = Math.max(0, Math.floor(edges[i] / binHz));
            let end = Math.min(fftSize / 2, Math.max(start + 1, Math.ceil(edges[i + 1] / binHz)));
            // Untuk band di bawah resolusi FFT, tetap ambil bin terdekat.
            if (start >= fftSize / 2) start = fftSize / 2 - 1;
            if (end <= start) end = start + 1;
            return [start, Math.min(fftSize / 2, end)];
        });
    }

    let rtaBands = [];

    function openRTAPage() {
        // Gunakan satu jalur navigasi agar display inline dan status halaman konsisten.
        showPage('page-rta');
    }

    function closeRTAPage() {
        rtaPageActive = false;
        // Auto-stop RTA saat keluar halaman
        if (rtaActive) toggleRTA();
        showPage('page-front');
    }

    function updateRTASmoothing(val) {
        rtaSmoothing = val / 100;
        document.getElementById('rta-smooth-val').innerText = val + '%';
        if (rtaAnalyser) rtaAnalyser.smoothingTimeConstant = rtaSmoothing;
    }

    function updateRTASensitivity(val) {
        rtaSensitivity = Math.max(1, Math.min(10, Number(val) || 5));
        const label = document.getElementById('rta-sensitivity-val');
        if (label) label.innerText = rtaSensitivity + '/10';
    }

    async function toggleRTA() {
        const btn = document.getElementById('rta-toggle-btn');
        const status = document.getElementById('rta-status');
        
        if (!rtaActive) {
            try {
                status.innerText = "⏳ Memeriksa izin mikrofon...";
                if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
                    throw new Error('Akses mikrofon tidak tersedia di WebView ini. Perbarui Android System WebView/Chrome.');
                }

                const cap = window.Capacitor;
                const nativePlatform = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
                if (nativePlatform) {
                    const permissionPlugin = window.DLMSMicrophonePermission;
                    if (!permissionPlugin || typeof permissionPlugin.request !== 'function') {
                        throw new Error('Jembatan izin mikrofon native tidak tersedia. Instal ulang APK terbaru.');
                    }
                    const permission = await permissionPlugin.request();
                    if (!permission || permission.granted !== true) {
                        throw new Error('Izin mikrofon ditolak Android. Buka Pengaturan > Aplikasi > DLMS Mini > Izin > Mikrofon, lalu pilih Izinkan.');
                    }
                }

                status.innerText = "⏳ Membuka mikrofon...";
                rtaStream = await navigator.mediaDevices.getUserMedia({
                    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
                });
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioContextClass) throw new Error('AudioContext tidak didukung perangkat ini.');
                rtaAudioContext = new AudioContextClass();
                if (rtaAudioContext.state === 'suspended') await rtaAudioContext.resume();
                rtaAnalyser = rtaAudioContext.createAnalyser();
                rtaAnalyser.fftSize = 4096;
                rtaAnalyser.smoothingTimeConstant = rtaSmoothing;
                
                rtaMicrophone = rtaAudioContext.createMediaStreamSource(rtaStream);
                rtaMicrophone.connect(rtaAnalyser);
                
                rtaFrequencyDataArray = new Float32Array(rtaAnalyser.frequencyBinCount);
                rtaTimeDataArray = new Float32Array(rtaAnalyser.fftSize);
                rtaBands = buildRTABands(rtaAudioContext.sampleRate, rtaAnalyser.fftSize, 16);
                rtaPeakHold = new Array(16).fill(0);
                
                rtaActive = true;
                btn.innerText = "🛑 STOP";
                btn.classList.add('active');
                status.innerText = "🎤 RTA Aktif - Arahkan mic ke speaker";
                
                updateRTA16Band();
            } catch (err) {
                console.error('RTA microphone error:', err);
                const reason = err && err.name ? err.name + ': ' : '';
                const detail = (err && err.message) ? err.message : 'Kesalahan tidak diketahui';
                status.innerText = "❌ " + reason + detail;
                alert("RTA gagal mengakses mikrofon.\n" + reason + detail);
                if (rtaStream) {
                    rtaStream.getTracks().forEach(track => track.stop());
                    rtaStream = null;
                }
                if (rtaAudioContext) {
                    try { await rtaAudioContext.close(); } catch (_) {}
                    rtaAudioContext = null;
                }
                rtaAnalyser = null;
                rtaMicrophone = null;
            }
        } else {
            rtaActive = false;
            if (rtaMicrophone) {
                try { rtaMicrophone.disconnect(); } catch (_) {}
                rtaMicrophone = null;
            }
            if (rtaStream) {
                rtaStream.getTracks().forEach(track => track.stop());
                rtaStream = null;
            }
            if (rtaAudioContext) {
                try { await rtaAudioContext.close(); } catch (_) {}
                rtaAudioContext = null;
            }
            rtaAnalyser = null;
            btn.innerText = "🎤 MULAI";
            btn.classList.remove('active');
            status.innerText = "Tekan MULAI untuk aktifkan mikrofon HP";
            
            // Reset semua bar
            for(let i=0; i<16; i++) {
                let bar = document.getElementById('rta-bar-'+i);
                if(bar) bar.style.height = '0%';
            }
            document.getElementById('rta-peak-db').innerText = '-∞ dB';
            document.getElementById('rta-rms-db').innerText = '-∞ dB';
        }
    }

    function updateRTA16Band() {
    if (!rtaActive || !rtaPageActive || !rtaAnalyser) return;
    requestAnimationFrame(updateRTA16Band);

    // Use dB frequency data for spectrum bars and time-domain samples for real RMS/peak.
    rtaAnalyser.getFloatFrequencyData(rtaFrequencyDataArray);
    rtaAnalyser.getFloatTimeDomainData(rtaTimeDataArray);

    let sumSquares = 0, peakAbs = 0;
    for (let i = 0; i < rtaTimeDataArray.length; i++) {
        const sample = rtaTimeDataArray[i];
        sumSquares += sample * sample;
        peakAbs = Math.max(peakAbs, Math.abs(sample));
    }
    const rms = Math.sqrt(sumSquares / Math.max(1, rtaTimeDataArray.length));
    const rmsDb = rms > 0.000001 ? 20 * Math.log10(rms) : -Infinity;
    const peakDb = peakAbs > 0.000001 ? 20 * Math.log10(peakAbs) : -Infinity;
    const rmsEl = document.getElementById('rta-rms-db');
    const peakEl = document.getElementById('rta-peak-db');
    if (rmsEl) rmsEl.textContent = Number.isFinite(rmsDb) ? rmsDb.toFixed(1) + ' dBFS' : '-∞ dBFS';
    if (peakEl) peakEl.textContent = Number.isFinite(peakDb) ? peakDb.toFixed(1) + ' dBFS' : '-∞ dBFS';

    for (let i = 0; i < 16; i++) {
        let sumDb = 0, count = 0;
        for (let j = rtaBands[i][0]; j < rtaBands[i][1] && j < rtaFrequencyDataArray.length; j++) {
            const value = rtaFrequencyDataArray[j];
            if (Number.isFinite(value) && value > -120) { sumDb += value; count++; }
        }
        const avgDb = count ? sumDb / count : -120;
        // Sensitivity changes only the visualization; it does not change mic gain or displayed dBFS.
        const displayDb = avgDb + ((rtaSensitivity - 5) * 2);
        const noiseGateDb = -90 + ((10 - rtaSensitivity) * 1.5);
        const percent = displayDb < noiseGateDb ? 0 : Math.max(0, Math.min(100, ((displayDb + 90) / 60) * 100));

        if (percent > rtaPeakHold[i]) rtaPeakHold[i] = percent;
        else rtaPeakHold[i] = Math.max(0, rtaPeakHold[i] - 0.5);

        const bar = document.getElementById('rta-bar-' + i);
        if (bar) {
            bar.style.height = Math.max(0, Math.min(100, percent)) + '%';
            if (i < 4) bar.style.background = 'var(--neon-blue)';
            else if (i < 8) bar.style.background = 'var(--neon-green)';
            else if (i < 12) bar.style.background = 'var(--neon-yellow)';
            else bar.style.background = 'var(--neon-red)';
        }
    }
}

    // Mode simulasi: analisis AI berjalan tanpa mengirim perintah ke perangkat.
    let aiAudioSimulationMode = false;

    // === FITUR AI AUDIO ASSISTANT (RULE-BASED OFFLINE) ===
    // Menggunakan data monitor yang benar-benar tersedia: currentSpectrum/currentLevels.

/* === SPECTRUM 4-OUT ENGINE === */
let specCanvas=null,specCtx=null,specAnimFrame=null,specFrozen=false,specSimMode=false,specSmoothing=.7,simTime=0;
const SPEC_COLORS={get 1(){return TH.oc(1)},get 2(){return TH.oc(2)},get 3(){return TH.oc(3)},get 4(){return TH.oc(4)}};
const SPEC_FREQS=[60,150,400,1000,2400,6000,15000],SPEC_DB_MIN=-60,SPEC_DB_MAX=10;
let specData={1:Array(7).fill(0),2:Array(7).fill(0),3:Array(7).fill(0),4:Array(7).fill(0)},specSmoothData={1:Array(7).fill(0),2:Array(7).fill(0),3:Array(7).fill(0),4:Array(7).fill(0)},specPeak={1:Array(7).fill(0),2:Array(7).fill(0),3:Array(7).fill(0),4:Array(7).fill(0)},specVisible={1:true,2:true,3:true,4:true};
function initSpectrum(){specCanvas=document.getElementById('spectrumCanvas');if(!specCanvas)return;specCtx=specCanvas.getContext('2d');resizeSpecCanvas();if(!specCanvas.dataset.resizeBound){window.addEventListener('resize',resizeSpecCanvas);specCanvas.dataset.resizeBound='1';}if(specAnimFrame)cancelAnimationFrame(specAnimFrame);const b=document.getElementById('spec-sim-btn');if(b)b.classList.toggle('active',specSimMode);renderSpectrumLoop();}
function resizeSpecCanvas(){if(!specCanvas)return;const r=specCanvas.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;const d=window.devicePixelRatio||1;specCanvas.width=Math.round(r.width*d);specCanvas.height=Math.round(r.height*d);specCanvas.style.width=r.width+'px';specCanvas.style.height=r.height+'px';specCtx.setTransform(d,0,0,d,0,0);}
function stopSpectrum(){if(specAnimFrame)cancelAnimationFrame(specAnimFrame);specAnimFrame=null;specCanvas=null;specCtx=null;}
function renderSpectrumLoop(){if(!specCtx||!(function(){var e=document.getElementById('page-spectrum');return !!(e&&e.classList.contains('active'));})()){specAnimFrame=null;return;}if(specSimMode&&!specFrozen)generateSimData();else if(!specSimMode&&!isBLEConnected()){for(let c=1;c<=4;c++)specData[c]=Array(7).fill(0);}if(!specFrozen)for(let ch=1;ch<=4;ch++)for(let i=0;i<7;i++)specSmoothData[ch][i]=specSmoothData[ch][i]*specSmoothing+specData[ch][i]*(1-specSmoothing);drawSpectrum();const ble=document.getElementById('spec-ble');if(ble){ble.innerText=typeof isBLEConnected()!=='undefined'&&isBLEConnected()?'ON':'OFF';ble.style.color=typeof isBLEConnected()!=='undefined'&&isBLEConnected()?'var(--neon-green)':'var(--neon-red)';}specAnimFrame=requestAnimationFrame(renderSpectrumLoop);}
function generateSimData(){simTime+=.02;specData[1]=[10+Math.sin(simTime)*5,25+Math.sin(simTime*1.3)*10,50+Math.sin(simTime*.8)*15,70+Math.sin(simTime*1.1)*10,65+Math.sin(simTime*.9)*12,55+Math.sin(simTime*1.5)*15,30+Math.sin(simTime*2)*10];specData[2]=specData[1].map((v,i)=>Math.max(0,v+Math.sin(simTime*.7+i)*8));specData[3]=[40+Math.sin(simTime*1.2)*15,75+Math.sin(simTime*.9)*12,60+Math.sin(simTime*1.4)*10,20+Math.sin(simTime)*8,10+Math.sin(simTime*.8)*5,5,0];specData[4]=[80+Math.sin(simTime*.6)*15,70+Math.sin(simTime*.8)*12,30+Math.sin(simTime*1.1)*10,5,0,0,0];for(let ch=1;ch<=4;ch++)specData[ch]=specData[ch].map(v=>Math.max(0,Math.min(100,v)));}
function freqToX(f,w,p){return p+(Math.log10(f)-Math.log10(20))/(Math.log10(20000)-Math.log10(20))*(w-p-10);}

function updateSpecStats(){let p=0,s=0,n=0;for(let ch=1;ch<=4;ch++)if(specVisible[ch])specSmoothData[ch].forEach(v=>{p=Math.max(p,v);s+=v*v;n++;});const db=v=>v>0?(SPEC_DB_MIN+v/100*(SPEC_DB_MAX-SPEC_DB_MIN)).toFixed(1):'-∞';const pe=document.getElementById('spec-peak'),re=document.getElementById('spec-rms');if(pe)pe.innerText=db(p)+' dB';if(re)re.innerText=db(n?Math.sqrt(s/n):0)+' dB';}
function toggleSpectrumFreeze(){specFrozen=!specFrozen;const b=document.getElementById('spec-freeze-btn');if(b){b.innerText=specFrozen?'▶ RESUME':'❄ FREEZE';b.classList.toggle('active',specFrozen);}}
function toggleSpectrumSim(){specSimMode=!specSimMode;const b=document.getElementById('spec-sim-btn');if(b)b.classList.toggle('active',specSimMode);if(typeof showToast==='function')showToast(specSimMode?'🧪 Mode Simulasi AKTIF':'📡 Mode Data Real ESP32');}
function toggleSpecChannel(ch){specVisible[ch]=!specVisible[ch];const e=document.querySelector('.legend-item[data-ch="'+ch+'"]');if(e)e.classList.toggle('hidden',!specVisible[ch]);}
function updateSpecSmooth(v){specSmoothing=Math.max(0,Math.min(95,Number(v)))/100;const e=document.getElementById('spec-smooth-val');if(e)e.innerText=v+'%';}
function aiSpectrumAnalysis(){const panel=document.getElementById('spec-ai-panel'),out=document.getElementById('spec-ai-content');if(!panel||!out)return;panel.classList.add('show');let report='',issues=0;for(let ch=1;ch<=4;ch++){if(!specVisible[ch])continue;const d=specSmoothData[ch],name=['Mid-High R','Mid-High L','Low','Sub'][ch-1],color=SPEC_COLORS[ch].stroke;if(d.some(v=>v>95)){report+='<div style="color:'+color+'">🚨 OUT '+ch+' ('+name+'): CLIPPING — turunkan gain.</div>';issues++;}if((ch===3||ch===4)&&d[1]>85){report+='<div style="color:'+color+'">⚠️ OUT '+ch+': Bass 150Hz dominan (Boomy).</div>';issues++;}if((ch===1||ch===2)&&(d[5]>85||d[6]>85)){report+='<div style="color:'+color+'">⚠️ OUT '+ch+': Treble tajam (Harsh).</div>';issues++;}if((ch===1||ch===2)&&d[3]<25&&(d[0]>60||d[1]>60)){report+='<div style="color:'+color+'">⚠️ OUT '+ch+': Vokal mungkin tertutup bass.</div>';issues++;}}const a=specSmoothData[1].reduce((x,y)=>x+y,0)/7,z=specSmoothData[2].reduce((x,y)=>x+y,0)/7;if(Math.abs(a-z)>20){report+='<div>⚖️ L/R tidak seimbang: '+Math.round(Math.abs(a-z))+'%.</div>';issues++;}out.innerHTML=issues?report+'<div style="margin-top:8px;color:var(--neon-yellow)">Total '+issues+' masalah.</div>':'<div style="color:var(--neon-green)">Tidak ada anomali besar pada data saat ini.</div>';}
function handleSpectrum4Data(text){if(specSimMode||typeof text!=='string'||!text.startsWith('SPECTRUM4:'))return;const rows=text.slice(10).split('|');if(rows.length!==4)return;const parsed=rows.map(x=>x.split(',').map(Number));if(parsed.some(a=>a.length!==7||a.some(v=>!Number.isFinite(v))))return;for(let ch=1;ch<=4;ch++)specData[ch]=parsed[ch-1].map(v=>Math.max(0,Math.min(100,v)));}

// Initialize the live 4-channel oscilloscope after the page DOM is ready.
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOscilloscope, { once: true });
} else {
    initOscilloscope();
}

/* ===== UI PREMIUM v1: kurva respons nyata + slider fill + warna per-OUT ===== */
(function(){
  const COLORS = {get 1(){return TH.o[0]},get 2(){return TH.o[1]},get 3(){return TH.o[2]},get 4(){return TH.o[3]}};
  const FS = 48000, F_MIN = 20, F_MAX = 20000, DB = 18;
  const $ = id => document.getElementById(id);
  let cv = null, ctx = null, W = 0, H = 0, nodes = [], drag = null, pending = false;

  function ensureCanvas(){
    const box = document.querySelector('#page-setting .col-graph .svg-container');
    if (!box) return false;
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'outResp'; box.appendChild(cv);
      ctx = cv.getContext('2d');
      cv.addEventListener('pointerdown', onDown);
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
      if (window.ResizeObserver) new ResizeObserver(()=>schedule()).observe(box);
    }
    const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (r.width < 5 || r.height < 5) return false;
    const w = Math.round(r.width*dpr), h = Math.round(r.height*dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    W = r.width; H = r.height; ctx.setTransform(dpr,0,0,dpr,0,0);
    return true;
  }
  const xOf = f => (Math.log(f/F_MIN)/Math.log(F_MAX/F_MIN))*W;
  const fOf = x => F_MIN*Math.pow(F_MAX/F_MIN, Math.max(0,Math.min(1,x/W)));
  const yOf = db => H/2 - (db/DB)*(H/2-8);
  const dbOf = y => (H/2 - y)/(H/2-8)*DB;

  function mag2(type, f, f0, Q, g){ // |H|^2 biquad RBJ
    const w0 = 2*Math.PI*f0/FS, c = Math.cos(w0), s = Math.sin(w0), al = s/(2*Q);
    let b0,b1,b2,a0,a1,a2;
    if (type==='hp'){ b0=(1+c)/2; b1=-(1+c); b2=(1+c)/2; a0=1+al; a1=-2*c; a2=1-al; }
    else if (type==='lp'){ b0=(1-c)/2; b1=1-c; b2=(1-c)/2; a0=1+al; a1=-2*c; a2=1-al; }
    else { const A=Math.pow(10,g/40); b0=1+al*A; b1=-2*c; b2=1-al*A; a0=1+al/A; a1=-2*c; a2=1-al/A; }
    const w = 2*Math.PI*f/FS, cw=Math.cos(w), sw=Math.sin(w), c2=Math.cos(2*w), s2=Math.sin(2*w);
    const nr=b0+b1*cw+b2*c2, ni=-(b1*sw+b2*s2), dr=a0+a1*cw+a2*c2, di=-(a1*sw+a2*s2);
    return (nr*nr+ni*ni)/(dr*dr+di*di);
  }
  function slopeOf(tId){
    const t = $(tId); if(!t) return 24;
    const b = t.parentElement.querySelector('.slope-btn.active');
    const v = b ? Number(b.innerText.trim()) : 24; return [12,24,36,48].includes(v)?v:24;
  }
  function getParams(){
    const on = id => $(id) && $(id).classList.contains('on');
    return {
      hpOn:on('hpfToggle'), hp:+$('hpfFreq').value, hpS:slopeOf('hpfToggle'),
      lpOn:on('lpfToggle'), lp:+$('lpfFreq').value, lpS:slopeOf('lpfToggle'),
      peq:[1,2,3,4,5,6,7].map(i=>({f:+$('peq'+i+'_freq').value, g:+$('peq'+i+'_gain').value, q:($('peq'+i+'_q') ? (+$('peq'+i+'_q').value)/10 : 1) || 1}))
    };
  }
  function respDb(p,f){
    let m = 1;
    if (p.hpOn){ for (const q of xoverQ(p.hpS)) m*= mag2('hp',f,p.hp,q); }
    if (p.lpOn){ for (const q of xoverQ(p.lpS)) m*= mag2('lp',f,p.lp,q); }
    for (const q of p.peq) if (q.g!==0) m*= mag2('pk',f,q.f,q.q,q.g);
    return 10*Math.log10(Math.max(m,1e-12));
  }

  function draw(){
    pending = false;
    if (!ensureCanvas()) return;
    const col = COLORS[currentOut] || COLORS[1], p = getParams();
    ctx.clearRect(0,0,W,H);
    // grid
    ctx.lineWidth = 1; ctx.font = '9px sans-serif'; ctx.textBaseline='middle';
    for (const db of [-12,-6,0,6,12]){
      ctx.strokeStyle = db===0 ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.08)';
      const y = yOf(db); ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
      ctx.fillStyle=TH.m('rgba(180,200,230,.55)'); ctx.fillText((db>0?'+':'')+db, 3, y-6);
    }
    ctx.textBaseline='alphabetic';
    for (const f of [50,100,200,500,1000,2000,5000,10000]){
      const x = xOf(f); ctx.strokeStyle='rgba(255,255,255,.07)';
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke();
      ctx.fillStyle=TH.m('rgba(180,200,230,.55)'); ctx.fillText(f>=1000?(f/1000)+'k':f, x+2, H-3);
    }
    // kurva
    const pts = []; const N = Math.max(60, Math.floor(W/2));
    for (let i=0;i<=N;i++){ const x=i/N*W; const db=Math.max(-DB*1.2,Math.min(DB*1.2,respDb(p,fOf(x)))); pts.push([x,yOf(db)]); }
    ctx.beginPath(); ctx.moveTo(0,yOf(0)); pts.forEach(q=>ctx.lineTo(q[0],q[1])); ctx.lineTo(W,yOf(0)); ctx.closePath();
    const g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,col+'88'); g.addColorStop(1,col+'05');
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
    // node
    nodes = [];
    if (p.hpOn) nodes.push({k:'hpfFreq', f:p.hp, y:yOf(respDb(p,p.hp)), lab:'HP'});
    if (p.lpOn) nodes.push({k:'lpfFreq', f:p.lp, y:yOf(respDb(p,p.lp)), lab:'LP'});
    p.peq.forEach((q,i)=>nodes.push({k:'peq'+(i+1), f:q.f, y:yOf(q.g), lab:String(i+1), peq:i+1}));
    nodes.forEach(n=>{
      n.x = xOf(n.f);
      ctx.beginPath(); ctx.arc(n.x,n.y,11,0,7); ctx.fillStyle=TH.m('rgba(6,12,24,.85)'); ctx.fill();
      ctx.lineWidth=2; ctx.strokeStyle=col; ctx.shadowColor=col; ctx.shadowBlur=8; ctx.stroke(); ctx.shadowBlur=0;
      ctx.fillStyle='#fff'; ctx.font='bold 9px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(n.lab, n.x, n.y+0.5); ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    });
  }
  function schedule(){ if (pending) return; pending = true; requestAnimationFrame(draw); }

  function setSlider(id, val, fire){
    const el = $(id); if(!el) return;
    const mn=+el.min, mx=+el.max; val = Math.round(Math.max(mn,Math.min(mx,val)));
    if (+el.value === val) return;
    el.value = val; el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function pos(e){ const r=cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }
  function onDown(e){
    const [x,y]=pos(e); let best=null,bd=26*26;
    nodes.forEach(n=>{ const d=(n.x-x)**2+(n.y-y)**2; if(d<bd){bd=d;best=n;} });
    if (best){ drag=best; cv.setPointerCapture(e.pointerId); e.preventDefault(); }
  }
  function onMove(e){
    if(!drag) return; const [x,y]=pos(e); e.preventDefault();
    if (drag.peq){
      setSlider('peq'+drag.peq+'_freq', fOf(x));
      setSlider('peq'+drag.peq+'_gain', dbOf(y));
    } else setSlider(drag.k, fOf(x));
  }
  function onUp(){ drag=null; }

  function fillSliders(){
    document.querySelectorAll('#page-setting input[type=range]').forEach(el=>{
      const mn=+el.min||0, mx=(el.max===''?100:+el.max), v=+el.value;
      el.style.setProperty('--p', ((v-mn)/(mx-mn)*100)+'%');
    });
  }
  function accent(){ const pg=$('page-setting'); if(pg) pg.setAttribute('data-out', currentOut); }
  function refresh(){ accent(); fillSliders(); schedule(); }

  document.addEventListener('input', e=>{ if(e.target.closest && e.target.closest('#page-setting')) refresh(); }, true);
  document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#page-setting')) setTimeout(refresh,30); }, true);
  ['loadStateToUI','switchTab','resetToDefault','switchOutTab','updateGraph'].forEach(n=>{
    const orig = window[n]; if (typeof orig !== 'function') return;
    window[n] = function(){ const r = orig.apply(this, arguments); setTimeout(refresh,0); return r; };
  });
  window.addEventListener('resize', schedule);
  setTimeout(refresh, 300); setTimeout(refresh, 1200);
})();

/* ===== UI PREMIUM v2: peak-hold meter OUT + label OUT sesuai ===== */
(function(){
  let peak = 0, peakT = 0;
  const origBar = window.updateBarVisual;
  if (typeof origBar === 'function') {
    window.updateBarVisual = function(container, level){
      const r = origBar.apply(this, arguments);
      try {
        if (container && container.closest && container.closest('#page-setting .col-meters')) {
          const leds = Array.from(container.querySelectorAll('.mini-led'));
          const n = leds.length; if (!n) return r;
          const now = Date.now();
          let idx = Math.min(n, Math.ceil((level / 100) * n));
          if (idx >= peak) { peak = idx; peakT = now; }
          else if (now - peakT > 700 && peak > 0) { peak--; peakT = now - 550; }
          leds.forEach((l, i) => l.classList.toggle('peak', peak > 0 && i === peak - 1 && peak > idx));
        }
      } catch (e) {}
      return r;
    };
  }
  function fixLabel(){
    const l = document.querySelector('#page-setting .meter-label');
    if (l && typeof currentOut !== 'undefined') l.textContent = 'OUT ' + currentOut;
  }
  document.addEventListener('click', ()=>setTimeout(fixLabel,40), true);
  ['switchTab','loadStateToUI'].forEach(n=>{
    const o = window[n]; if (typeof o !== 'function') return;
    window[n] = function(){ const r = o.apply(this, arguments); fixLabel(); peak = 0; return r; };
  });
  setInterval(fixLabel, 1500);
})();

/* ===== UI PREMIUM v3: label meter halaman utama ===== */
(function(){
  function fix(){
    document.querySelectorAll('#page-front .meter-label').forEach(l=>{
      const t = l.textContent.trim();
      const m = t.match(/^OUT\s*(\d)$/);
      if (m) l.textContent = 'OUT\n' + m[1];
      else if (t === 'IN L') l.textContent = 'IN\nL';
      else if (t === 'IN R') l.textContent = 'IN\nR';
    });
  }
  fix(); setTimeout(fix, 500);
})();

/* ===== UI PREMIUM v4: halaman INPUT L/R ===== */
(function(){
  const pg = () => document.getElementById('page-input-setting');
  function fill(){
    document.querySelectorAll('#page-input-setting input[type=range]').forEach(el=>{
      const mn=+el.min||0, mx=(el.max===''?100:+el.max), v=+el.value;
      el.style.setProperty('--p', ((v-mn)/(mx-mn)*100)+'%');
    });
  }
  function ensureLevel(){
    const col = document.querySelector('#page-input-setting .controls-col');
    if (!col || document.getElementById('inLevelCard')) return;
    const d = document.createElement('div');
    d.id = 'inLevelCard'; d.className = 'control-card';
    d.innerHTML = '<div class="card-header"><div class="card-title" id="inLevelTitle">LEVEL INPUT L</div><span class="val-display" id="inLevelVal">-- dB</span></div><div class="in-level-bar"><div class="in-level-fill" id="inLevelFill"></div><div class="in-level-peak" id="inLevelPeak"></div></div><div class="in-level-scale"><span>-60</span><span>-40</span><span>-20</span><span>-10</span><span>0</span></div>';
    col.appendChild(d);
  }
  let peak = 0, peakT = 0;
  const origBar = window.updateBarVisual;
  if (typeof origBar === 'function') {
    window.updateBarVisual = function(container, level){
      const r = origBar.apply(this, arguments);
      try {
        const m = container && container.dataset && container.dataset.meter;
        const want = (typeof currentInput !== 'undefined' && currentInput === 'R') ? 'inr' : 'inl';
        if (m === want && pg() && pg().classList.contains('active')) {
          ensureLevel();
          const f = document.getElementById('inLevelFill'), p = document.getElementById('inLevelPeak'), v = document.getElementById('inLevelVal');
          if (f) {
            const now = Date.now();
            if (level >= peak) { peak = level; peakT = now; } else if (now - peakT > 700) { peak = Math.max(0, peak - 2); peakT = now - 600; }
            f.style.width = level + '%'; p.style.left = Math.min(99, peak) + '%';
            v.textContent = level <= 0 ? '-- dB' : (Math.round(level / 100 * 60 - 60)) + ' dB';
          }
        }
      } catch (e) {}
      return r;
    };
  }
  function refresh(){
    ensureLevel(); fill();
    const t = document.getElementById('inLevelTitle');
    if (t && typeof currentInput !== 'undefined') t.textContent = 'LEVEL INPUT ' + currentInput;
  }
  document.addEventListener('input', e=>{ if(e.target.closest && e.target.closest('#page-input-setting')) fill(); }, true);
  document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#page-input-setting, #page-front')) setTimeout(refresh,40); }, true);
  ['switchInputTab','openInputSetting','loadInputUI'].forEach(n=>{
    const o = window[n]; if (typeof o !== 'function') return;
    window[n] = function(){ const r = o.apply(this, arguments); setTimeout(refresh,0); return r; };
  });
  setTimeout(refresh, 400);
})();

/* ===== UI PREMIUM v6: lampu status per tab OUT ===== */
(function(){
  const $ = id => document.getElementById(id);
  const isOn = id => $(id) && $(id).classList.contains('on');
  function update(){
    const st = {
      filter: isOn('hpfToggle') || isOn('lpfToggle'),
      eq: [1,2,3,4,5,6,7].some(i => $('peq'+i+'_gain') && +$('peq'+i+'_gain').value !== 0),
      dynamics: isOn('compToggle') || isOn('limToggle') || isOn('gateToggle') || isOn('dsToggle'),
      delay: $('delay') && +$('delay').value > 0
    };
    document.querySelectorAll('#page-setting .out-tab-btn').forEach(b=>{
      const on = !!st[b.dataset.tab];
      if (!b.querySelector('.tab-led')) { const s = document.createElement('span'); s.className = 'tab-led'; b.appendChild(s); }
      b.classList.toggle('has-on', on);
    });
  }
  document.addEventListener('input', e=>{ if(e.target.closest && e.target.closest('#page-setting')) update(); }, true);
  document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#page-setting')) setTimeout(update,40); }, true);
  ['loadStateToUI','switchTab','resetToDefault'].forEach(n=>{
    const o = window[n]; if (typeof o !== 'function') return;
    window[n] = function(){ const r = o.apply(this, arguments); setTimeout(update,0); return r; };
  });
  setTimeout(update, 400); setInterval(update, 2000);
})();

/* ===== UI PREMIUM v7: layar pembuka ===== */
(function(){
  if (document.getElementById('splash')) return;
  const t = document.getElementById('dash-title');
  const name = (t && t.textContent.trim()) || 'Qrick AUDIO';
  const s = document.createElement('div');
  s.id = 'splash';
  let bars = '';
  for (let i = 0; i < 9; i++) bars += '<i style="animation-delay:' + (i * 0.09) + 's"></i>';
  s.innerHTML = '<div class="sp-logo">' + bars + '</div><div class="sp-name"></div><div class="sp-sub">DLMS CUSTOM &bull; DSP 4-OUT</div><div class="sp-load"><b></b></div>';
  s.querySelector('.sp-name').textContent = name;
  document.body.appendChild(s);
  let closed = false;
  function close(){ if (closed) return; closed = true; s.classList.add('hide'); setTimeout(()=>s.remove(), 600); }
  s.addEventListener('click', close);
  setTimeout(close, 2200);
})();

/* ===== UI PREMIUM v8: osiloskop menarik (menimpa fungsi lama) ===== */

/* ===== PEQ 7 BAND (band 4-7 ditambahkan) ===== */
(function(){
  const DEF = {4:250, 5:2000, 6:8000, 7:12000};
  const $ = id => document.getElementById(id);
  const fmt = f => (f >= 1000) ? (f/1000).toFixed(1) + 'k' : String(f);
  function ensureState(st){
    for (let n = 1; n <= 7; n++) { if (st['p'+n+'q'] === undefined) st['p'+n+'q'] = 1.0; }
    for (let n = 4; n <= 7; n++) {
      if (st['p'+n+'f'] === undefined) st['p'+n+'f'] = DEF[n];
      if (st['p'+n+'g'] === undefined) st['p'+n+'g'] = 0;
    }
  }
  function buildRows(){
    const panel = $('tab-eq'); if (!panel || $('peq4_freq')) return;
    const rows = panel.querySelectorAll('.peq-row'); const last = rows[rows.length - 1]; if (!last) return;
    const title = panel.querySelector('.card-title'); if (title) title.textContent = 'PEQ (7-BAND)';
    let ref = last;
    for (let n = 4; n <= 7; n++) {
      const d = document.createElement('div'); d.className = 'peq-row';
      let h = last.innerHTML.split('peq3_').join('peq' + n + '_');
      h = h.replace('<span class="peq-label">3</span>', '<span class="peq-label">' + n + '</span>');
      h = h.replace('value="5000"', 'value="' + DEF[n] + '"').replace('>5.0k<', '>' + fmt(DEF[n]) + '<');
      d.innerHTML = h; ref.after(d); ref = d;
    }
    // baris Q untuk band 1-7
    panel.querySelectorAll('.peq-row').forEach(r => {
      const m = /id="peq(\d)_freq"/.exec(r.innerHTML); if (!m) return;
      const n = m[1]; if ($('peq'+n+'_q')) return;
      const q = document.createElement('div'); q.className = 'peq-row peq-q-row';
      q.innerHTML = '<span class="peq-label" style="font-size:8px;">Q</span><div class="slider-container" style="width: 92%;"><button class="step-btn" style="width:14px; height:14px; font-size:8px;" onclick="stepValue(\'peq'+n+'_q\', -1)">&lt;</button><input class="peq-slider" type="range" id="peq'+n+'_q" min="3" max="100" value="10" oninput="updateGraph()"><button class="step-btn" style="width:14px; height:14px; font-size:8px;" onclick="stepValue(\'peq'+n+'_q\', 1)">&gt;</button><div class="peq-text" id="peq'+n+'_qVal">1.0</div></div>';
      r.after(q);
    });
  }
  function labels(){
    for (let n = 1; n <= 7; n++) { const qs = $('peq'+n+'_q'); if (qs && $('peq'+n+'_qVal')) $('peq'+n+'_qVal').innerText = (+qs.value / 10).toFixed(1); }
    for (let n = 4; n <= 7; n++) {
      const f = $('peq'+n+'_freq'), g = $('peq'+n+'_gain'); if (!f || !g) continue;
      if ($('peq'+n+'_freqVal')) $('peq'+n+'_freqVal').innerText = fmt(+f.value);
      if ($('peq'+n+'_gainVal')) $('peq'+n+'_gainVal').innerText = g.value;
    }
  }
  function wrap(name, fn){
    const o = window[name]; if (typeof o !== 'function') return;
    window[name] = function(){ const r = o.apply(this, arguments); try { fn.apply(this, arguments); } catch(e) {} return r; };
  }
  buildRows();
  wrap('saveCurrentUI', function(){
    const st = globalState[currentOut]; if (!st) return; ensureState(st);
    for (let n = 4; n <= 7; n++) { if ($('peq'+n+'_freq')) { st['p'+n+'f'] = $('peq'+n+'_freq').value; st['p'+n+'g'] = $('peq'+n+'_gain').value; } }
    for (let n = 1; n <= 7; n++) { if ($('peq'+n+'_q')) st['p'+n+'q'] = (+$('peq'+n+'_q').value) / 10; }
  });
  wrap('loadStateToUI', function(outNum){
    const st = globalState[outNum]; if (!st) return; ensureState(st); buildRows();
    for (let n = 4; n <= 7; n++) { if ($('peq'+n+'_freq')) { $('peq'+n+'_freq').value = st['p'+n+'f']; $('peq'+n+'_gain').value = st['p'+n+'g']; } }
    for (let n = 1; n <= 7; n++) { if ($('peq'+n+'_q')) $('peq'+n+'_q').value = Math.round((+st['p'+n+'q'] || 1) * 10); }
    labels();
    if (typeof window.__redrawResp === 'function') window.__redrawResp();
  });
  wrap('updateGraph', function(){
    // Saat layar sedang memuat OUT baru, slider band 4-7 / Q masih berisi nilai OUT sebelumnya:
    // jangan salin ke state OUT baru (ini penyebab EQ antar-OUT saling berkaitan).
    if (window.__noSend) { labels(); return; }
    const st = globalState[currentOut]; if (!st) return; ensureState(st); labels();
    for (let n = 4; n <= 7; n++) {
      const f = $('peq'+n+'_freq'), g = $('peq'+n+'_gain'); if (!f || !g) continue;
      if (String(st['p'+n+'f']) !== f.value) { st['p'+n+'f'] = f.value; sendBLEData('OUT' + currentOut + '_PEQ' + n + 'FREQ,' + f.value); }
      if (String(st['p'+n+'g']) !== g.value) { st['p'+n+'g'] = g.value; sendBLEData('OUT' + currentOut + '_PEQ' + n + 'GAIN,' + g.value); }
    }
    for (let n = 1; n <= 7; n++) {
      const qs = $('peq'+n+'_q'); if (!qs) continue;
      const qv = Math.round(+qs.value) / 10;
      if (Math.abs((+st['p'+n+'q']) - qv) > 0.001) { st['p'+n+'q'] = qv; sendBLEData('OUT' + currentOut + '_PEQ' + n + 'Q,' + qv.toFixed(1)); }
    }
  });
  wrap('sendOutputStateToDevice', function(outNum, st){
    if (!st) return; ensureState(st);
    for (let n = 4; n <= 7; n++) { sendBLEData('OUT' + outNum + '_PEQ' + n + 'FREQ,' + st['p'+n+'f']); sendBLEData('OUT' + outNum + '_PEQ' + n + 'GAIN,' + st['p'+n+'g']); }
    for (let n = 1; n <= 7; n++) sendBLEData('OUT' + outNum + '_PEQ' + n + 'Q,' + (+st['p'+n+'q'] || 1).toFixed(1));
    for (let n = 1; n <= 7; n++) sendBLEData('OUT' + outNum + '_PEQ' + n + 'TYPE,' + ((Array.isArray(st.peqType) ? st.peqType[n - 1] : 0) || 0));
  });
  wrap('applyGlobalLink', function(sourceOut){
    if (!isLinked) return;
    const t = (sourceOut % 2 === 0) ? sourceOut - 1 : sourceOut + 1; if (t < 1 || t > 4) return;
    const src = globalState[sourceOut], tgt = globalState[t]; if (!src || !tgt) return; ensureState(src); ensureState(tgt);
    for (let n = 4; n <= 7; n++) {
      if (String(tgt['p'+n+'f']) !== String(src['p'+n+'f'])) { tgt['p'+n+'f'] = src['p'+n+'f']; sendBLEData('OUT' + t + '_PEQ' + n + 'FREQ,' + src['p'+n+'f']); }
      if (String(tgt['p'+n+'g']) !== String(src['p'+n+'g'])) { tgt['p'+n+'g'] = src['p'+n+'g']; sendBLEData('OUT' + t + '_PEQ' + n + 'GAIN,' + src['p'+n+'g']); }
    }
    for (let n = 1; n <= 7; n++) {
      if (Math.abs((+tgt['p'+n+'q']) - (+src['p'+n+'q'])) > 0.001) { tgt['p'+n+'q'] = src['p'+n+'q']; sendBLEData('OUT' + t + '_PEQ' + n + 'Q,' + (+src['p'+n+'q']).toFixed(1)); }
    }
  });
  setTimeout(()=>{ buildRows(); labels(); }, 100);
})();

/* ===== SINKRON ESP -> APLIKASI: loadStateToUI/loadInputUI hanya menampilkan, tidak boleh mengirim ke ESP ===== */
(function(){
  ['loadStateToUI','loadInputUI'].forEach(n=>{
    const o = window[n]; if (typeof o !== 'function') return;
    window[n] = function(){
      const prev = window.__noSend; window.__noSend = true;
      try { return o.apply(this, arguments); } finally { window.__noSend = prev; }
    };
  });
})();

/* ===== LINK L/R dihapus: tombol disembunyikan, mode link selalu mati ===== */
window.toggleLink = function(){ isLinked = false; };
isLinked = false;

/* ===== PENGATURAN TIAP OUT BERDIRI SENDIRI =====
   Penyebab bug lama: nilai di layar baru disimpan ke state saat pindah lewat tab OUT.
   Kalau keluar lewat KEMBALI lalu buka OUT lain, perubahan OUT sebelumnya hilang, dan
   saat OUT itu dibuka lagi nilai LAMA ditampilkan lalu dikirim ke ESP (menimpa).
   Perbaikan: simpan ke state OUT yang benar setiap ada perubahan. */
(function(){
  window.__domOut = null;   // OUT yang sedang tampil di layar edit
  const oLoad = window.loadStateToUI;
  window.loadStateToUI = function(outNum){
    window.__domOut = outNum;
    return oLoad.apply(this, arguments);
  };
  const oOpen = window.openSetting;
  window.openSetting = function(outNum){
    if (window.__domOut !== null && window.__domOut === currentOut) { try { saveCurrentUI(); } catch(e) {} }
    return oOpen.apply(this, arguments);
  };
  function persist(){
    if (window.__noSend) return;
    if (window.__domOut === null || window.__domOut !== currentOut) return;
    try { saveCurrentUI(); } catch(e) {}
  }
  ['input','change','click'].forEach(ev => document.addEventListener(ev, e => {
    if (e.target.closest && e.target.closest('#page-setting')) setTimeout(persist, 0);
  }, true));
})();

/* ===== SATU CARA PENYIMPANAN: tombol SIMPAN (aplikasi + ESP32) + RESET yang andal ===== */
(function(){
  const LS_KEY = 'DLMS_STATE_V2';
  function saveLocal(){
    try { localStorage.setItem(LS_KEY, JSON.stringify({ outs: globalState, ins: inputState })); return true; } catch(e) { return false; }
  }
  function loadLocal(){
    try {
      const raw = localStorage.getItem(LS_KEY); if (!raw) return;
      const d = JSON.parse(raw);
      if (d.outs) for (let i = 1; i <= 4; i++) if (d.outs[i]) Object.assign(globalState[i], d.outs[i]);
      if (d.ins) for (const c of ['L','R']) if (d.ins[c]) Object.assign(inputState[c], d.ins[c]);
      try { syncDashboardUI(); } catch(e) {}
    } catch(e) {}
  }
  function saveAll(fromInput){
    try { if (fromInput) saveInputUI(); else saveCurrentUI(); } catch(e) {}
    const okLocal = saveLocal();
    if (!isBLEConnected()) { showToast(okLocal ? '💾 Tersimpan di aplikasi. ESP32 belum terhubung, belum disimpan di ESP32.' : '⚠️ Gagal menyimpan.'); return; }
    // pastikan ESP32 sama persis dengan layar, lalu simpan permanen
    try {
      if (fromInput) { sendInputStateToDevice('L', inputState.L); sendInputStateToDevice('R', inputState.R); }
      else sendOutputStateToDevice(currentOut, globalState[currentOut]);
    } catch(e) {}
    sendBLEData('SAVE_TO_NVS,1');
    showToast('💾 Menyimpan ke aplikasi dan ESP32…');
  }
  function addBtn(headerSel, id, fromInput){
    const h = document.querySelector(headerSel); if (!h || document.getElementById(id)) return;
    const b = document.createElement('button');
    b.id = id; b.className = 'link-btn save-out-btn'; b.textContent = '💾 SIMPAN';
    b.addEventListener('click', () => saveAll(fromInput));
    h.appendChild(b);
  }
  addBtn('#page-setting .setting-header', 'outSaveBtn', false);
  addBtn('#page-input-setting .setting-header', 'inSaveBtn', true);

  // RESET: tanpa confirm() (sering diblokir di WebView). Tekan 2x dalam 3 detik.
  let armed = false, timer = null;
  window.resetToDefault = function(){
    const b = document.querySelector('#page-setting .reset-btn');
    if (!armed) {
      armed = true; if (b) { b.dataset.t = b.innerHTML; b.innerHTML = 'TAP LAGI'; }
      clearTimeout(timer); timer = setTimeout(() => { armed = false; if (b && b.dataset.t) b.innerHTML = b.dataset.t; }, 3000);
      return;
    }
    armed = false; clearTimeout(timer); if (b && b.dataset.t) b.innerHTML = b.dataset.t;
    const st = {
      hpfOn: false, hpfFreq: 20, hpfSlope: 24, lpfOn: false, lpfFreq: 20000, lpfSlope: 24,
      p1f: 100, p1g: 0, p2f: 1000, p2g: 0, p3f: 5000, p3g: 0,
      p4f: 250, p4g: 0, p5f: 2000, p5g: 0, p6f: 8000, p6g: 0, p7f: 12000, p7g: 0,
      p1q: 1, p2q: 1, p3q: 1, p4q: 1, p5q: 1, p6q: 1, p7q: 1, peqType: [0, 0, 0, 0, 0, 0, 0],
      gain: 0, delay: 0, limitOn: false, limit: 0, routing: 2, isMute: false, phase180: false,
      compOn: false, compThresh: -20, compRatio: 4, compAtk: 10, compRel: 200,
      gateOn: false, gateThresh: -60, gateAtk: 5, gateRel: 150
    };
    globalState[currentOut] = st;
    loadStateToUI(currentOut);
    try { sendOutputStateToDevice(currentOut, st); } catch(e) {}
    try { syncDashboardUI(); } catch(e) {}
    showToast('↺ OUT ' + currentOut + ' di-reset. Tekan SIMPAN agar permanen.');
  };

  loadLocal();
})();

/* ===== PRESET P1-P4: ikut simpan master volume + bypass, dan saat dipanggil otomatis disimpan ke ESP32 ===== */
(function(){
  const masterEl = () => document.querySelector('#page-front input[type="range"][oninput*="MASTER,"]');
  const bypassBtn = () => document.getElementById('bypass-all-btn');
  const o = window.handlePresetClick;
  if (typeof o !== 'function') return;
  window.handlePresetClick = function(n){
    const wasSave = saveMode;
    const r = o.apply(this, arguments);
    try {
      const key = 'DLMS_PRESET_' + n;
      const raw = localStorage.getItem(key);
      if (!raw) return r;
      const d = JSON.parse(raw);
      if (wasSave) {
        const m = masterEl();
        d.master = m ? Number(m.value) : undefined;
        d.bypass = !!(bypassBtn() && bypassBtn().classList.contains('active'));
        localStorage.setItem(key, JSON.stringify(d));
        // kirim juga ke ESP32 supaya preset bisa dipanggil dengan tombol fisik
        if (isBLEConnected()) {
          // ESP32 menyimpan keadaan yang sedang dipakainya (sama dengan tampilan aplikasi), jadi tidak perlu kirim ulang semua parameter
          sendBLEData('PRESET_SAVE,' + n);
          showToast('⏳ Mengirim P' + n + ' ke ESP32…');
          window.__presetAck = false;
          setTimeout(() => { if (!window.__presetAck && isBLEConnected()) showToast('⚠️ ESP32 belum membalas simpan P' + n + '. Coba SAVE → P' + n + ' sekali lagi.'); }, 4000);
        } else {
          showToast('⚠️ Tidak tersambung: preset P' + n + ' hanya tersimpan di HP, belum di ESP32.');
        }
      } else if (d.outs && d.ins) {
        const m = masterEl();
        if (m && d.master !== undefined) {
          m.value = d.master;
          const lb = document.getElementById(m.id + 'Val'); if (lb) lb.innerText = d.master + ' dB';
          sendBLEData('MASTER,' + Number(d.master));
        }
        if (d.bypass !== undefined) {
          document.querySelectorAll('#bypass-all-btn, .preset-btn.bypass').forEach(b => b.classList.toggle('active', !!d.bypass));
          sendBLEData('ALL_BYPASS,' + (d.bypass ? 1 : 0));
        }
        try { localStorage.setItem('DLMS_STATE_V2', JSON.stringify({ outs: globalState, ins: inputState })); } catch(e) {}
        if (isBLEConnected()) { sendBLEData('SAVE_TO_NVS,1'); sendBLEData('PRESET_ACTIVE,' + n); showToast('💾 Preset P' + n + ' dimuat dan disimpan ke ESP32…'); }
      }
    } catch(e) {}
    return r;
  };
})();

/* ===== CADANGAN FILE: EKSPOR / IMPOR (pengaturan + preset P1-P4) ===== */
(function(){
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function buildBackup(){
    const presets = {};
    for (let i = 1; i <= 4; i++) { try { const r = localStorage.getItem('DLMS_PRESET_' + i); if (r) presets[i] = JSON.parse(r); } catch(e) {} }
    return { app: 'DLMS', v: 1, date: new Date().toISOString(), outs: globalState, ins: inputState, presets };
  }
  window.saveBackupLocal = async function(){
    const text = JSON.stringify(buildBackup());
    const name = 'DLMS_cadangan_' + new Date().toISOString().slice(0, 10) + '.json';
    try {
      const f = new File([text], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); showToast('📤 Cadangan dibagikan: ' + name); return; }
    } catch(e) { if (e && e.name === 'AbortError') return; }
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      showToast('📤 Cadangan diunduh: ' + name);
      return;
    } catch(e) {}
    try { await navigator.clipboard.writeText(text); showToast('📋 Cadangan disalin ke clipboard. Tempel ke catatan/WhatsApp.'); }
    catch(e) { showToast('⚠️ Gagal membuat cadangan.'); }
  };
  async function applyBackup(d){
    if (!d || d.app !== 'DLMS' || !d.outs || !d.ins) { showToast('⚠️ File bukan cadangan DLMS.'); return; }
    const online = isBLEConnected();
    // 1) preset: simpan di HP, lalu (jika tersambung) kirim satu per satu ke ESP32
    const pres = d.presets || {};
    for (const n of [1, 2, 3, 4]) { if (pres[n]) { try { localStorage.setItem('DLMS_PRESET_' + n, JSON.stringify(pres[n])); } catch(e) {} } }
    const applyState = (outs, ins) => {
      for (let i = 1; i <= 4; i++) if (outs && outs[i]) Object.assign(globalState[i], outs[i]);
      for (const c of ['L', 'R']) if (ins && ins[c]) Object.assign(inputState[c], ins[c]);
      try { for (let i = 1; i <= 4; i++) sendOutputStateToDevice(i, globalState[i]); sendInputStateToDevice('L', inputState.L); sendInputStateToDevice('R', inputState.R); } catch(e) {}
    };
    if (online) {
      for (const n of [1, 2, 3, 4]) {
        const p = pres[n]; if (!p || !p.outs || !p.ins) continue;
        showToast('⏳ Mengirim preset P' + n + ' ke ESP32…');
        applyState(p.outs, p.ins);
        if (p.master !== undefined) sendBLEData('MASTER,' + Number(p.master));
        if (p.bypass !== undefined) sendBLEData('ALL_BYPASS,' + (p.bypass ? 1 : 0));
        await sleep(4000);
        sendBLEData('PRESET_SAVE,' + n);
        await sleep(1500);
      }
    }
    // 2) pengaturan utama
    applyState(d.outs, d.ins);
    try { loadStateToUI(currentOut); } catch(e) {}
    try { syncDashboardUI(); } catch(e) {}
    try { localStorage.setItem('DLMS_STATE_V2', JSON.stringify({ outs: globalState, ins: inputState })); } catch(e) {}
    if (online) {
      await sleep(3000);
      sendBLEData('SAVE_TO_NVS,1');
      showToast('✅ Cadangan dipulihkan dan disimpan ke ESP32.');
    } else {
      showToast('⚠️ Dipulihkan di HP saja. Sambungkan ESP32 lalu impor lagi agar tersimpan di ESP32.');
    }
  }
  window.restoreBackupLocal = function(){
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { let d = null; try { d = JSON.parse(r.result); } catch(e) {} if (!d) { showToast('⚠️ File tidak terbaca.'); return; } applyBackup(d); };
      r.readAsText(f);
    };
    inp.click();
  };
  // ubah label tombol lama
  function relabel(){
    document.querySelectorAll('button[onclick*="saveBackupLocal"] span:last-child').forEach(e => e.textContent = 'EKSPOR CADANGAN');
    document.querySelectorAll('button[onclick*="restoreBackupLocal"] span:last-child').forEach(e => e.textContent = 'IMPOR CADANGAN');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', relabel); else relabel();
})();

/* ===== UI PREMIUM v9: halaman SPEKTRUM (menimpa fungsi gambar lama) ===== */
function drawSpectrum(){
  if(!specCtx||!specCanvas)return;
  const w=specCanvas.clientWidth,h=specCanvas.clientHeight; if(!w||!h)return;
  const l=35,t=10,b=22,r=10, c=specCtx;
  c.clearRect(0,0,w,h);
  const bg=c.createLinearGradient(0,0,0,h); bg.addColorStop(0,TH.m('#08142a')); bg.addColorStop(1,TH.m('#03060d'));
  c.fillStyle=bg; c.fillRect(0,0,w,h);
  c.font='9px monospace'; c.lineWidth=1;
  c.textAlign='center';
  [20,50,100,200,500,1000,2000,5000,10000,20000].forEach(f=>{
    const x=Math.round(freqToX(f,w,l))+.5;
    if(x>=l&&x<=w-r){ c.strokeStyle=TH.m('rgba(120,160,220,.10)'); c.beginPath(); c.moveTo(x,t); c.lineTo(x,h-b); c.stroke();
      c.fillStyle=TH.m('rgba(160,190,230,.6)'); c.fillText(f>=1000?(f/1000)+'k':String(f),x,h-6); }
  });
  c.textAlign='right';
  [10,0,-10,-20,-30,-40,-50,-60].forEach(db=>{
    const y=Math.round(h-b-(db-SPEC_DB_MIN)/(SPEC_DB_MAX-SPEC_DB_MIN)*(h-t-b))+.5;
    c.strokeStyle=db===0?'rgba(255,255,255,.35)':TH.m('rgba(120,160,220,.10)');
    c.beginPath(); c.moveTo(l,y); c.lineTo(w-r,y); c.stroke();
    c.fillStyle=db===0?'#fff':TH.m('rgba(160,190,230,.6)'); c.fillText(String(db),l-4,y+3);
  });
  for(let ch=4;ch>=1;ch--) if(specVisible[ch]) drawSpecChannel(ch,w,h,l,t,b);
  updateSpecStats();
}
function drawSpecChannel(ch,w,h,l,t,b){
  const d=specSmoothData[ch], co=SPEC_COLORS[ch], c=specCtx;
  const yy=v=>h-b-(v/100)*(h-t-b), xx=i=>freqToX(SPEC_FREQS[i],w,l);
  if(!specFrozen) for(let i=0;i<7;i++) specPeak[ch][i]=Math.max(d[i],specPeak[ch][i]-.3);
  const path=()=>{ c.beginPath(); for(let i=0;i<7;i++){ const x=xx(i),y=yy(d[i]);
    if(!i) c.moveTo(x,y); else { const px=xx(i-1),py=yy(d[i-1]),cx=(px+x)/2; c.bezierCurveTo(cx,py,cx,y,x,y); } } };
  // isian gradasi
  path(); c.lineTo(xx(6),h-b); c.lineTo(xx(0),h-b); c.closePath();
  const g=c.createLinearGradient(0,t,0,h-b); g.addColorStop(0,co.stroke+'66'); g.addColorStop(1,co.stroke+'05');
  c.fillStyle=g; c.fill();
  // garis: glow lebar + inti
  path(); c.strokeStyle=co.stroke; c.lineWidth=5; c.globalAlpha=.18; c.stroke(); c.globalAlpha=1;
  path(); c.strokeStyle=co.stroke; c.lineWidth=2; c.shadowBlur=10; c.shadowColor=co.glow; c.stroke(); c.shadowBlur=0;
  // penahan puncak: titik kecil putih di atas tiap band
  for(let i=0;i<7;i++){
    const x=xx(i), py=yy(specPeak[ch][i]);
    c.fillStyle='rgba(255,255,255,.85)'; c.fillRect(x-4,py-1,8,2);
    c.beginPath(); c.arc(x,yy(d[i]),3.2,0,Math.PI*2); c.fillStyle=co.stroke; c.shadowBlur=8; c.shadowColor=co.glow; c.fill(); c.shadowBlur=0;
  }
}

/* ===== NOISE GATE (tab DYNAMICS, per OUT) ===== */
(function(){
  const $ = id => document.getElementById(id);
  const DEF = { gateOn:false, gateThresh:-60, gateAtk:5, gateRel:150 };
  function ensure(st){ for (const k in DEF) if (st[k] === undefined) st[k] = DEF[k]; }
  function build(){
    const panel = $('tab-dynamics'); if (!panel || $('gateToggle')) return;
    const card = document.createElement('div'); card.className = 'control-card';
    const row = (lab, id, mn, mx, v, step) => '<div class="peq-row compressor-row"><span class="peq-label">'+lab+'</span><input type="range" id="'+id+'" min="'+mn+'" max="'+mx+'" '+(step?'step="'+step+'" ':'')+'value="'+v+'" oninput="updateGate(\''+id+'\', this.value)"><div class="peq-text" id="'+id+'Val">'+v+'</div></div>';
    card.innerHTML = '<div class="card-header"><div class="card-title">NOISE GATE</div><button class="toggle-switch" id="gateToggle" onclick="toggleGate(this)">OFF</button></div>'
      + row('THR','gateThresh',-80,-20,-60) + row('ATK','gateAtk',1,50,5) + row('REL','gateRel',20,1000,150);
    panel.insertBefore(card, panel.firstChild);
  }
  window.toggleGate = function(btn){
    btn.classList.toggle('on'); const on = btn.classList.contains('on'); btn.innerText = on ? 'ON' : 'OFF';
    const st = globalState[currentOut]; ensure(st); st.gateOn = on;
    sendBLEData('OUT' + currentOut + '_GATE_ON,' + (on ? 1 : 0));
  };
  window.updateGate = function(id, val){
    const st = globalState[currentOut]; ensure(st);
    const map = { gateThresh:['gateThresh','GATE_THRESH'], gateAtk:['gateAtk','GATE_ATK'], gateRel:['gateRel','GATE_REL'] };
    const m = map[id]; if (!m) return;
    st[m[0]] = Number(val); if ($(id + 'Val')) $(id + 'Val').innerText = val;
    sendBLEData('OUT' + currentOut + '_' + m[1] + ',' + val);
  };
  function show(st){
    ensure(st); build();
    const b = $('gateToggle'); if (b) { b.className = st.gateOn ? 'toggle-switch on' : 'toggle-switch'; b.innerText = st.gateOn ? 'ON' : 'OFF'; }
    ['gateThresh','gateAtk','gateRel'].forEach(k => { if ($(k)) { $(k).value = st[k]; $(k+'Val').innerText = st[k]; } });
  }
  function wrap(name, fn){
    const o = window[name]; if (typeof o !== 'function') return;
    window[name] = function(){ const r = o.apply(this, arguments); try { fn.apply(this, arguments); } catch(e) {} return r; };
  }
  build();
  wrap('saveCurrentUI', function(){
    const st = globalState[currentOut]; if (!st || !$('gateToggle')) return; ensure(st);
    st.gateOn = $('gateToggle').classList.contains('on');
    st.gateThresh = Number($('gateThresh').value); st.gateAtk = Number($('gateAtk').value); st.gateRel = Number($('gateRel').value);
  });
  wrap('loadStateToUI', function(outNum){ const st = globalState[outNum]; if (st) show(st); });
  wrap('sendOutputStateToDevice', function(outNum, st){
    if (!st) return; ensure(st);
    sendBLEData('OUT' + outNum + '_GATE_ON,' + (st.gateOn ? 1 : 0));
    sendBLEData('OUT' + outNum + '_GATE_THRESH,' + st.gateThresh);
    sendBLEData('OUT' + outNum + '_GATE_ATK,' + st.gateAtk);
    sendBLEData('OUT' + outNum + '_GATE_REL,' + st.gateRel);
  });
})();

/* ===== DE-ESSER (tab DYNAMICS, per OUT) ===== */
(function(){
  const $ = id => document.getElementById(id);
  const DEF = { dsOn:false, dsFreq:6500, dsThresh:-28, dsAmt:8 };
  const KEYS = ['dsFreq','dsThresh','dsAmt'];
  function ensure(st){ for (const k in DEF) if (st[k] === undefined) st[k] = DEF[k]; }
  function build(){
    const panel = $('tab-dynamics'); if (!panel || $('dsToggle')) return;
    const card = document.createElement('div'); card.className = 'control-card';
    const row = (lab, id, mn, mx, v, step) => '<div class="peq-row compressor-row"><span class="peq-label">'+lab+'</span><input type="range" id="'+id+'" min="'+mn+'" max="'+mx+'" step="'+step+'" value="'+v+'" oninput="updateDeEss(\''+id+'\', this.value)"><div class="peq-text" id="'+id+'Val">'+v+'</div></div>';
    card.innerHTML = '<div class="card-header"><div class="card-title">DE-ESSER</div><button class="toggle-switch" id="dsToggle" onclick="toggleDeEss(this)">OFF</button></div>'
      + row('FREQ','dsFreq',2000,12000,6500,50) + row('THR','dsThresh',-60,-5,-28,1) + row('AMT','dsAmt',0,18,8,1);
    const g = $('gateToggle'); const gc = g && g.closest('.control-card');
    if (gc && gc.nextSibling) panel.insertBefore(card, gc.nextSibling); else panel.appendChild(card);
  }
  window.toggleDeEss = function(btn){
    btn.classList.toggle('on'); const on = btn.classList.contains('on'); btn.innerText = on ? 'ON' : 'OFF';
    const st = globalState[currentOut]; ensure(st); st.dsOn = on;
    sendBLEData('OUT' + currentOut + '_DS_ON,' + (on ? 1 : 0));
  };
  window.updateDeEss = function(id, val){
    const st = globalState[currentOut]; ensure(st);
    const map = { dsFreq:'DS_FREQ', dsThresh:'DS_THRESH', dsAmt:'DS_AMT' };
    if (!map[id]) return;
    st[id] = Number(val); if ($(id + 'Val')) $(id + 'Val').innerText = val;
    sendBLEData('OUT' + currentOut + '_' + map[id] + ',' + val);
  };
  function show(st){
    ensure(st); build();
    const b = $('dsToggle'); if (b) { b.className = st.dsOn ? 'toggle-switch on' : 'toggle-switch'; b.innerText = st.dsOn ? 'ON' : 'OFF'; }
    KEYS.forEach(k => { if ($(k)) { $(k).value = st[k]; $(k+'Val').innerText = st[k]; } });
  }
  function wrap(name, fn){
    const o = window[name]; if (typeof o !== 'function') return;
    window[name] = function(){ const r = o.apply(this, arguments); try { fn.apply(this, arguments); } catch(e) {} return r; };
  }
  build();
  wrap('saveCurrentUI', function(){
    const st = globalState[currentOut]; if (!st || !$('dsToggle')) return; ensure(st);
    st.dsOn = $('dsToggle').classList.contains('on');
    KEYS.forEach(k => { st[k] = Number($(k).value); });
  });
  wrap('loadStateToUI', function(outNum){ const st = globalState[outNum]; if (st) show(st); });
  wrap('sendOutputStateToDevice', function(outNum, st){
    if (!st) return; ensure(st);
    sendBLEData('OUT' + outNum + '_DS_ON,' + (st.dsOn ? 1 : 0));
    sendBLEData('OUT' + outNum + '_DS_FREQ,' + st.dsFreq);
    sendBLEData('OUT' + outNum + '_DS_THRESH,' + st.dsThresh);
    sendBLEData('OUT' + outNum + '_DS_AMT,' + st.dsAmt);
  });
})();

/* === DELAY 0-100 ms + tampilan jarak (meter) === */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  function fmt() {
    const s = $('delay'), l = $('delayVal'); if (!s || !l) return;
    const ms = Number(s.value) || 0;
    l.innerText = ms.toFixed(1) + ' ms';
    const info = $('delayDist');
    if (info) info.innerText = 'Setara jarak ≈ ' + (ms * 0.343).toFixed(2) + ' m  (suara 343 m/s)';
  }
  function bump(d) {
    const s = $('delay'); if (!s) return;
    let v = Math.round((Number(s.value) + d) * 10) / 10;
    v = Math.max(0, Math.min(100, v));
    s.value = v;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function init() {
    const s = $('delay'); if (!s || s.dataset.dly) return;
    s.dataset.dly = '1';
    s.max = '100'; s.min = '0'; s.step = '0.1';
    const card = s.closest('.control-card');
    if (card) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;justify-content:center;margin-top:8px;flex-wrap:wrap';
      [['-5', -5], ['-1', -1], ['+1', 1], ['+5', 5]].forEach(([t, d]) => {
        const b = document.createElement('button');
        b.className = 'step-btn'; b.type = 'button'; b.textContent = t + ' ms';
        b.style.cssText = 'min-width:56px;width:auto;padding:0 8px';
        b.onclick = () => bump(d);
        row.appendChild(b);
      });
      const info = document.createElement('div');
      info.id = 'delayDist';
      info.style.cssText = 'text-align:center;font-size:11px;opacity:.75;margin-top:6px';
      card.appendChild(row); card.appendChild(info);
    }
    s.addEventListener('input', () => setTimeout(fmt, 0));
    fmt();
  }
  const origLoad = window.loadStateToUI;
  if (typeof origLoad === 'function') {
    window.loadStateToUI = function () {
      const r = origLoad.apply(this, arguments);
      try { init(); fmt(); } catch (e) {}
      return r;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 300);
})();

/* === HALAMAN UTAMA: grafik respons gabungan OUT 1-4 (menggantikan osiloskop) === */
(function () {
  'use strict';
  const FS = 48000, F_MIN = 20, F_MAX = 20000, DB = 18;
  let lastKey = '', cursorX = null, bound = false;

  function mag2(type, f, f0, Q, g) {
    const w0 = 2 * Math.PI * f0 / FS, c = Math.cos(w0), s = Math.sin(w0), al = s / (2 * Q);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'nt') { b0 = 1; b1 = -2 * c; b2 = 1; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'ls' || type === 'hs') {
      const A = Math.pow(10, g / 40), t = 2 * Math.sqrt(A) * al;
      if (type === 'ls') { b0 = A * ((A + 1) - (A - 1) * c + t); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - t); a0 = (A + 1) + (A - 1) * c + t; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - t; }
      else { b0 = A * ((A + 1) + (A - 1) * c + t); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - t); a0 = (A + 1) - (A - 1) * c + t; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - t; }
    }
    else { const A = Math.pow(10, g / 40); b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    const w = 2 * Math.PI * f / FS, cw = Math.cos(w), sw = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    const nr = b0 + b1 * cw + b2 * c2, ni = -(b1 * sw + b2 * s2), dr = a0 + a1 * cw + a2 * c2, di = -(a1 * sw + a2 * s2);
    return (nr * nr + ni * ni) / (dr * dr + di * di);
  }
  function respDb2(st, f) {
    let m = 1;
    if (st.hpfOn) { for (const q of xoverQ(st.hpfSlope)) m *= mag2('hp', f, Number(st.hpfFreq) || 20, q); }
    if (st.lpfOn) { for (const q of xoverQ(st.lpfSlope)) m *= mag2('lp', f, Number(st.lpfFreq) || 20000, q); }
    for (let i = 1; i <= 7; i++) {
      const g = Number(st['p' + i + 'g']) || 0, ty = (Array.isArray(st.peqType) ? st.peqType[i - 1] : 0) || 0;
      if (ty === 3 || g !== 0) m *= mag2(['pk', 'ls', 'hs', 'nt'][ty] || 'pk', f, Number(st['p' + i + 'f']) || 1000, Math.max(0.3, Number(st['p' + i + 'q']) || 1), g);
    }
    return 10 * Math.log10(Math.max(m, 1e-12)) + (Number(st.gain) || 0);
  }

  function key(w, h) {
    let k = w + 'x' + h + 'c' + oscOutCanvas.width + '|' + (cursorX === null ? '' : Math.round(cursorX));
    for (let ch = 1; ch <= 4; ch++) {
      const st = globalState[ch]; if (!st) continue;
      k += '|' + (oscOutVisible[ch] ? 1 : 0) + (st.isMute ? 'm' : '') + st.routing + ':' +
        [st.hpfOn, st.hpfFreq, st.hpfSlope, st.lpfOn, st.lpfFreq, st.lpfSlope, st.gain,
         st.p1f, st.p1g, st.p1q, st.p2f, st.p2g, st.p2q, st.p3f, st.p3g, st.p3q, st.p4f, st.p4g, st.p4q,
         st.p5f, st.p5g, st.p5q, st.p6f, st.p6g, st.p6q, st.p7f, st.p7g, st.p7q, (st.peqType || []).join('')].join(',');
    }
    return k;
  }

  function bindCursor() {
    if (bound || !oscOutCanvas) return;
    bound = true;
    const set = e => {
      const r = oscOutCanvas.getBoundingClientRect();
      cursorX = Math.max(0, Math.min(r.width, e.clientX - r.left));
    };
    oscOutCanvas.style.touchAction = 'none';
    oscOutCanvas.addEventListener('pointerdown', set);
    oscOutCanvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') set(e); });
    oscOutCanvas.addEventListener('dblclick', () => { cursorX = null; });
  }

  window.drawOscOutFrame = function () {
    if (!oscOutCtx || !oscOutCanvas) return;
    bindCursor();
    const ctx = oscOutCtx, w = oscOutCanvas.clientWidth, h = oscOutCanvas.clientHeight;
    if (!w || !h) return;
    const k = key(w, h);
    if (k === lastKey) return;
    lastKey = k;

    const xOf = f => (Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)) * w;
    const fOf = x => F_MIN * Math.pow(F_MAX / F_MIN, Math.max(0, Math.min(1, x / w)));
    const yOf = db => h / 2 - (Math.max(-DB * 1.15, Math.min(DB * 1.15, db)) / DB) * (h / 2 - 10);

    ctx.clearRect(0, 0, w, h);
    ctx.shadowBlur = 0; ctx.setLineDash([]); ctx.globalAlpha = 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, TH.m('#0b1730')); bg.addColorStop(0.5, TH.m('#060d1c')); bg.addColorStop(1, TH.m('#0a1428'));
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, Math.max(w, h) * 0.6);
    glow.addColorStop(0, TH.m('rgba(0,150,255,.10)')); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1; ctx.font = '9px sans-serif'; ctx.textBaseline = 'middle';
    for (const db of [-18, -12, -6, 0, 6, 12, 18]) {
      const y = Math.round(yOf(db)) + .5;
      ctx.strokeStyle = db === 0 ? TH.m('rgba(160,190,230,.35)') : TH.m('rgba(120,160,220,.09)');
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      ctx.fillStyle = TH.m('rgba(170,195,230,.55)'); ctx.fillText((db > 0 ? '+' : '') + db, 3, y - 6);
    }
    ctx.textBaseline = 'alphabetic';
    for (const f of [30, 50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
      const x = Math.round(xOf(f)) + .5;
      ctx.strokeStyle = TH.m('rgba(120,160,220,.09)');
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      ctx.fillStyle = TH.m('rgba(170,195,230,.55)'); ctx.fillText(f >= 1000 ? (f / 1000) + 'k' : String(f), x + 2, h - 3);
    }

    const N = Math.max(80, Math.floor(w / 2));
    const readout = [];
    for (let ch = 1; ch <= 4; ch++) {
      const st = globalState[ch]; if (!st || !oscOutVisible[ch]) continue;
      const color = OSC_OUT_COLORS[ch];
      const dim = st.isMute || st.routing === 3;
      const pts = [];
      for (let i = 0; i <= N; i++) { const x = i / N * w; pts.push([x, yOf(respDb2(st, fOf(x)))]); }
      const path = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
      if (!dim) {   // isi lembut di bawah kurva
        const y0 = yOf(0), fg = ctx.createLinearGradient(0, 0, 0, h);
        fg.addColorStop(0, color); fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = fg;
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.lineTo(w, y0); ctx.lineTo(0, y0); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      ctx.globalAlpha = dim ? 0.35 : 1;
      if (dim) ctx.setLineDash([5, 4]);
      path(); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.globalAlpha = dim ? 0.07 : 0.16; ctx.stroke();
      path(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.globalAlpha = dim ? 0.4 : 1;
      ctx.shadowColor = color; ctx.shadowBlur = dim ? 0 : 11; ctx.lineWidth = 2.4; ctx.stroke(); ctx.shadowBlur = 0;
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      if (cursorX !== null) readout.push({ ch, color, db: respDb2(st, fOf(cursorX)) });
    }

    if (cursorX !== null) {
      const f = fOf(cursorX), x = Math.round(cursorX) + .5;
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); ctx.setLineDash([]);
      const label = (f >= 1000 ? (f / 1000).toFixed(2) + ' kHz' : Math.round(f) + ' Hz');
      const bw = 96, bx = cursorX > w / 2 ? cursorX - bw - 8 : cursorX + 8, by = 8, bh = 16 + readout.length * 13;
      ctx.fillStyle = TH.m('rgba(5,10,20,.88)'); ctx.strokeStyle = TH.m('rgba(160,190,230,.3)');
      ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx + .5, by + .5, bw, bh);
      ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(label, bx + 6, by + 12);
      ctx.font = '10px sans-serif';
      readout.forEach((r, i) => {
        ctx.fillStyle = r.color;
        ctx.fillText('OUT' + r.ch + '  ' + (r.db > 0 ? '+' : '') + r.db.toFixed(1) + ' dB', bx + 6, by + 26 + i * 13);
      });
    }
  };

  function relabel() {
    const hdr = document.querySelector('#main-graph-panel .osc-header span');
    if (hdr) hdr.textContent = 'RESPONS FREKUENSI 4-OUT';
    const fr = document.getElementById('osc-freeze-btn'); if (fr) fr.style.display = 'none';
    if (oscOutCanvas) oscOutCanvas.setAttribute('aria-label', 'Grafik respons frekuensi output 1 sampai 4');
    lastKey = '';
  }
  // Muat ulang gambar setelah state berubah (sinkron ESP, preset, dll.).
  const wrap = name => {
    const o = window[name]; if (typeof o !== 'function') return;
    window[name] = function () { const r = o.apply(this, arguments); lastKey = ''; return r; };
  };
  ['loadStateToUI', 'syncDashboardUI'].forEach(wrap);
  TH.hooks.push(function () { lastKey = ''; window.drawOscOutFrame(); });
  window.toggleOscFreeze = function () {};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', relabel); else relabel();
  setTimeout(relabel, 300);
})();

/* === NOISE GATE INPUT (satu pengaturan untuk L+R, berlaku ke semua OUT) === */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const DEF = { on: false, thresh: -60, atk: 3, rel: 250 };
  function G() {
    if (!inputState.G) inputState.G = Object.assign({}, DEF);
    for (const k in DEF) if (inputState.G[k] === undefined) inputState.G[k] = DEF[k];
    return inputState.G;
  }
  // muat dari penyimpanan SIMPAN (hanya L/R yang dimuat oleh pemuat lama)
  try {
    const d = JSON.parse(localStorage.getItem('DLMS_STATE_V2') || 'null');
    if (d && d.ins && d.ins.G) inputState.G = Object.assign({}, DEF, d.ins.G);
  } catch (e) {}

  function build() {
    const col = document.querySelector('#page-input-setting .controls-col');
    if (!col || $('inGateCard')) return;
    const row = (lab, id, mn, mx, v) => '<div class="peq-row compressor-row"><span class="peq-label">' + lab +
      '</span><input type="range" id="' + id + '" min="' + mn + '" max="' + mx + '" value="' + v +
      '" oninput="updateInGate(\'' + id + '\', this.value)"><div class="peq-text" id="' + id + 'Val">' + v + '</div></div>';
    const card = document.createElement('div');
    card.id = 'inGateCard'; card.className = 'control-card';
    card.innerHTML = '<div class="card-header"><div class="card-title">NOISE GATE INPUT (L+R)</div>' +
      '<button class="toggle-switch" id="inGateToggle" onclick="toggleInGate(this)">OFF</button></div>' +
      row('THR', 'inGateThresh', -80, -20, -60) + row('ATK', 'inGateAtk', 1, 50, 3) + row('REL', 'inGateRel', 20, 1000, 250) +
      '<div style="font-size:10px;opacity:.7;margin-top:6px;text-align:center">Menutup desis dari mixer saat musik jeda. Berlaku ke semua OUT.</div>';
    col.appendChild(card);
  }
  function show() {
    build(); const g = G();
    const b = $('inGateToggle');
    if (b) { b.className = g.on ? 'toggle-switch on' : 'toggle-switch'; b.innerText = g.on ? 'ON' : 'OFF'; }
    [['inGateThresh', g.thresh], ['inGateAtk', g.atk], ['inGateRel', g.rel]].forEach(([id, v]) => {
      if ($(id)) { $(id).value = v; $(id + 'Val').innerText = v; }
    });
  }
  window.__inGateShow = show;
  window.toggleInGate = function (btn) {
    btn.classList.toggle('on'); const on = btn.classList.contains('on'); btn.innerText = on ? 'ON' : 'OFF';
    G().on = on; sendBLEData('IN_GATE_ON,' + (on ? 1 : 0));
  };
  window.updateInGate = function (id, val) {
    const g = G(), v = Number(val);
    const map = { inGateThresh: ['thresh', 'IN_GATE_THRESH'], inGateAtk: ['atk', 'IN_GATE_ATK'], inGateRel: ['rel', 'IN_GATE_REL'] };
    const m = map[id]; if (!m) return;
    g[m[0]] = v; if ($(id + 'Val')) $(id + 'Val').innerText = val;
    sendBLEData(m[1] + ',' + v);
  };
  function sendGate() {
    const g = G();
    sendBLEData('IN_GATE_ON,' + (g.on ? 1 : 0));
    sendBLEData('IN_GATE_THRESH,' + g.thresh);
    sendBLEData('IN_GATE_ATK,' + g.atk);
    sendBLEData('IN_GATE_REL,' + g.rel);
  }
  const o = window.sendInputStateToDevice;
  if (typeof o === 'function') {
    window.sendInputStateToDevice = function (input) {
      const r = o.apply(this, arguments);
      if (input === 'L') { try { sendGate(); } catch (e) {} }
      return r;
    };
  }
  ['openInputSetting', 'switchInputTab', 'loadInputUI'].forEach(n => {
    const f = window[n]; if (typeof f !== 'function') return;
    window[n] = function () { const r = f.apply(this, arguments); setTimeout(show, 0); return r; };
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  setTimeout(show, 400);
})();

/* === NAMA PRESET P1-P4 (tekan lama tombol untuk ganti nama; nama ikut tersimpan di dalam preset) === */
(function () {
  'use strict';
  const KEY = n => 'DLMS_PRESET_' + n;
  const btn = n => document.getElementById('preset-btn-p' + n);
  function read(n) { try { return JSON.parse(localStorage.getItem(KEY(n)) || 'null'); } catch (e) { return null; } }
  function nameOf(n) { const d = read(n); return (d && typeof d.name === 'string' && d.name.trim()) ? d.name.trim() : ''; }
  function refresh() {
    for (let n = 1; n <= 4; n++) {
      const b = btn(n); if (!b) continue;
      const nm = nameOf(n);
      b.textContent = nm ? nm : 'P' + n;
      b.title = 'P' + n + (nm ? ' – ' + nm : '') + ' (tekan lama untuk ganti nama)';
    }
  }
  function ask(n) {
    const d = read(n);
    if (!d) { showToast('⚠️ P' + n + ' masih kosong. Simpan dulu (SAVE → P' + n + '), baru ganti nama.'); return; }
    const old = document.getElementById('presetNameModal'); if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'presetNameModal';
    m.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;background:rgba(0,0,0,.7);z-index:10000;display:flex;align-items:center;justify-content:center';
    m.innerHTML = '<div style="background:var(--t-0c1426);border:1px solid var(--t-1e90ff);border-radius:14px;padding:16px;width:min(86vw,320px);box-shadow:0 8px 30px rgba(0,0,0,.6)">' +
      '<div style="font-weight:700;color:var(--t-00e5ff);margin-bottom:10px;font-size:13px;letter-spacing:1px">NAMA PRESET P' + n + '</div>' +
      '<input id="presetNameInput" type="text" maxlength="12" placeholder="mis. KONSER" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid var(--t-2a3a5a);background:var(--t-050b16);color:#fff;font-size:15px;outline:none">' +
      '<div style="font-size:10px;opacity:.65;margin:6px 0 12px">Maks 12 huruf. Kosongkan untuk kembali ke "P' + n + '".</div>' +
      '<div style="display:flex;gap:8px"><button id="presetNameCancel" style="flex:1;padding:10px;border-radius:8px;border:1px solid var(--t-2a3a5a);background:transparent;color:var(--t-9fb3d1);font-weight:700">BATAL</button>' +
      '<button id="presetNameOk" style="flex:1;padding:10px;border-radius:8px;border:0;background:var(--t-00e5ff);color:var(--t-001018);font-weight:800">SIMPAN NAMA</button></div></div>';
    document.body.appendChild(m);
    const inp = document.getElementById('presetNameInput');
    inp.value = nameOf(n); setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 50);
    const close = () => m.remove();
    document.getElementById('presetNameCancel').onclick = close;
    m.addEventListener('click', e => { if (e.target === m) close(); });
    const ok = () => {
      const cur = read(n); if (!cur) { close(); return; }
      const v = inp.value.replace(/[<>]/g, '').trim().slice(0, 12);
      if (v) cur.name = v; else delete cur.name;
      try { localStorage.setItem(KEY(n), JSON.stringify(cur)); } catch (e) {}
      close(); refresh();
      showToast(v ? '✓ P' + n + ' diberi nama "' + v + '"' : '✓ Nama P' + n + ' dikembalikan');
    };
    document.getElementById('presetNameOk').onclick = ok;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
  }
  let timer = null, suppress = false;
  function bind() {
    for (let n = 1; n <= 4; n++) {
      const b = btn(n); if (!b || b.dataset.pn) continue;
      b.dataset.pn = '1';
      const start = () => { clearTimeout(timer); timer = setTimeout(() => { suppress = true; ask(n); }, 600); };
      const stop = () => clearTimeout(timer);
      b.addEventListener('pointerdown', start);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
      b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('click', e => {
        if (suppress) { suppress = false; e.stopImmediatePropagation(); e.preventDefault(); }
      }, true);
    }
  }
  // nama dipertahankan saat preset ditimpa dengan SAVE
  const oh = window.handlePresetClick;
  if (typeof oh === 'function') {
    window.handlePresetClick = function (n) {
      const keep = nameOf(n), wasSave = (typeof saveMode !== 'undefined') && saveMode;
      const r = oh.apply(this, arguments);
      if (wasSave) {
        const d = read(n);
        if (d && keep) { d.name = keep; try { localStorage.setItem(KEY(n), JSON.stringify(d)); } catch (e) {} }
        refresh();
      }
      return r;
    };
  }
  const orf = window.refreshEffectsPage;
  if (typeof orf === 'function') window.refreshEffectsPage = function () { const r = orf.apply(this, arguments); refresh(); return r; };
  function init() {
    bind(); refresh();
    const hint = Array.from(document.querySelectorAll('#page-presets div')).find(e => /^\s*Tekan\s+SAVE/i.test(e.textContent || '') && !e.querySelector('div'));
    if (hint && !document.getElementById('presetRenameHint')) {
      const h = document.createElement('div'); h.id = 'presetRenameHint';
      h.style.cssText = 'font-size:10px;opacity:.7;margin-top:4px;text-align:center';
      h.textContent = 'Tekan lama P1–P4 untuk ganti nama';
      hint.parentNode.insertBefore(h, hint.nextSibling);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 400);
})();

/* === QUICK SCENES 7 BAND: tiap scene mengatur semua 7 band EQ di tiap OUT (tidak menumpuk) === */
(function () {
  'use strict';
  // Urutan band: 1..7. Tiap entri [freq, gain dB, Q]. Band yang tidak disebut = 0 dB (freq standar).
  const STD = [[100,0,1],[1000,0,1],[5000,0,1],[250,0,1],[2000,0,1],[8000,0,1],[12000,0,1]];
  const mk = o => { const a = STD.map(x => x.slice()); for (const k in o) a[k - 1] = o[k]; return a; };
  // Peran OUT: mid = OUT1/OUT2 (mid-high), low = OUT3, sub = OUT4
  const SC = {
    flat:   { mid: mk({}), low: mk({}), sub: mk({}) },
    bass: {
      mid: mk({1:[100,2,1],4:[250,-1,1]}),
      low: mk({1:[80,5,0.9],4:[160,2,1]}),
      sub: mk({1:[50,6,0.8],4:[80,3,1.2]})
    },
    vocal: {
      mid: mk({1:[100,-2,1],4:[250,-2,1.2],2:[1000,2,1],5:[2000,3,1],3:[5000,1.5,1],6:[8000,1,1]}),
      low: mk({1:[100,-1,1],4:[250,-2,1.2]}),
      sub: mk({1:[60,-2,1]})
    },
    rock: {
      mid: mk({1:[100,2,1],4:[250,-1,1],2:[1000,-1,0.8],5:[2000,2,1],3:[5000,3,1],6:[8000,2,1],7:[12000,1,1]}),
      low: mk({1:[80,4,1],4:[160,2,1]}),
      sub: mk({1:[55,5,0.9]})
    },
    electronic: {
      mid: mk({1:[100,-2,1],4:[250,-2,1],2:[1000,-1,1],5:[3000,1,1],3:[5000,2,1],6:[8000,3,0.9],7:[12000,3,0.8]}),
      low: mk({1:[70,3,1],4:[150,1,1]}),
      sub: mk({1:[50,6,0.8],4:[80,2,1.2]})
    },
    acoustic: {
      mid: mk({1:[100,1,1],2:[1000,1,1],5:[2000,1,1],3:[5000,1,1],6:[8000,1.5,0.7],7:[12000,1,0.7]}),
      low: mk({1:[90,2,1]}),
      sub: mk({1:[60,2,1]})
    }
  };
  const NAMES = { flat:'FLAT', bass:'BASS', vocal:'VOCAL', rock:'ROCK', electronic:'EDM', acoustic:'JAZZ' };
  const role = ch => ch <= 2 ? 'mid' : (ch === 3 ? 'low' : 'sub');

  window.applyScene = function (name) {
    const sc = SC[name]; if (!sc) return;
    for (let ch = 1; ch <= 4; ch++) {
      const st = globalState[ch]; if (!st) continue;
      const bands = sc[role(ch)];
      bands.forEach((b, i) => {
        const n = i + 1;
        st['p' + n + 'f'] = b[0]; st['p' + n + 'g'] = b[1]; st['p' + n + 'q'] = b[2];
        sendBLEData('OUT' + ch + '_PEQ' + n + 'FREQ,' + b[0]);
        sendBLEData('OUT' + ch + '_PEQ' + n + 'GAIN,' + b[1]);
        sendBLEData('OUT' + ch + '_PEQ' + n + 'Q,' + b[2]);
        if (!Array.isArray(st.peqType)) st.peqType = [0,0,0,0,0,0,0];
        if (st.peqType[i]) { st.peqType[i] = 0; sendBLEData('OUT' + ch + '_PEQ' + n + 'TYPE,0'); }
      });
    }
    activeScene = name; activeUserPreset = null;
    document.querySelectorAll('.scene-card').forEach(c => c.classList.toggle('active', c.dataset.scene === name));
    document.querySelectorAll('.preset-large-btn').forEach(b => b.classList.remove('active'));
    try { loadStateToUI(currentOut); } catch (e) {}
    try { syncDashboardUI(); } catch (e) {}
    try { buildMixer(); } catch (e) {}
    showToast('🎨 Scene "' + (NAMES[name] || name) + '" aktif (7 band). Simpan ke P1–P4 atau tekan SIMPAN agar permanen.');
  };
})();

/* === PANDUAN: isi diperbarui sesuai fitur terbaru (kartu lipat) === */
(function () {
  'use strict';
  const S = [
    ['🔗', 'Menghubungkan & nama perangkat', `
      <p>Tekan <span class="highlight">CONNECT</span> di pojok kanan atas untuk menyambung ke ESP32-S3 lewat BLE (tanpa PIN).</p>
      <p>Ketuk tulisan <b>DLMS CUSTOM</b> di kiri atas untuk mengganti nama perangkat.</p>`],
    ['🎚️', 'INPUT L / INPUT R', `
      <ul>
        <li><b>TRIM</b>: penguat awal sinyal masuk (-20 sampai +20 dB).</li>
        <li><b>MUTE</b> dan <b>1 band EQ</b> per input.</li>
        <li><b>NOISE GATE INPUT</b>: menutup desis dari mixer saat musik jeda. Berlaku ke semua OUT.</li>
      </ul>
      <div class="tip">Setelah selesai, tekan <b>SIMPAN</b> di pojok atas halaman agar tersimpan di aplikasi dan ESP32.</div>`],
    ['🔊', 'OUT 1 – OUT 4 (berdiri sendiri)', `
      <p>Tiap OUT punya pengaturan sendiri dan tidak mempengaruhi OUT lain. Tab di tiap OUT:</p>
      <ul>
        <li><b>FILTER</b>: HPF dan LPF, slope 12, 24, 36, atau 48 dB/oktaf. Pasangan 24 dan 48 dB: fase sama. Pasangan 36 dB: balik FASE pada salah satu OUT.</li>
        <li><b>EQ</b>: 7 band parametrik. Tiap band punya frekuensi, gain, dan Q.</li>
        <li><b>DYNAMICS</b>: noise gate, kompresor, dan limiter.</li>
        <li><b>DELAY</b>: 0–100 ms (ada tampilan jarak dalam meter) dan gain output.</li>
      </ul>
      <p>Tombol <b>MUTE</b> dan <b>fase 0°/180°</b> ada di dalam halaman OUT dan di mixer VOLUME.</p>`],
    ['📈', 'Grafik respons (halaman utama)', `
      <p>Menampilkan kurva respons keempat OUT sekaligus (filter + EQ + gain). Tombol OUT1–OUT4 di bawah grafik menyembunyikan atau menampilkan tiap kurva.</p>
      <p>Sentuh atau geser jari di grafik untuk melihat frekuensi dan nilai dB tiap OUT. Ketuk dua kali untuk menghilangkan garis.</p>
      <p>OUT yang di-mute atau routing-nya OFF tampil putus-putus.</p>`],
    ['💾', 'Menyimpan pengaturan', `
      <p>Hanya ada dua cara menyimpan:</p>
      <ul>
        <li><b>SIMPAN</b> di halaman OUT atau INPUT: menyimpan di aplikasi dan di ESP32 (tetap ada walau dimatikan).</li>
        <li><b>Preset P1–P4</b>: tekan <b>SAVE</b> di halaman utama lalu pilih P1–P4. Isinya semua OUT, input, master, dan bypass. Tekan lama tombol P untuk memberi nama.</li>
      </ul>
      <div class="warn">Perubahan yang belum disimpan hilang saat ESP32 dimatikan. Scene juga hanya sementara sampai disimpan.</div>`],
    ['🎨', 'EFFECTS: Scene & Bypass', `
      <p><b>Quick Scenes</b> (FLAT, BASS, VOCAL, ROCK, EDM, JAZZ) mengatur 7 band EQ di semua OUT sesuai perannya (mid-high, low, sub). Gain OUT tidak diubah.</p>
      <p><b>BYPASS ALL EFFECTS</b> melewati PEQ, noise gate, dan kompresor di OUT. Crossover (HPF/LPF) dan limiter tetap aktif untuk melindungi speaker.</p>`],
    ['🎛️', 'VOLUME, ROUTING, SYSTEM', `
      <ul>
        <li><b>VOLUME</b>: mixer vertikal, geser fader tiap OUT.</li>
        <li><b>ROUTING</b>: pilih tiap OUT mengambil L, R, atau L+R, atau OFF.</li>
        <li><b>SYSTEM</b>: status BLE, versi firmware, jumlah preset, reset.</li>
      </ul>`],
    ['🎤', 'TEST TONE, RTA, MONITOR, SPEKTRUM', `
      <ul>
        <li><b>TEST TONE</b>: pink noise atau sinus untuk mengecek speaker.</li>
        <li><b>RTA</b> (tombol di dasbor): pakai mikrofon HP untuk melihat frekuensi suara di ruangan.</li>
        <li><b>MONITOR</b>: meter, osiloskop, dan clip counter.</li>
        <li><b>SPEKTRUM</b>: tampilan frekuensi per OUT.</li>
      </ul>
      <div class="warn">Turunkan volume ampli sebelum menyalakan test tone.</div>`],
    ['🔇', 'Mengatasi desis (noise)', `
      <ul>
        <li>Naikkan level output mixer, lalu turunkan TRIM input di aplikasi. Sinyal yang kuat membuat desis lebih kecil.</li>
        <li>Matikan atau turunkan gain channel mixer yang tidak dipakai.</li>
        <li>Nyalakan <b>NOISE GATE INPUT</b> dan naikkan THR sampai desis hilang saat musik jeda.</li>
        <li>Kalau mixer langsung ke ampli juga berdesis, sumber desisnya dari mixer.</li>
      </ul>`]
  ];
  function build() {
    const box = document.querySelector('#page-guide .guide-content');
    if (!box || box.dataset.v2) return;
    box.dataset.v2 = '1';
    box.innerHTML = S.map((s, i) =>
      '<details' + (i === 0 ? ' open' : '') + '><summary><span>' + s[0] + '</span><span>' + (i + 1) + '. ' + s[1] + '</span></summary><div class="gbody">' + s[2] + '</div></details>'
    ).join('');
  }
  const o = window.showPage;
  if (typeof o === 'function') {
    window.showPage = function (id) { const r = o.apply(this, arguments); if (id === 'page-guide') build(); return r; };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  setTimeout(build, 400);
})();

/* ===== TOMBOL FISIK (FINAL-13): lencana MUTE saat tombol POWER di perangkat dipakai ===== */
(function () {
  'use strict';
  let badge = null;
  function ensure() {
    if (badge) return badge;
    badge = document.createElement('div');
    badge.id = 'hwMuteBadge';
    badge.textContent = '🔇 MUTE SEMUA OUT — ketuk untuk menyalakan';
    badge.style.cssText = 'display:none;position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:99999;' +
      'padding:8px 16px;border-radius:999px;font:700 12px system-ui,sans-serif;letter-spacing:.5px;color:#fff;' +
      'background:linear-gradient(135deg,#ff3d57,#b3122a);box-shadow:0 4px 18px rgba(255,61,87,.45);cursor:pointer;' +
      'border:1px solid rgba(255,255,255,.25);white-space:nowrap';
    badge.addEventListener('click', function () { sendBLEData('HW_MUTE,0'); });
    document.body.appendChild(badge);
    return badge;
  }
  window.__hwMuteShow = function (on) { ensure().style.display = on ? 'block' : 'none'; };
})();


/* ===== SPEKTRUM PER OUT (29 pita 1/3 oktaf, 20 Hz - 12,5 kHz): tombol di halaman tiap OUT ===== */
(function(){
  const FC = [20,25,31.5,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500];
  const LABEL_AT = {0:'20',4:'50',6:'80',8:'125',10:'200',12:'315',14:'500',16:'800',18:'1.25k',20:'2k',22:'3.15k',24:'5k',26:'8k',28:'12.5k'};
  const N = FC.length, SEG = 26;
  let ov = null, cv = null, ctx = null, out = 1, raf = 0, keep = 0;
  let val = new Array(N).fill(0), peak = new Array(N).fill(0), peakT = new Array(N).fill(0);
  let holdOn = true, frozen = false, lastData = 0, autoScale = true, refDb = -40, refT = 0;
  const RANGE = 50;   // tinggi layar = 50 dB (mode otomatis)
  const css = (e, t) => { e.style.cssText = t; return e; };
  const btnCss = 'background:var(--t-0d1627);color:var(--t-00e5ff);border:1px solid var(--t-00e5ff);border-radius:6px;padding:6px 10px;font-size:11px;font-weight:bold;cursor:pointer;';

  function send(n) { try { if (isBLEConnected()) sendBLEData('SPEC_OUT,' + n); } catch (e) {} }
  function setOut(n) {
    out = n; val.fill(0); peak.fill(0); peakT.fill(0);
    ov.querySelectorAll('[data-out]').forEach(b => { const on = Number(b.dataset.out) === n; b.style.background = on ? TH.m('#00e5ff') : TH.m('#0d1627'); b.style.color = on ? '#000' : TH.m('#00e5ff'); });
    ov.querySelector('#specTitle').textContent = 'SPECTRUM OUT ' + n;
    send(n);
  }
  function build() {
    ov = css(document.createElement('div'), 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9000;background:var(--t-050a14);display:none;flex-direction:column;padding:8px;padding-top:max(env(safe-area-inset-top, 0px), ' + (window.Capacitor ? 26 : 8) + 'px);box-sizing:border-box;font-family:inherit;');
    const top = css(document.createElement('div'), 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;');
    top.innerHTML = '<div id="specTitle" style="color:var(--t-00e5ff);font-weight:bold;font-size:13px;letter-spacing:1px;margin-right:auto;text-shadow:0 0 8px var(--t-00e5ff)">SPECTRUM OUT 1</div>';
    for (let i = 1; i <= 4; i++) { const b = document.createElement('button'); b.dataset.out = i; b.textContent = 'OUT ' + i; b.style.cssText = btnCss; b.onclick = () => setOut(i); top.appendChild(b); }
    const bHold = document.createElement('button'); bHold.textContent = 'TAHAN PUNCAK'; bHold.style.cssText = btnCss;
    const paint = () => { bHold.style.background = holdOn ? '#00ff88' : TH.m('#0d1627'); bHold.style.color = holdOn ? '#000' : TH.m('#00e5ff'); };
    bHold.onclick = () => { holdOn = !holdOn; if (!holdOn) peak.fill(0); paint(); }; paint();
    const bReset = document.createElement('button'); bReset.textContent = 'RESET PUNCAK'; bReset.style.cssText = btnCss; bReset.onclick = () => { peak.fill(0); peakT.fill(0); };
    const bFreeze = document.createElement('button'); bFreeze.textContent = 'BEKUKAN'; bFreeze.style.cssText = btnCss;
    bFreeze.onclick = () => { frozen = !frozen; bFreeze.style.background = frozen ? '#ffaa00' : TH.m('#0d1627'); bFreeze.style.color = frozen ? '#000' : TH.m('#00e5ff'); };
    const bScale = document.createElement('button'); bScale.style.cssText = btnCss;
    const paintS = () => { bScale.textContent = autoScale ? 'SKALA: OTOMATIS' : 'SKALA: TETAP'; };
    bScale.onclick = () => { autoScale = !autoScale; paintS(); }; paintS();
    const bClose = document.createElement('button'); bClose.textContent = '✕'; bClose.style.cssText = btnCss + 'border-color:#ff0033;color:#ff0033;'; bClose.onclick = close;
    [bScale, bHold, bReset, bFreeze, bClose].forEach(b => top.appendChild(b));
    ov.appendChild(top);
    cv = css(document.createElement('canvas'), 'flex:1;width:100%;min-height:0;background:var(--t-07101f);border:1px solid var(--t-1b2b47);border-radius:8px;');
    ov.appendChild(cv);
    const info = css(document.createElement('div'), 'color:var(--t-8ab4f8);font-size:10px;margin-top:4px;text-align:center;');
    info.id = 'specInfo'; ov.appendChild(info);
    document.body.appendChild(ov);
    ctx = cv.getContext('2d');
  }
  function resize() {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    cv.width = Math.max(10, Math.round(r.width * d)); cv.height = Math.max(10, Math.round(r.height * d));
  }
  function colorFor(f) { return f > 0.85 ? '#ff0033' : f > 0.68 ? '#ffaa00' : f > 0.5 ? '#d7ff00' : '#00ff88'; }
  function draw() {
    raf = requestAnimationFrame(draw);
    if (!ov || ov.style.display === 'none') return;
    if (cv.width < 20 || Math.abs(cv.getBoundingClientRect().width * (window.devicePixelRatio || 1) - cv.width) > 2) resize();
    const W = cv.width, H = cv.height, d = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, W, H);
    const padL = 34 * d, padB = 22 * d, padT = 8 * d, padR = 8 * d;
    const aw = W - padL - padR, ah = H - padT - padB, bw = aw / N, now = performance.now();
    // skala: OTOMATIS = puncak terkuat ada di kotak ke-23 dari 26 (sisa 3 kotak untuk puncak); TETAP = -60..0 dBFS
    const dbOf = v => v * 0.7 - 60;
    const SEGN = SEG;
    let top, R;
    if (autoScale) {
      let mx = -99; for (let i = 0; i < N; i++) mx = Math.max(mx, dbOf(val[i]));
      const dt = refT ? Math.min(0.2, (now - refT) / 1000) : 0; refT = now;
      if (mx > refDb) refDb = mx; else refDb = Math.max(-45, refDb - 2 * dt);   // turun pelan (±2 dB/detik)
      R = RANGE; top = refDb + 3 * R / SEGN;
    } else { top = 0; R = 60; }
    const fOf = db => Math.max(0, Math.min(1, (db - (top - R)) / R));
    ctx.font = (9 * d) + 'px sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let t = Math.floor(top / 10) * 10; t >= top - R; t -= 10) {
      const y = padT + ah * (1 - fOf(t));
      ctx.strokeStyle = TH.m('#13233d'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = TH.m('#6f8fbf'); ctx.fillText(String(t), padL - 4 * d, y);
    }
    const segH = ah / SEG;
    for (let i = 0; i < N; i++) {
      const f = fOf(dbOf(val[i])), lit = Math.round(f * SEG);
      const x = padL + i * bw + bw * 0.12, w = bw * 0.76;
      for (let k = 0; k < SEG; k++) {
        const y = padT + ah - (k + 1) * segH;
        ctx.fillStyle = k < lit ? colorFor((k + 1) / SEG) : TH.m('#0e1a30');
        ctx.fillRect(x, y + segH * 0.12, w, segH * 0.76);
      }
      if (holdOn && peak[i] > 0) {
        const y = padT + ah * (1 - fOf(dbOf(peak[i])));
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - d, w, 2 * d);
      }
      if (LABEL_AT[i] !== undefined) {
        ctx.fillStyle = TH.m('#8ab4f8'); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(LABEL_AT[i], x + w / 2, padT + ah + 4 * d);
      }
    }
    const info = document.getElementById('specInfo');
    if (info) {
      let mi = 0; for (let i = 1; i < N; i++) if (val[i] > val[mi]) mi = i;
      const live = now - lastData < 1500;
      info.textContent = !isBLEConnected() ? 'ESP32 belum tersambung' : !live ? 'Menunggu data dari ESP32…' :
        'Puncak ≈ ' + (FC[mi] >= 1000 ? (FC[mi] / 1000) + ' kHz' : FC[mi] + ' Hz') + '  ·  ' + (val[mi] / 100 * 70 - 60).toFixed(0) + ' dBFS' + (frozen ? '  ·  DIBEKUKAN' : '');
    }
  }
  window.__specFeed = function(text) {
    const m = /^SPEC:(\d):([\d,]+)$/.exec(text); if (!m) return;
    if (!ov || ov.style.display === 'none' || Number(m[1]) !== out) return;
    const a = m[2].split(',').map(Number); if (a.length !== N) return;
    lastData = performance.now();
    if (frozen) return;
    const now = lastData;
    for (let i = 0; i < N; i++) {
      const v = Math.max(0, Math.min(100, a[i]));
      val[i] = v > val[i] ? v : val[i] * 0.78 + v * 0.22;      // naik cepat, turun halus
      if (v >= peak[i]) { peak[i] = v; peakT[i] = now; }
      else if (now - peakT[i] > 1500) peak[i] = Math.max(v, peak[i] - 1.5);
    }
  };
  function open() {
    if (!ov) build();
    ov.style.display = 'flex'; frozen = false;
    resize(); setOut(typeof currentOut === 'number' ? currentOut : 1);
    clearInterval(keep); keep = setInterval(() => send(out), 3000);   // pastikan ESP32 tetap mengirim (dan sambung ulang)
    if (!raf) draw();
    if (!isBLEConnected()) showToast('ESP32 belum tersambung: spektrum belum bisa tampil.');
  }
  function close() {
    if (ov) ov.style.display = 'none';
    clearInterval(keep); send(0);
  }
  window.openOutSpectrum = open;
  window.closeOutSpectrum = close;
  window.__specTest = function(a) { lastData = performance.now(); a.forEach((v, i) => { val[i] = v; peak[i] = Math.max(peak[i], v); }); };
  function addBtn() {
    const h = document.querySelector('#page-setting .setting-header'); if (!h || document.getElementById('outSpecBtn')) return;
    const b = document.createElement('button');
    b.id = 'outSpecBtn'; b.className = 'link-btn save-out-btn'; b.textContent = '📊 SPECTRUM';
    b.addEventListener('click', open);
    h.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBtn); else addBtn();
})();

/* ===== HALAMAN PENUH PER FUNGSI OUT: FILTER / EQ / DYNAMICS / DELAY =====
   Tombol FILTER/EQ/DYNAMICS/DELAY di halaman OUT membuka halaman layar penuh.
   Halaman ini hanya "layar kendali": semua nilai tetap lewat kontrol lama (slider/tombol asli),
   jadi penyimpanan, sinkron ESP32, dan perintah BLE tidak berubah. */
(function(){
  const FS = 48000, COLORS = ['#ff4d6d','#ffa94d','#ffe14d','#4dff88',TH.m('#4dd9ff'),TH.m('#6d8bff'),'#d36dff'];
  const $ = id => document.getElementById(id);
  const fmtF = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2).replace(/\.?0+$/, '') + 'k' : String(Math.round(f));
  let ov = null, body = null, titleEl = null, cur = 'eq', pageObj = null, timer = 0, busy = 0;
  const outNow = () => (typeof currentOut === 'number' ? currentOut : 1);
  const CP = () => window.innerHeight < 520;   // layar pendek (HP mendatar): tampilan dipadatkan

  /* ---------- dasar: tulis nilai ke kontrol asli ---------- */
  function setSrc(id, v) {
    const e = $(id); if (!e) return;
    const min = Number(e.min), max = Number(e.max), step = Number(e.step) || 1;
    v = Math.max(min, Math.min(max, Math.round(v / step) * step));
    e.value = String(v);
    e.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const getSrc = id => { const e = $(id); return e ? Number(e.value) : 0; };
  const isOn = id => { const e = $(id); return !!(e && e.classList.contains('on')); };
  const clickSrc = id => { const e = $(id); if (e) e.click(); };
  function slopeOf(type) {
    const b = [...document.querySelectorAll('#tab-filter .slope-btn')].filter(x => (x.getAttribute('onclick') || '').includes("'" + type + "'"));
    const a = b.find(x => x.classList.contains('active')); return { btns: b, val: a ? Number(a.textContent) : 24 };
  }

  /* ---------- matematika respons ---------- */
  function magBq(b0, b1, b2, a0, a1, a2, w) {
    const c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    const nr = b0 + b1 * c1 + b2 * c2, ni = -(b1 * s1 + b2 * s2);
    const dr = a0 + a1 * c1 + a2 * c2, di = -(a1 * s1 + a2 * s2);
    return Math.sqrt((nr * nr + ni * ni) / (dr * dr + di * di));
  }
  function peakDb(f, g, q, fx) {
    if (!g) return 0;
    const A = Math.pow(10, g / 40), w0 = 2 * Math.PI * f / FS, al = Math.sin(w0) / (2 * q), c = Math.cos(w0);
    return 20 * Math.log10(magBq(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A, 2 * Math.PI * fx / FS));
  }
  function passDb(type, f, slope, fx) {
    const w0 = 2 * Math.PI * f / FS, c = Math.cos(w0), w = 2 * Math.PI * fx / FS;
    let db = 0;
    for (const q of xoverQ(slope)) {
      const al = Math.sin(w0) / (2 * q), a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
      const m = type === 'HPF' ? magBq((1 + c) / 2, -(1 + c), (1 + c) / 2, a0, a1, a2, w) : magBq((1 - c) / 2, 1 - c, (1 - c) / 2, a0, a1, a2, w);
      db += 20 * Math.log10(m);
    }
    return db;
  }
  // jenis band: 0 PEAK, 1 LOW SHELF, 2 HIGH SHELF, 3 NOTCH (disimpan di globalState[out].peqType)
  const TYPE_NAMES = ['PEAK', 'LOW SHELF', 'HIGH SHELF', 'NOTCH'];
  function getType(n) { try { const a = globalState[outNow()].peqType; return (Array.isArray(a) ? a[n - 1] : 0) || 0; } catch (e) { return 0; } }
  function setType(n, t) {
    const o = outNow(), st = globalState[o]; if (!st) return;
    if (!Array.isArray(st.peqType)) st.peqType = [0, 0, 0, 0, 0, 0, 0];
    st.peqType[n - 1] = t;
    try { sendBLEData('OUT' + o + '_PEQ' + n + 'TYPE,' + t); } catch (e) {}
    try { localStorage.setItem('DLMS_STATE_V2', JSON.stringify({ outs: globalState, ins: inputState })); } catch (e) {}
  }
  function bands() {
    const r = [];
    for (let n = 1; n <= 7; n++) r.push({ n, t: getType(n), f: getSrc('peq' + n + '_freq'), g: getSrc('peq' + n + '_gain'), q: getSrc('peq' + n + '_q') / 10 || 1 });
    return r;
  }
  function bandDb(b, fx) {
    if (b.t === 0) return peakDb(b.f, b.g, b.q, fx);
    const w0 = 2 * Math.PI * b.f / FS, c = Math.cos(w0), al = Math.sin(w0) / (2 * b.q), w = 2 * Math.PI * fx / FS;
    let b0, b1, b2, a0, a1, a2;
    if (b.t === 3) { b0 = 1; b1 = -2 * c; b2 = 1; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else {
      const A = Math.pow(10, b.g / 40), t = 2 * Math.sqrt(A) * al;
      if (b.t === 1) { b0 = A * ((A + 1) - (A - 1) * c + t); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - t); a0 = (A + 1) + (A - 1) * c + t; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - t; }
      else { b0 = A * ((A + 1) + (A - 1) * c + t); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - t); a0 = (A + 1) - (A - 1) * c + t; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - t; }
    }
    return 20 * Math.log10(Math.max(1e-6, magBq(b0, b1, b2, a0, a1, a2, w)));
  }
  function totalDb(fx, withBands, withFilters) {
    let d = 0;
    if (withBands) for (const b of bands()) d += bandDb(b, fx);
    if (withFilters) {
      if (isOn('hpfToggle')) d += passDb('HPF', getSrc('hpfFreq'), slopeOf('HPF').val, fx);
      if (isOn('lpfToggle')) d += passDb('LPF', getSrc('lpfFreq'), slopeOf('LPF').val, fx);
    }
    return d;
  }

  /* ---------- komponen UI ---------- */
  function el(tag, css, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html !== undefined) e.innerHTML = html; return e; }
  function card(title, color) {
    const k = CP();
    const c = el('div', 'background:linear-gradient(180deg,var(--t-0f2142) 0%,var(--t-0a1630) 100%);border:1px solid var(--t-214677);box-shadow:inset 0 1px 0 rgba(var(--r-140-190-255),.18),0 0 14px rgba(var(--r-0-110-255),.12);border-radius:10px;padding:' + (k ? '3px 6px' : '8px 10px') + ';margin-bottom:' + (k ? 3 : 8) + 'px;');
    const h = el('div', 'display:flex;align-items:center;justify-content:space-between;margin-bottom:' + (k ? 2 : 6) + 'px;gap:6px;flex-wrap:wrap;');
    if (title) h.appendChild(el('div', 'font-weight:bold;font-size:' + (k ? 9 : 12) + 'px;letter-spacing:1px;color:' + (color || TH.m('#00e5ff')), title));
    c.appendChild(h); c.head = h; return c;
  }
  function pill(text, on, fn) {
    const b = el('button', 'border-radius:14px;padding:' + (CP() ? '1px 8px' : '4px 12px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;cursor:pointer;border:1px solid var(--t-00e5ff);', text);
    b.paint = o => { b.style.background = o ? TH.m('#00e5ff') : TH.m('#0d1627'); b.style.color = o ? '#000' : TH.m('#00e5ff'); };
    b.paint(on); b.onclick = () => { fn(); }; return b;
  }
  function toggleFor(id) {
    const b = el('button', 'border-radius:14px;padding:' + (CP() ? '1px 8px' : '4px 14px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;cursor:pointer;border:1px solid #00ff88;');
    b.refresh = () => { const o = isOn(id); b.textContent = o ? 'ON' : 'OFF'; b.style.background = o ? '#00ff88' : TH.m('#0d1627'); b.style.color = o ? '#000' : '#00ff88'; };
    b.onclick = () => { clickSrc(id); b.refresh(); drawNow(); }; b.refresh(); return b;
  }
  // baris slider: label, nilai besar, slider (log/linier), tombol - dan +
  function row(label, id, o) {
    o = o || {};
    const k = CP(), stack = o.inline ? false : (!k || o.stack);
    const src = $(id); const min = Number(src.min), max = Number(src.max), step = Number(o.step || src.step) || 1;
    const fmt = o.fmt || (v => String(v));
    const col = o.color || TH.m('#19c3ff');
    const w = el('div', stack ? 'margin:' + (k ? '1px 0 3px' : '4px 0 8px') + ';' : 'display:flex;align-items:center;gap:3px;margin:1px 0;');
    const lab = el('span', 'font-size:' + (k ? 7 : 10) + 'px;color:var(--t-7fa6e0);letter-spacing:' + (k ? 0.5 : 1) + 'px;' + (!stack ? 'width:34px;flex:none;line-height:1.1;' : ''), label);
    const val = el('span', 'font-size:' + (k ? 10 : (o.big ? 20 : 14)) + 'px;font-weight:bold;color:' + col + ';text-shadow:0 0 8px ' + col + '66;' + (k ? 'background:var(--t-06101f);border:1px solid var(--t-1f3a6b);border-radius:5px;padding:0 5px;min-width:' + (stack ? 40 : 44) + 'px;text-align:center;' : '') + (!stack ? 'flex:none;' : ''));
    const bs = k ? 21 : 30;
    const mk = (t, d) => { const b = el('button', 'width:' + bs + 'px;height:' + bs + 'px;border-radius:7px;border:1px solid var(--t-2b5a9c);background:linear-gradient(180deg,var(--t-12305c),var(--t-0a1b36));color:var(--t-19c3ff);font-size:13px;font-weight:bold;flex:none;padding:0;line-height:1;box-shadow:0 0 6px rgba(var(--r-0-140-255),.25);', t); b.onclick = () => { setSrc(id, getSrc(id) + d * (o.btn || step)); upd(); drawNow(); }; return b; };
    const rg = el('input', 'flex:1;min-width:0;height:' + bs + 'px;margin:0;'); rg.type = 'range'; rg.className = 'op-rg';
    if (o.log) { rg.min = 0; rg.max = 1000; rg.step = 1; } else { rg.min = min; rg.max = max; rg.step = step; }
    const toS = v => o.log ? Math.round(1000 * Math.log(v / min) / Math.log(max / min)) : v;
    const fromS = sv => o.log ? min * Math.pow(max / min, sv / 1000) : sv;
    const paint = () => { const lo = Number(rg.min), hi = Number(rg.max); rg.style.setProperty('--p', (100 * (Number(rg.value) - lo) / (hi - lo)) + '%'); };
    rg.oninput = () => { setSrc(id, o.log ? Math.round(fromS(Number(rg.value))) : Number(rg.value)); val.textContent = fmt(getSrc(id)); paint(); drawNow(); };
    if (!stack) { w.appendChild(lab); w.appendChild(mk('−', -1)); w.appendChild(rg); w.appendChild(mk('+', 1)); w.appendChild(val); }
    else {
      const top = el('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:1px;'); top.appendChild(lab); top.appendChild(val); w.appendChild(top);
      const line = el('div', 'display:flex;align-items:center;gap:' + (k ? 3 : 6) + 'px;'); line.appendChild(mk('−', -1)); line.appendChild(rg); line.appendChild(mk('+', 1)); w.appendChild(line);
    }
    function upd() { const v = getSrc(id); val.textContent = fmt(v); if (!busy) { rg.value = String(toS(v)); paint(); } }
    w.refresh = upd; upd(); return w;
  }
  function makeCanvas(h) {
    const c = el('canvas', 'width:100%;' + (h ? 'height:' + h + 'px;' : 'flex:1;min-height:110px;') + 'background:linear-gradient(180deg,var(--t-0a1d3d) 0%,var(--t-07122a) 100%);border:1px solid var(--t-214677);box-shadow:inset 0 0 20px rgba(var(--r-0-90-200),.18),0 0 14px rgba(var(--r-0-110-255),.12);border-radius:10px;touch-action:none;');
    return c;
  }
  function sizeCanvas(c) {
    const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    const W = Math.max(10, Math.round(r.width * d)), H = Math.max(10, Math.round(r.height * d));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    return { W, H, d };
  }

  /* ---------- grafik frekuensi (dipakai FILTER dan EQ) ---------- */
  function freqGraph(opts) {
    const cv = makeCanvas(); const ctx = cv.getContext('2d');
    const DB_MIN = -24, DB_MAX = 18;
    const X = (f, W, pl, pr) => pl + (W - pl - pr) * Math.log(f / 20) / Math.log(1000);
    const Y = (db, H, pt, pb) => pt + (H - pt - pb) * (1 - (db - DB_MIN) / (DB_MAX - DB_MIN));
    let sel = opts.sel || 1;
    function draw() {
      const { W, H, d } = sizeCanvas(cv); const pl = 30 * d, pr = 8 * d, pt = 8 * d, pb = 18 * d;
      ctx.clearRect(0, 0, W, H);
      ctx.font = (9 * d) + 'px sans-serif';
      for (const db of [-18, -12, -6, 0, 6, 12, 18]) {
        const y = Y(db, H, pt, pb); ctx.strokeStyle = db === 0 ? TH.m('#2f5d9e') : TH.m('rgba(60,110,180,0.20)'); ctx.lineWidth = d;
        ctx.beginPath(); ctx.moveTo(pl, y); ctx.lineTo(W - pr, y); ctx.stroke();
        ctx.fillStyle = TH.m('#7fa6e0'); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(String(db), pl - 3 * d, y);
      }
      for (const f of [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]) {
        const x = X(f, W, pl, pr); ctx.strokeStyle = TH.m('rgba(60,110,180,0.20)'); ctx.beginPath(); ctx.moveTo(x, pt); ctx.lineTo(x, H - pb); ctx.stroke();
        ctx.fillStyle = TH.m('#7fa6e0'); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(fmtF(f), x, H - pb + 3 * d);
      }
      const N = 240, pts = [];
      for (let i = 0; i <= N; i++) { const fx = 20 * Math.pow(1000, i / N); pts.push([fx, totalDb(fx, opts.bands, true)]); }
      const PY = db => Y(Math.max(DB_MIN, Math.min(DB_MAX, db)), H, pt, pb);
      const fillG = ctx.createLinearGradient(0, pt, 0, H - pb); fillG.addColorStop(0, TH.m('rgba(0,170,255,0.38)')); fillG.addColorStop(1, TH.m('rgba(0,60,160,0.04)'));
      ctx.beginPath(); pts.forEach(([fx, db], i) => { const x = X(fx, W, pl, pr), y = PY(db); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.lineTo(W - pr, Y(DB_MIN, H, pt, pb)); ctx.lineTo(pl, Y(DB_MIN, H, pt, pb)); ctx.closePath(); ctx.fillStyle = fillG; ctx.fill();
      const lineG = ctx.createLinearGradient(pl, 0, W - pr, 0); lineG.addColorStop(0, TH.m('#19e0ff')); lineG.addColorStop(0.5, TH.m('#3da0ff')); lineG.addColorStop(1, TH.m('#8a7dff'));
      ctx.save(); ctx.shadowColor = TH.m('rgba(40,170,255,0.9)'); ctx.shadowBlur = 10 * d;
      ctx.beginPath(); pts.forEach(([fx, db], i) => { const x = X(fx, W, pl, pr), y = PY(db); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.strokeStyle = lineG; ctx.lineWidth = 2.6 * d; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
      if (opts.nodes) for (const b of bands()) {
        const x = X(b.f, W, pl, pr), y = PY(b.t === 3 ? DB_MIN + 3 : b.g), s = b.n === sel, rr = (s ? 9 : 6.5) * d, col = COLORS[b.n - 1];
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = (s ? 16 : 9) * d;
        const rgd = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.3, rr * 0.1, x, y, rr); rgd.addColorStop(0, '#ffffff'); rgd.addColorStop(0.35, col); rgd.addColorStop(1, col);
        ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fillStyle = rgd; ctx.fill();
        ctx.lineWidth = (s ? 2 : 1) * d; ctx.strokeStyle = s ? '#ffffff' : 'rgba(255,255,255,0.55)'; ctx.stroke(); ctx.restore();
        if (s) { ctx.fillStyle = TH.m('#04101f'); ctx.font = 'bold ' + (8 * d) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(b.n), x, y + 0.5 * d); }
        else { ctx.fillStyle = col; ctx.font = 'bold ' + (8 * d) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(String(b.n), x, y - rr - 2 * d); }
      }
      if (opts.filterNodes) {
        for (const [on, id, col] of [['hpfToggle', 'hpfFreq', '#ff4d6d'], ['lpfToggle', 'lpfFreq', TH.m('#4dd9ff')]]) {
          if (!isOn(on)) continue; const f = getSrc(id), x = X(f, W, pl, pr), y = Y(Math.max(DB_MIN, Math.min(DB_MAX, totalDb(f, opts.bands, true))), H, pt, pb);
          ctx.beginPath(); ctx.arc(x, y, 8 * d, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5 * d; ctx.stroke();
        }
      }
    }
    // geser node dengan jari
    let drag = null, lastTap = { n: 0, t: 0 };
    const toF = (x, W, pl, pr) => 20 * Math.pow(1000, Math.max(0, Math.min(1, (x - pl) / (W - pl - pr))));
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), { W, H, d } = sizeCanvas(cv), pl = 30 * d, pr = 8 * d, pt = 8 * d, pb = 18 * d;
      const px = (e.clientX - r.left) * d, py = (e.clientY - r.top) * d; let best = null, bd = 34 * d;
      if (opts.nodes) for (const b of bands()) { const dd = Math.hypot(px - X(b.f, W, pl, pr), py - Y(b.t === 3 ? DB_MIN + 3 : b.g, H, pt, pb)); if (dd < bd) { bd = dd; best = { t: 'peq', n: b.n }; } }
      if (opts.filterNodes) for (const [on, id, k] of [['hpfToggle', 'hpfFreq', 'HPF'], ['lpfToggle', 'lpfFreq', 'LPF']]) { if (!isOn(on)) continue; const ff = getSrc(id), dd = Math.hypot(px - X(ff, W, pl, pr), py - Y(Math.max(DB_MIN, Math.min(DB_MAX, totalDb(ff, opts.bands, true))), H, pt, pb)); if (dd < bd) { bd = dd; best = { t: 'pass', id }; } }
      if (best) {
        drag = best; busy++; cv.setPointerCapture(e.pointerId);
        if (best.t === 'peq') {
          const tn = performance.now();
          if (lastTap.n === best.n && tn - lastTap.t < 380) { setSrc('peq' + best.n + '_gain', 0); lastTap.n = 0; }   // ketuk dua kali = gain 0
          else lastTap = { n: best.n, t: tn };
          sel = best.n; opts.onSel && opts.onSel(sel); draw();
        }
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!drag) return; const r = cv.getBoundingClientRect(), { W, H, d } = sizeCanvas(cv), pl = 30 * d, pr = 8 * d, pt = 8 * d, pb = 18 * d;
      const px = (e.clientX - r.left) * d, py = (e.clientY - r.top) * d, f = Math.round(toF(px, W, pl, pr));
      if (drag.t === 'peq') { setSrc('peq' + drag.n + '_freq', f); if (getType(drag.n) !== 3) { const db = DB_MIN + (DB_MAX - DB_MIN) * (1 - (py - pt) / (H - pt - pb)); setSrc('peq' + drag.n + '_gain', Math.max(-15, Math.min(15, db))); } }
      else setSrc(drag.id, f);
      draw(); opts.onMove && opts.onMove();
    });
    const end = () => { if (drag) { drag = null; setTimeout(() => busy = Math.max(0, busy - 1), 250); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    return { cv, draw, setSel: n => { sel = n; }, getSel: () => sel };
  }

  /* ---------- halaman ---------- */
  function layoutCols() {
    const w = el('div', 'flex:1;min-height:0;display:flex;gap:8px;');
    w.className = 'op-cols'; return w;
  }
  const PAGES = {
    out() {
      const k = CP(), gap = k ? 4 : 8, rows = [];
      const g = freqGraph({ bands: true, nodes: true, filterNodes: true, sel: 1, onMove: () => rows.forEach(r => r.refresh && r.refresh()) });
      const wrap = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;gap:' + gap + 'px;');
      // kotak grafik: bayangan level (kanvas belakang) + grafik (kanvas depan, transparan)
      const box = el('div', 'flex:1;min-height:0;position:relative;border:1px solid var(--t-214677);border-radius:10px;overflow:hidden;background:linear-gradient(180deg,var(--t-0a1d3d) 0%,var(--t-07122a) 100%);box-shadow:inset 0 0 20px rgba(var(--r-0-90-200),.18),0 0 14px rgba(var(--r-0-110-255),.12);');
      const wc = el('canvas', 'position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;'); box.appendChild(wc);
      g.cv.style.cssText = 'position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;background:transparent;border:0;box-shadow:none;border-radius:0;touch-action:none;';
      box.appendChild(g.cv); wrap.appendChild(box);
      let lv = 0, pk = 0, pkT = 0;
      function drawWash() {
        const { W, H, d } = sizeCanvas(wc), ctx = wc.getContext('2d'); ctx.clearRect(0, 0, W, H);
        const pl = 30 * d, pr = 8 * d, pt = 8 * d, pb = 18 * d, ph = H - pt - pb, pw = W - pl - pr;
        const raw = Math.max(0, Math.min(100, Number(window.__outLv) || 0));
        lv = raw > lv ? raw : lv * 0.82 + raw * 0.18;
        const now = performance.now(); if (lv >= pk) { pk = lv; pkT = now; } else if (now - pkT > 1200) pk = Math.max(lv, pk - 1.2);
        const muted = !!document.querySelector('#page-setting .graph-utils .util-btn.mute.active');
        if (muted) { lv = 0; pk = 0; }
        const top = pt + ph * (1 - lv / 100);
        const gr = ctx.createLinearGradient(0, pt + ph, 0, pt);
        gr.addColorStop(0, 'rgba(45,255,154,.30)'); gr.addColorStop(.62, 'rgba(45,255,154,.26)'); gr.addColorStop(.8, 'rgba(255,210,61,.30)'); gr.addColorStop(1, 'rgba(255,59,92,.36)');
        ctx.fillStyle = gr; ctx.fillRect(pl, top, pw, pt + ph - top);
        if (lv > 1) { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(pl, top - d, pw, 2 * d); }
        if (pk > 1) { const py = pt + ph * (1 - pk / 100); ctx.fillStyle = pk > 92 ? 'rgba(255,59,92,.75)' : 'rgba(255,255,255,.30)'; ctx.fillRect(pl, py, pw, d); }
      }
      // tombol fungsi
      const fnOn = { filter: () => isOn('hpfToggle') || isOn('lpfToggle'), eq: () => bands().some(b => b.g !== 0 || b.t === 3), dynamics: () => isOn('gateToggle') || isOn('compToggle') || isOn('limToggle') || isOn('dsToggle'), delay: () => getSrc('delay') > 0 };
      const r1 = el('div', 'flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:' + (k ? 4 : 8) + 'px;');
      for (const [key, name] of [['filter', 'FILTER'], ['eq', 'EQ'], ['dynamics', 'DYNAMICS'], ['delay', 'DELAY']]) {
        const nar = window.innerWidth < 600; const b = el('button', 'position:relative;border-radius:10px;padding:' + (k ? '5px 4px' : (nar ? '13px 2px 13px 14px' : '13px 6px')) + ';font-size:' + (k ? 11 : (nar ? 11 : 14)) + 'px;font-weight:bold;letter-spacing:1px;color:var(--t-cfe3ff);border:1px solid var(--t-2b5a9c);background:linear-gradient(180deg,var(--t-14325f),var(--t-0a1a36));box-shadow:inset 0 1px 0 rgba(var(--r-140-190-255),.2),0 0 10px rgba(var(--r-0-120-255),.18);', name);
        const dot = el('span', 'position:absolute;left:' + (nar ? 5 : 10) + 'px;top:50%;margin-top:-4px;width:8px;height:8px;border-radius:50%;'); b.appendChild(dot);
        b.refresh = () => { const on = fnOn[key](); dot.style.background = on ? '#00ff88' : TH.m('#4a5a78'); dot.style.boxShadow = on ? '0 0 8px #00ff88' : 'none'; };
        b.onclick = () => { cur = key; render(); }; rows.push(b); r1.appendChild(b);
      }
      wrap.appendChild(r1);
      // baris 2: MUTE, FASE, GAIN, RESET
      const r2 = el('div', 'flex:none;display:flex;align-items:center;gap:' + (k ? 4 : 8) + 'px;');
      const bc = (t, col) => el('button', 'border-radius:10px;padding:' + (k ? '5px 10px' : '11px 16px') + ';font-size:' + (k ? 10 : 13) + 'px;font-weight:bold;border:1px solid ' + col + ';background:var(--t-0d1627);color:' + col + ';flex:none;min-width:' + (k ? 58 : 84) + 'px;', t);
      const mu = bc('MUTE', '#ff3b5c'); const origMute = () => document.querySelector('#page-setting .graph-utils .util-btn.mute');
      mu.refresh = () => { const on = origMute() && origMute().classList.contains('active'); mu.style.background = on ? '#ff3b5c' : TH.m('#0d1627'); mu.style.color = on ? '#fff' : '#ff3b5c'; mu.style.boxShadow = on ? '0 0 12px #ff3b5caa' : 'none'; };
      mu.onclick = () => { const b = origMute(); b && b.click(); mu.refresh(); };
      const ph = bc('FASE 0°', '#ffb020'); const origPh = () => document.querySelector('#page-setting .graph-utils .util-btn.phase');
      ph.refresh = () => { const b = origPh(); const on = b && b.classList.contains('active'); ph.textContent = 'FASE ' + (on ? '180°' : '0°'); ph.style.background = on ? '#ffb020' : TH.m('#0d1627'); ph.style.color = on ? '#1a1000' : '#ffb020'; };
      ph.onclick = () => { const b = origPh(); b && b.click(); ph.refresh(); };
      const gbox = el('div', 'flex:1;min-width:0;background:linear-gradient(180deg,var(--t-0f2142) 0%,var(--t-0a1630) 100%);border:1px solid var(--t-214677);border-radius:10px;padding:' + (k ? '2px 6px' : '6px 10px') + ';');
      const gr = row('GAIN', 'gain', { inline: true, color: TH.m('#19c3ff'), fmt: v => (v > 0 ? '+' : '') + Number(v).toFixed(0) + ' dB' }); gbox.appendChild(gr); rows.push(gr);
      const rs = bc('↺ RESET', '#ff3b5c'); let armed = 0;
      rs.onclick = () => { if (!armed) { armed = 1; rs.textContent = 'TAP LAGI'; setTimeout(() => { armed = 0; rs.textContent = '↺ RESET'; }, 3000); return; } armed = 0; rs.textContent = '↺ RESET'; try { window.resetToDefault(); window.resetToDefault(); } catch (e) {} setTimeout(() => { pageObj && pageObj.refresh(); drawNow(); }, 150); };
      if (window.innerWidth < 600) { r2.style.flexWrap = 'wrap'; gbox.style.flex = '1 1 100%'; gbox.style.order = '-1'; [mu, ph, rs].forEach(b => { b.style.flex = '1'; b.style.minWidth = '0'; }); }
      r2.appendChild(mu); r2.appendChild(ph); r2.appendChild(gbox); r2.appendChild(rs); wrap.appendChild(r2);
      rows.push(mu, ph);
      const fastT = setInterval(() => { if (!wrap.isConnected) { clearInterval(fastT); return; } try { drawWash(); } catch (e) {} }, 70);
      return { root: wrap, refresh: () => rows.forEach(r => r.refresh && r.refresh()), draw: () => { g.draw(); } };
    },
    filter() {
      const g = freqGraph({ bands: false, nodes: false, filterNodes: true, onMove: () => rows.forEach(r => r.refresh && r.refresh()) });
      const wrap = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;gap:' + (CP() ? 4 : 8) + 'px;');
      const gbox = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;'); gbox.appendChild(g.cv); wrap.appendChild(gbox);
      const grid = el('div', 'flex:none;display:grid;grid-template-columns:repeat(2,1fr);gap:' + (CP() ? 6 : 10) + 'px;');
      const rows = [];
      for (const [type, tog, fid, col, note] of [['LOW CUT · HPF', 'hpfToggle', 'hpfFreq', '#ff7a8a', 'HPF'], ['HIGH CUT · LPF', 'lpfToggle', 'lpfFreq', TH.m('#6fd6ff'), 'LPF']]) {
        const c = card(type, col); c.style.marginBottom = '0';
        const t = toggleFor(tog); rows.push(t);
        const sl = el('div', 'display:flex;gap:6px;');
        const pills = [12, 24, 36, 48].map(n => pill(String(n), false, () => { const x = slopeOf(note).btns.find(b => b.textContent.trim() === String(n)); x && x.click(); sync(); }));
        const sync = () => { const v = slopeOf(note).val; pills.forEach((p, i) => p.paint(v === [12, 24, 36, 48][i])); g.draw(); };
        pills.forEach(p => sl.appendChild(p)); rows.push({ refresh: sync });
        c.head.appendChild(sl); c.head.appendChild(t);
        const r = row('FREKUENSI', fid, { log: true, big: true, color: col, fmt: v => fmtF(v) + ' Hz', btn: 1, stack: true }); c.appendChild(r); rows.push(r);
        grid.appendChild(c);
      }
      wrap.appendChild(grid);
      return { root: wrap, refresh: () => rows.forEach(r => r.refresh && r.refresh()), draw: () => { g.draw(); } };
    },
    eq() {
      let selBand = 1; const rows = [];
      const g = freqGraph({ bands: true, nodes: true, sel: 1, onSel: n => { selBand = n; g.setSel(n); buildBand(); }, onMove: () => { gainStrip(); bandBox.refresh && bandBox.refresh(); } });
      const wrap = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;gap:' + (CP() ? 4 : 8) + 'px;');
      const gbox = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;'); gbox.appendChild(g.cv); wrap.appendChild(gbox);
      const panel = el('div', 'flex:none;background:linear-gradient(180deg,var(--t-0f2142) 0%,var(--t-0a1630) 100%);border:1px solid var(--t-214677);box-shadow:inset 0 1px 0 rgba(var(--r-140-190-255),.18),0 0 14px rgba(var(--r-0-110-255),.12);border-radius:10px;padding:' + (CP() ? '4px 6px' : '8px 10px') + ';');
      // baris 1: pilih band + gain tiap band
      const strip = el('div', 'display:flex;gap:' + (CP() ? 3 : 5) + 'px;align-items:stretch;margin-bottom:' + (CP() ? 3 : 8) + 'px;');
      const chipEls = [];
      for (let n = 1; n <= 7; n++) {
        const b = el('button', 'flex:1;min-width:0;border-radius:8px;border:1.5px solid ' + COLORS[n - 1] + ';padding:' + (CP() ? '1px 0' : '4px 0') + ';font-weight:bold;line-height:1.15;');
        b.onclick = () => { selBand = n; g.setSel(n); buildBand(); gainStrip(); drawNow(); }; strip.appendChild(b); chipEls.push(b);
      }
      const rs = el('button', 'flex:none;border-radius:8px;border:1px solid var(--t-2b5a9c);background:linear-gradient(180deg,var(--t-12305c),var(--t-0a1b36));color:var(--t-7fc4ff);font-size:' + (CP() ? 8 : 11) + 'px;padding:0 ' + (CP() ? 7 : 12) + 'px;', 'RESET<br>GAIN');
      rs.onclick = () => { setSrc('peq' + selBand + '_gain', 0); refreshAll(); drawNow(); }; strip.appendChild(rs);
      function gainStrip() {
        chipEls.forEach((b, i) => {
          const n = i + 1, on = n === selBand, gv = getSrc('peq' + n + '_gain'), ty = getType(n);
          const sub = ty === 3 ? 'NOTCH' : (ty === 1 ? 'LS ' : ty === 2 ? 'HS ' : '') + (gv > 0 ? '+' : '') + gv;
          b.innerHTML = '<div style="font-size:' + (CP() ? 9 : 12) + 'px">' + n + '</div><div style="font-size:' + (CP() ? 8 : 10) + 'px;opacity:.9">' + sub + '</div>';
          b.style.background = on ? 'linear-gradient(180deg,' + COLORS[i] + ',' + COLORS[i] + 'aa)' : 'linear-gradient(180deg,var(--t-0f2447),var(--t-08142b))';
          b.style.color = on ? TH.m('#04101f') : COLORS[i]; b.style.boxShadow = on ? '0 0 10px ' + COLORS[i] + '99' : 'none';
        });
      }
      panel.appendChild(strip);
      // baris jenis band: PEAK / LOW SHELF / HIGH SHELF / NOTCH
      const typeRow = el('div', 'display:flex;align-items:center;gap:' + (CP() ? 3 : 6) + 'px;margin-bottom:' + (CP() ? 2 : 6) + 'px;');
      const typeLab = el('span', 'font-size:' + (CP() ? 8 : 10) + 'px;color:var(--t-7fa6e0);letter-spacing:1px;flex:none;'); typeRow.appendChild(typeLab);
      const typeBtns = TYPE_NAMES.map((nm, t) => { const b = el('button', 'flex:1;min-width:0;border-radius:12px;padding:' + (CP() ? '1px 2px' : '4px 4px') + ';font-size:' + (CP() ? 8 : 11) + 'px;font-weight:bold;border:1px solid var(--t-00e5ff);', nm); b.onclick = () => { setType(selBand, t); buildBand(); drawNow(); }; typeRow.appendChild(b); return b; });
      function paintType() { const ty = getType(selBand); typeLab.textContent = 'JENIS ' + selBand; typeBtns.forEach((b, t) => { b.style.background = t === ty ? TH.m('#00e5ff') : TH.m('#0d1627'); b.style.color = t === ty ? '#000' : TH.m('#00e5ff'); }); }
      panel.appendChild(typeRow);
      // baris 2: FREK / GAIN / Q berdampingan
      const grid = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:' + (CP() ? 8 : 12) + 'px;');
      const bandBox = el('div', 'display:contents;');
      function buildBand() {
        bandBox.innerHTML = ''; const col = COLORS[selBand - 1], parts = [];
        const rf = row('FREKUENSI', 'peq' + selBand + '_freq', { log: true, big: true, color: col, fmt: v => fmtF(v) + 'Hz', stack: true });
        const rg = row('GAIN', 'peq' + selBand + '_gain', { big: true, color: col, fmt: v => (v > 0 ? '+' : '') + v + 'dB', stack: true });
        if (getType(selBand) === 3) { rg.style.opacity = '.3'; rg.style.pointerEvents = 'none'; }   // notch tidak memakai gain
        const rq = row('Q (LEBAR)', 'peq' + selBand + '_q', { color: col, fmt: v => (v / 10).toFixed(1), stack: true });
        [rf, rg, rq].forEach(x => { bandBox.appendChild(x); parts.push(x); });
        bandBox.refresh = () => parts.forEach(x => x.refresh());
        paintType(); gainStrip();
      }
      grid.appendChild(bandBox); panel.appendChild(grid);
      wrap.appendChild(panel);
      function refreshAll() { bandBox.refresh && bandBox.refresh(); gainStrip(); }
      buildBand();
      return { root: wrap, refresh: refreshAll, draw: () => { g.draw(); gainStrip(); } };
    },
    dynamics() {
      const cv = makeCanvas(); const ctx = cv.getContext('2d'); const rows = [];
      const wrap = el('div', 'flex:1;min-height:0;display:flex;gap:' + (CP() ? 6 : 10) + 'px;');
      const left = el('div', 'flex:0 0 ' + (CP() ? '32%' : '36%') + ';min-width:0;display:flex;flex-direction:column;'); left.appendChild(cv);
      left.appendChild(el('div', 'font-size:' + (CP() ? 8 : 10) + 'px;color:var(--t-7fa6e0);text-align:center;margin-top:3px;', 'Masuk (bawah) → Keluar (kiri), dBFS'));
      const right = el('div', 'flex:1;min-width:0;display:grid;grid-template-columns:repeat(3,1fr);gap:' + (CP() ? 6 : 10) + 'px;align-items:start;overflow-y:auto;');
      const mkCard = (title, tog, defs, col) => {
        const c = card(title, col); c.style.marginBottom = '0'; if (tog) { const t = toggleFor(tog); c.head.appendChild(t); rows.push(t); }
        for (const [lab, id, fmt] of defs) { const r = row(lab, id, { color: col, fmt, stack: true }); c.appendChild(r); rows.push(r); }
        right.appendChild(c);
      };
      mkCard('NOISE GATE', 'gateToggle', [['AMBANG', 'gateThresh', v => v + 'dB'], ['ATTACK', 'gateAtk', v => v + 'ms'], ['RELEASE', 'gateRel', v => v + 'ms']], '#4dff88');
      mkCard('KOMPRESOR', 'compToggle', [['AMBANG', 'compThresh', v => v + 'dB'], ['RASIO', 'compRatio', v => v + ':1'], ['ATTACK', 'compAtk', v => v + 'ms'], ['RELEASE', 'compRel', v => v + 'ms']], '#ffa94d');
      mkCard('DE-ESSER', 'dsToggle', [['FREKUENSI', 'dsFreq', v => (v / 1000).toFixed(1) + 'kHz'], ['AMBANG', 'dsThresh', v => v + 'dB'], ['PENEKANAN MAKS', 'dsAmt', v => v + 'dB']], '#c77dff');
      mkCard('LIMITER', 'limToggle', [['BATAS (CEILING)', 'limit', v => v + 'dB']], '#ff6b8a');
      function draw() {
        const { W, H, d } = sizeCanvas(cv), pl = 28 * d, pr = 10 * d, pt = 10 * d, pb = 18 * d, LO = -80, HI = 0;
        const X = v => pl + (W - pl - pr) * (v - LO) / (HI - LO), Y = v => pt + (H - pt - pb) * (1 - (v - LO) / (HI - LO));
        ctx.clearRect(0, 0, W, H); ctx.font = (8 * d) + 'px sans-serif';
        for (let v = -80; v <= 0; v += 20) {
          ctx.strokeStyle = TH.m('rgba(60,110,180,0.22)'); ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(X(v), pt); ctx.lineTo(X(v), H - pb); ctx.moveTo(pl, Y(v)); ctx.lineTo(W - pr, Y(v)); ctx.stroke();
          ctx.fillStyle = TH.m('#7fa6e0'); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(String(v), X(v), H - pb + 3 * d);
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(String(v), pl - 3 * d, Y(v));
        }
        ctx.setLineDash([4 * d, 4 * d]); ctx.strokeStyle = TH.m('rgba(120,170,240,0.45)'); ctx.beginPath(); ctx.moveTo(X(LO), Y(LO)); ctx.lineTo(X(HI), Y(HI)); ctx.stroke(); ctx.setLineDash([]);
        const gOn = isOn('gateToggle'), cOn = isOn('compToggle'), lOn = isOn('limToggle');
        const gT = getSrc('gateThresh'), cT = getSrc('compThresh'), cR = getSrc('compRatio') || 1, lim = getSrc('limit');
        const f = x => { let y = x; if (cOn && x > cT) y = cT + (x - cT) / cR; if (lOn && y > lim) y = lim; if (gOn && x < gT) y = LO; return Math.max(LO, y); };
        const fillG = ctx.createLinearGradient(0, pt, 0, H - pb); fillG.addColorStop(0, TH.m('rgba(0,170,255,0.30)')); fillG.addColorStop(1, TH.m('rgba(0,60,160,0.03)'));
        ctx.beginPath(); for (let x = LO; x <= HI; x += 0.5) x === LO ? ctx.moveTo(X(x), Y(f(x))) : ctx.lineTo(X(x), Y(f(x)));
        ctx.lineTo(X(HI), Y(LO)); ctx.lineTo(X(LO), Y(LO)); ctx.closePath(); ctx.fillStyle = fillG; ctx.fill();
        const lg = ctx.createLinearGradient(pl, H, W - pr, pt); lg.addColorStop(0, TH.m('#19e0ff')); lg.addColorStop(1, TH.m('#8a7dff'));
        ctx.save(); ctx.shadowColor = TH.m('rgba(40,170,255,0.9)'); ctx.shadowBlur = 10 * d;
        ctx.beginPath(); for (let x = LO; x <= HI; x += 0.5) x === LO ? ctx.moveTo(X(x), Y(f(x))) : ctx.lineTo(X(x), Y(f(x)));
        ctx.strokeStyle = lg; ctx.lineWidth = 2.6 * d; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
        const mark = (v, col, t) => { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 6 * d; ctx.strokeStyle = col; ctx.lineWidth = d; ctx.setLineDash([3 * d, 3 * d]); ctx.beginPath(); ctx.moveTo(X(v), pt); ctx.lineTo(X(v), H - pb); ctx.stroke(); ctx.restore(); ctx.fillStyle = col; ctx.font = 'bold ' + (8 * d) + 'px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(t, X(v) + 3 * d, pt + 2 * d); };
        if (gOn) mark(gT, '#4dff88', 'GATE'); if (cOn) mark(cT, '#ffa94d', 'COMP');
        if (lOn) { ctx.save(); ctx.shadowColor = '#ff6b8a'; ctx.shadowBlur = 6 * d; ctx.strokeStyle = '#ff6b8a'; ctx.setLineDash([3 * d, 3 * d]); ctx.beginPath(); ctx.moveTo(pl, Y(lim)); ctx.lineTo(W - pr, Y(lim)); ctx.stroke(); ctx.restore(); ctx.fillStyle = '#ff6b8a'; ctx.font = 'bold ' + (8 * d) + 'px sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('LIMIT', W - pr - 2 * d, Y(lim) - 2 * d); }
      }
      wrap.appendChild(left); wrap.appendChild(right);
      return { root: wrap, refresh: () => rows.forEach(r => r.refresh && r.refresh()), draw };
    },
    delay() {
      const rows = [];
      const wrap = el('div', 'flex:1;min-height:0;display:flex;gap:' + (CP() ? 6 : 10) + 'px;');
      const cv = makeCanvas(); const ctx = cv.getContext('2d');
      const left = el('div', 'flex:1.2;min-width:0;display:flex;flex-direction:column;'); left.appendChild(cv);
      const right = el('div', 'flex:1;min-width:0;overflow-y:auto;');
      const c = card('DELAY', TH.m('#19c3ff')); const rd = row('WAKTU TUNDA', 'delay', { big: true, fmt: v => v.toFixed(1) + ' ms', btn: 0.1, stack: true }); c.appendChild(rd); rows.push(rd);
      const quick = el('div', 'display:flex;gap:' + (CP() ? 4 : 6) + 'px;flex-wrap:wrap;margin-top:' + (CP() ? 2 : 6) + 'px;');
      for (const v of [0, 1, 2, 5, 10, 20, 50, 100]) quick.appendChild(pill(v + ' ms', false, () => { setSrc('delay', v); refreshAll(); drawNow(); }));
      c.appendChild(quick); right.appendChild(c);
      const c2 = card('OUTPUT GAIN', TH.m('#19c3ff')); const rg = row('GAIN KELUARAN', 'gain', { big: true, fmt: v => (v > 0 ? '+' : '') + v + ' dB', stack: true }); c2.appendChild(rg); rows.push(rg); right.appendChild(c2);
      function refreshAll() { rows.forEach(r => r.refresh()); }
      function draw() {
        const { W, H, d } = sizeCanvas(cv); ctx.clearRect(0, 0, W, H);
        const ms = getSrc('delay'), m = ms * 0.343, ft = m * 3.281;
        const cx = W / 2, sx = W * 0.14, lx = W * 0.86, cy = H * 0.62;
        // angka besar
        ctx.save(); ctx.shadowColor = TH.m('rgba(40,170,255,0.95)'); ctx.shadowBlur = 16 * d;
        ctx.font = 'bold ' + (Math.min(H * 0.26, 46 * d)) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tg = ctx.createLinearGradient(0, H * 0.1, 0, H * 0.35); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, TH.m('#19c3ff')); ctx.fillStyle = tg;
        ctx.fillText(ms.toFixed(1) + ' ms', cx, H * 0.2); ctx.restore();
        // gelombang dari speaker
        for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(sx + 10 * d, cy, i * 16 * d, -0.9, 0.9); ctx.strokeStyle = TH.rp(25,195,255) + (0.7 - i * 0.14) + ')'; ctx.lineWidth = 2 * d; ctx.stroke(); }
        // speaker
        ctx.fillStyle = TH.m('#cfe3ff'); ctx.fillRect(sx - 12 * d, cy - 9 * d, 10 * d, 18 * d);
        ctx.beginPath(); ctx.moveTo(sx - 2 * d, cy - 9 * d); ctx.lineTo(sx + 12 * d, cy - 20 * d); ctx.lineTo(sx + 12 * d, cy + 20 * d); ctx.lineTo(sx - 2 * d, cy + 9 * d); ctx.closePath(); ctx.fill();
        // pendengar
        ctx.save(); ctx.shadowColor = '#00ff88'; ctx.shadowBlur = 10 * d; ctx.fillStyle = '#00ff88';
        ctx.beginPath(); ctx.arc(lx, cy - 8 * d, 8 * d, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(lx, cy + 16 * d, 13 * d, Math.PI, 0); ctx.fill(); ctx.restore();
        // garis jarak
        const x0 = sx + 60 * d, x1 = lx - 22 * d;
        ctx.setLineDash([5 * d, 5 * d]); ctx.strokeStyle = TH.m('rgba(120,180,255,0.7)'); ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#00ff88'; ctx.font = 'bold ' + (13 * d) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(m.toFixed(2) + ' m', cx, cy - 6 * d);
        ctx.fillStyle = TH.m('#7fa6e0'); ctx.font = (10 * d) + 'px sans-serif'; ctx.textBaseline = 'top'; ctx.fillText(ft.toFixed(2) + ' ft  ·  suara 343 m/detik', cx, cy + 8 * d);
      }
      wrap.appendChild(left); wrap.appendChild(right);
      return { root: wrap, refresh: refreshAll, draw };
    }
  };

  /* ---------- kerangka overlay ---------- */
  function drawNow() { try { pageObj && pageObj.draw && pageObj.draw(); } catch (e) {} }
  function build() {
    if (!document.getElementById('opStyle')) {
      const st = document.createElement('style'); st.id = 'opStyle';
      st.textContent = '#opOv input.op-rg{-webkit-appearance:none;appearance:none;background:transparent;outline:none;--p:50%}#opOv input.op-rg::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--t-19c3ff) 0,var(--t-0a6bff) var(--p),var(--t-0a1a33) var(--p));box-shadow:inset 0 1px 3px #000,0 0 8px rgba(var(--r-0-140-255),.35)}#opOv input.op-rg::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:22px;margin-top:-8px;border-radius:5px;background:linear-gradient(180deg,#f4f8ff 0,var(--t-9fb0c8) 50%,var(--t-e3ebf6) 100%);border:1px solid var(--t-3d5075);box-shadow:0 2px 5px #000c,0 0 6px rgba(var(--r-120-190-255),.45)}#opOv input.op-rg::-moz-range-track{height:6px;border-radius:3px;background:var(--t-0a1a33)}#opOv input.op-rg::-moz-range-progress{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--t-19c3ff),var(--t-0a6bff))}#opOv input.op-rg::-moz-range-thumb{width:15px;height:22px;border-radius:5px;background:var(--t-cfd9e8);border:1px solid var(--t-3d5075)}#opOv ::-webkit-scrollbar{width:4px}#opOv ::-webkit-scrollbar-thumb{background:var(--t-1f3a6b);border-radius:2px}.op-cols{flex-direction:row}@media (orientation:portrait){.op-cols{flex-direction:column !important}.op-cols>*{flex:none !important}.op-cols>canvas,.op-cols>div:first-child canvas{min-height:200px}}#opOv button{font-family:inherit;cursor:pointer}';
      document.head.appendChild(st);
    }
    ov = el('div', 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:8500;background:radial-gradient(ellipse at 50% -10%,var(--t-0d2a58) 0%,var(--t-07142b) 45%,var(--t-040912) 100%);display:none;flex-direction:column;padding:' + (CP() ? '3px 6px' : '6px 8px') + ';padding-top:max(env(safe-area-inset-top, 0px), ' + (window.Capacitor ? 26 : 3) + 'px);box-sizing:border-box;color:var(--t-e8f0ff);font-family:inherit;');
    ov.id = 'opOv';
    const top = el('div', 'display:flex;align-items:center;gap:' + (CP() ? 3 : 5) + 'px;flex-wrap:wrap;margin-bottom:' + (CP() ? 3 : 6) + 'px;flex:none;');
    titleEl = el('div', 'color:var(--t-00e5ff);font-weight:bold;font-size:' + (CP() ? 10 : 13) + 'px;letter-spacing:1px;margin-right:auto;text-shadow:0 0 8px var(--t-00e5ff);');
    top.appendChild(titleEl);
    ov.outBtns = [];
    for (let i = 1; i <= 4; i++) { const b = el('button', 'border-radius:6px;padding:' + (CP() ? '2px 6px' : '5px 9px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;border:1px solid var(--t-00e5ff);', 'OUT ' + i); b.onclick = () => { try { switchTab(i); } catch (e) {} render(); }; top.appendChild(b); ov.outBtns.push(b); }
    ov.pgBtns = {};
    for (const [k, t] of [['out', '◀ OUT'], ['filter', 'FILTER'], ['eq', 'EQ'], ['dynamics', 'DYNAMICS'], ['delay', 'DELAY']]) { const b = el('button', 'border-radius:6px;padding:' + (CP() ? '2px 6px' : '5px 9px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;border:1px solid #00ff88;', t); b.onclick = () => { cur = k; render(); }; top.appendChild(b); ov.pgBtns[k] = b; }
    const sv = el('button', 'border-radius:6px;padding:' + (CP() ? '2px 8px' : '5px 10px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;border:1px solid #00ff88;background:var(--t-0d1627);color:#00ff88;', '💾 SIMPAN'); sv.onclick = () => { const b = document.getElementById('outSaveBtn'); b && b.click(); }; top.appendChild(sv);
    const sp = el('button', 'border-radius:6px;padding:' + (CP() ? '2px 8px' : '5px 10px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;border:1px solid #00ff88;background:var(--t-0d1627);color:#00ff88;', '📊 SPECTRUM'); sp.onclick = () => { try { window.openOutSpectrum(); } catch (e) {} }; top.appendChild(sp); ov.spBtn = sp;
    const x = el('button', 'border-radius:6px;padding:' + (CP() ? '2px 8px' : '5px 10px') + ';font-size:11px;font-weight:bold;border:1px solid #ff0033;background:var(--t-0d1627);color:#ff0033;', '✕'); x.onclick = close; top.appendChild(x);
    ov.appendChild(top);
    body = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;'); ov.appendChild(body);
    document.body.appendChild(ov);
  }
  function render() {
    const o = outNow(); titleEl.innerHTML = '<svg width="16" height="12" viewBox="0 0 16 12" style="vertical-align:-1px;margin-right:5px"><g fill="var(--t-19c3ff)"><rect x="0" y="4" width="2" height="8"/><rect x="4" y="1" width="2" height="11"/><rect x="8" y="5" width="2" height="7"/><rect x="12" y="0" width="2" height="12"/></g></svg>' + ({ out: 'OUTPUT', eq: 'PARAMETRIC EQ', filter: 'FILTER', dynamics: 'DYNAMICS', delay: 'DELAY' }[cur] || cur.toUpperCase()) + ' · OUT ' + o;
    ov.outBtns.forEach((b, i) => { const on = i + 1 === o; b.style.background = on ? TH.m('#00e5ff') : TH.m('#0d1627'); b.style.color = on ? '#000' : TH.m('#00e5ff'); });
    for (const k in ov.pgBtns) ov.pgBtns[k].style.display = cur === 'out' ? 'none' : ''; ov.spBtn.style.display = cur === 'out' ? '' : 'none';
    for (const k in ov.pgBtns) { const on = k === cur, b = ov.pgBtns[k]; b.style.background = on ? '#00ff88' : TH.m('#0d1627'); b.style.color = on ? '#000' : '#00ff88'; }
    body.innerHTML = ''; pageObj = PAGES[cur](); body.appendChild(pageObj.root);
    requestAnimationFrame(() => { pageObj.refresh(); drawNow(); });
  }
  function open(tab) {
    if (!ov) build(); cur = tab; ov.style.display = 'flex'; render();
    clearInterval(timer); timer = setInterval(() => { if (!busy && ov.style.display !== 'none' && pageObj) { try { pageObj.refresh(); drawNow(); } catch (e) {} } }, 400);
  }
  function close() {
    if (cur !== 'out') { cur = 'out'; render(); return; }   // dari halaman fungsi: kembali ke halaman OUT
    if (ov) ov.style.display = 'none'; clearInterval(timer);
    try { saveCurrentUI(); showPage('page-front'); } catch (e) {}
  }
  window.addEventListener('resize', () => { if (ov && ov.style.display !== 'none') drawNow(); });
  window.openOutPage = open; window.closeOutPage = close;
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.out-tab-btn');
    if (!b || !b.dataset.tab || !PAGES[b.dataset.tab]) return;
    e.stopPropagation(); e.preventDefault(); open(b.dataset.tab);
  }, true);
  // level OUT untuk bayangan di grafik (diambil dari meter halaman OUT yang lama)
  const oUB = window.updateBarVisual;
  if (typeof oUB === 'function') window.updateBarVisual = function (c, l) { try { if (c && c.closest && c.closest('#page-setting')) window.__outLv = l; } catch (e) {} return oUB.apply(this, arguments); };
  // dari dashboard: tombol OUT membuka halaman OUT baru
  const oOS = window.openSetting;
  if (typeof oOS === 'function') window.openSetting = function () { const r = oOS.apply(this, arguments); setTimeout(() => open('out'), 30); return r; };
})();

/* ===== HALAMAN PENUH INPUT (L/R): TRIM, MUTE, PEQ 1 band, NOISE GATE, METER LEVEL =====
   Layar kendali saja: nilai tetap lewat kontrol asli (inputGain, in_peq_*, inputMuteToggle, inGate*),
   jadi penyimpanan, sinkron ESP32, dan perintah BLE tidak berubah. */
(function(){
  const $ = id => document.getElementById(id);
  const CP = () => window.innerHeight < 520;
  const FS = 48000, AC = '#ffb020';
  const fmtF = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2).replace(/\.?0+$/, '') + 'k' : String(Math.round(f));
  let ov = null, body = null, titleEl = null, lBtn = null, rBtn = null, obj = null, timer = 0, fast = 0, busy = 0;
  const cur = () => (typeof currentInput === 'string' ? currentInput : 'L');
  const getV = id => { const e = $(id); return e ? Number(e.value) : 0; };
  function setV(id, v) {
    const e = $(id); if (!e) return;
    const mn = Number(e.min), mx = Number(e.max), st = Number(e.step) || 1;
    v = Math.max(mn, Math.min(mx, Math.round(v / st) * st));
    e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const el = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html !== undefined) e.innerHTML = html; return e; };
  const isSignal = () => { const b = $('inputMuteToggle'); return !!(b && b.classList.contains('on')); };
  const gateOn = () => { const b = $('inGateToggle'); return !!(b && b.classList.contains('on')); };

  function peakDb(f, g, q, fx) {
    if (!g) return 0;
    const A = Math.pow(10, g / 40), w0 = 2 * Math.PI * f / FS, al = Math.sin(w0) / (2 * q), c = Math.cos(w0), w = 2 * Math.PI * fx / FS;
    const b0 = 1 + al * A, b1 = -2 * c, b2 = 1 - al * A, a0 = 1 + al / A, a1 = -2 * c, a2 = 1 - al / A;
    const nr = b0 + b1 * Math.cos(w) + b2 * Math.cos(2 * w), ni = -(b1 * Math.sin(w) + b2 * Math.sin(2 * w));
    const dr = a0 + a1 * Math.cos(w) + a2 * Math.cos(2 * w), di = -(a1 * Math.sin(w) + a2 * Math.sin(2 * w));
    return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di));
  }
  function card(title, color) {
    const k = CP(), col = color || AC;
    const c = el('div', 'background:linear-gradient(180deg,var(--t-171f33) 0%,var(--t-0c1222) 100%);border:1px solid ' + col + '44;box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 0 14px ' + col + '1f;border-radius:10px;padding:' + (k ? '3px 7px 4px' : '8px 11px 9px') + ';margin-bottom:' + (k ? 3 : 8) + 'px;');
    const h = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:' + (k ? 2 : 6) + 'px;');
    h.appendChild(el('div', 'font-weight:bold;font-size:' + (k ? 9 : 12) + 'px;letter-spacing:1.2px;color:' + col + ';text-shadow:0 0 8px ' + col + '66;', title));
    c.appendChild(h); c.head = h; return c;
  }
  function chip(text, fn, col) {
    col = col || AC;
    const b = el('button', 'border-radius:14px;padding:' + (CP() ? '1px 8px' : '4px 12px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;border:1px solid ' + col + ';background:var(--t-0d1220);color:' + col + ';', text);
    b.onclick = fn; return b;
  }
  function switchBtn(getOn, onTxt, offTxt, fn, col) {
    col = col || '#00ff88';
    const b = el('button', 'border-radius:14px;padding:' + (CP() ? '1px 9px' : '5px 16px') + ';font-size:' + (CP() ? 9 : 12) + 'px;font-weight:bold;border:1px solid ' + col + ';');
    b.refresh = () => { const o = getOn(); b.textContent = o ? onTxt : offTxt; b.style.background = o ? col : TH.m('#0d1220'); b.style.color = o ? TH.m('#04101a') : col; b.style.boxShadow = o ? '0 0 12px ' + col + '99' : 'none'; };
    b.onclick = () => { fn(); b.refresh(); }; b.refresh(); return b;
  }
  // baris slider bertumpuk: label + nilai besar, tombol - / +, slider berwarna
  function row(label, id, o) {
    const k = CP(), col = o.color || AC, fmt = o.fmt || (v => String(v));
    const mn = Number($(id).min), mx = Number($(id).max), step = Number(o.step || $(id).step) || 1;
    const w = el('div', 'margin:' + (k ? '1px 0 3px' : '3px 0 8px') + ';');
    const top = el('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:1px;');
    top.appendChild(el('span', 'font-size:' + (k ? 8 : 10) + 'px;color:var(--t-a8b3cc);letter-spacing:1px;', label));
    const val = el('span', 'font-size:' + (k ? 11 : (o.big ? 22 : 14)) + 'px;font-weight:bold;color:' + col + ';text-shadow:0 0 8px ' + col + '77;' + (k ? 'background:var(--t-080d18);border:1px solid ' + col + '44;border-radius:5px;padding:0 5px;' : ''));
    top.appendChild(val); w.appendChild(top);
    const line = el('div', 'display:flex;align-items:center;gap:' + (k ? 3 : 6) + 'px;'), bs = k ? 21 : 30;
    const mk = (t, d) => { const b = el('button', 'width:' + bs + 'px;height:' + bs + 'px;border-radius:7px;border:1px solid ' + col + '77;background:linear-gradient(180deg,var(--t-232c44),var(--t-10162a));color:' + col + ';font-size:13px;font-weight:bold;flex:none;padding:0;line-height:1;', t); b.onclick = () => { setV(id, getV(id) + d * (o.btn || step)); upd(); draw(); }; return b; };
    const rg = el('input', 'flex:1;min-width:0;height:' + bs + 'px;margin:0;'); rg.type = 'range'; rg.className = 'in-rg'; rg.style.setProperty('--a', col);
    if (o.log) { rg.min = 0; rg.max = 1000; rg.step = 1; } else { rg.min = mn; rg.max = mx; rg.step = step; }
    const toS = v => o.log ? Math.round(1000 * Math.log(v / mn) / Math.log(mx / mn)) : v;
    const fromS = s => o.log ? mn * Math.pow(mx / mn, s / 1000) : s;
    const paint = () => { const lo = Number(rg.min), hi = Number(rg.max); rg.style.setProperty('--p', (100 * (Number(rg.value) - lo) / (hi - lo)) + '%'); };
    rg.oninput = () => { setV(id, o.log ? Math.round(fromS(Number(rg.value))) : Number(rg.value)); val.textContent = fmt(getV(id)); paint(); draw(); };
    line.appendChild(mk('−', -1)); line.appendChild(rg); line.appendChild(mk('+', 1)); w.appendChild(line);
    function upd() { const v = getV(id); val.textContent = fmt(v); if (!busy) { rg.value = String(toS(v)); paint(); } }
    w.refresh = upd; upd(); return w;
  }
  const mkCanvas = (css) => el('canvas', 'width:100%;background:linear-gradient(180deg,var(--t-141b30) 0%,var(--t-090d1a) 100%);border:1px solid ' + AC + '44;box-shadow:inset 0 0 24px rgba(255,170,0,.07),0 0 14px rgba(255,170,0,.10);border-radius:10px;touch-action:none;' + (css || ''));
  function size(c) { const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1, W = Math.max(10, Math.round(r.width * d)), H = Math.max(10, Math.round(r.height * d)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return { W, H, d }; }

  let gCv = null, mCv = null;
  function draw() { try { drawGraph(); } catch (e) {} }
  function drawGraph() {
    if (!gCv) return; const ctx = gCv.getContext('2d'), { W, H, d } = size(gCv);
    const DMIN = -18, DMAX = 18, pl = 28 * d, pr = 8 * d, pt = 8 * d, pb = 17 * d;
    const X = f => pl + (W - pl - pr) * Math.log(f / 20) / Math.log(1000), Y = db => pt + (H - pt - pb) * (1 - (db - DMIN) / (DMAX - DMIN));
    ctx.clearRect(0, 0, W, H); ctx.font = (9 * d) + 'px sans-serif';
    for (const db of [-18, -12, -6, 0, 6, 12, 18]) { const y = Y(db); ctx.strokeStyle = db === 0 ? 'rgba(255,190,80,.45)' : TH.m('rgba(150,160,200,.13)'); ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(pl, y); ctx.lineTo(W - pr, y); ctx.stroke(); ctx.fillStyle = TH.m('#9aa6c4'); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(String(db), pl - 3 * d, y); }
    for (const f of [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]) { const x = X(f); ctx.strokeStyle = TH.m('rgba(150,160,200,.13)'); ctx.beginPath(); ctx.moveTo(x, pt); ctx.lineTo(x, H - pb); ctx.stroke(); ctx.fillStyle = TH.m('#9aa6c4'); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(fmtF(f), x, H - pb + 3 * d); }
    const f0 = getV('in_peq_freq'), g0 = getV('in_peq_gain'), N = 220, pts = [];
    for (let i = 0; i <= N; i++) { const fx = 20 * Math.pow(1000, i / N); pts.push([X(fx), Y(Math.max(DMIN, Math.min(DMAX, peakDb(f0, g0, 1.0, fx))))]); }
    const fl = ctx.createLinearGradient(0, pt, 0, H - pb); fl.addColorStop(0, 'rgba(255,176,32,.34)'); fl.addColorStop(1, 'rgba(255,120,0,.03)');
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineTo(W - pr, Y(DMIN)); ctx.lineTo(pl, Y(DMIN)); ctx.closePath(); ctx.fillStyle = fl; ctx.fill();
    const lg = ctx.createLinearGradient(pl, 0, W - pr, 0); lg.addColorStop(0, '#ffd36b'); lg.addColorStop(.5, '#ffa31a'); lg.addColorStop(1, '#ff6a3d');
    ctx.save(); ctx.shadowColor = 'rgba(255,170,30,.95)'; ctx.shadowBlur = 11 * d; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = lg; ctx.lineWidth = 2.6 * d; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    const x = X(f0), y = Y(Math.max(DMIN, Math.min(DMAX, g0))), rr = 9 * d;
    ctx.save(); ctx.shadowColor = AC; ctx.shadowBlur = 16 * d; const rg = ctx.createRadialGradient(x - rr * .3, y - rr * .3, rr * .1, x, y, rr); rg.addColorStop(0, '#fff'); rg.addColorStop(.4, AC); rg.addColorStop(1, '#ff8a00');
    ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fillStyle = rg; ctx.fill(); ctx.lineWidth = 2 * d; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
    ctx.fillStyle = TH.m('#e9eefc'); ctx.font = 'bold ' + (10 * d) + 'px sans-serif'; ctx.textAlign = x > W * .7 ? 'right' : 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText(fmtF(f0) + ' Hz  ' + (g0 > 0 ? '+' : '') + g0 + ' dB', x + (x > W * .7 ? -12 : 12) * d, Math.max(pt + 12 * d, y - 12 * d));
  }
  function bindGraph(cv, rowsRef) {
    let drag = false, lastTap = 0; const DMIN = -18, DMAX = 18;
    const geo = () => { const { W, H, d } = size(cv); return { W, H, d, pl: 28 * d, pr: 8 * d, pt: 8 * d, pb: 17 * d }; };
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), g = geo(), px = (e.clientX - r.left) * g.d, py = (e.clientY - r.top) * g.d;
      const x = g.pl + (g.W - g.pl - g.pr) * Math.log(getV('in_peq_freq') / 20) / Math.log(1000), y = g.pt + (g.H - g.pt - g.pb) * (1 - (getV('in_peq_gain') - DMIN) / (DMAX - DMIN));
      if (Math.hypot(px - x, py - y) < 40 * g.d) {
        drag = true; busy++; cv.setPointerCapture(e.pointerId);
        const t = performance.now(); if (t - lastTap < 380) { setV('in_peq_gain', 0); lastTap = 0; draw(); rowsRef().forEach(r => r.refresh()); } else lastTap = t;
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!drag) return; const r = cv.getBoundingClientRect(), g = geo(), px = (e.clientX - r.left) * g.d, py = (e.clientY - r.top) * g.d;
      const f = 20 * Math.pow(1000, Math.max(0, Math.min(1, (px - g.pl) / (g.W - g.pl - g.pr)))), db = DMIN + (DMAX - DMIN) * (1 - (py - g.pt) / (g.H - g.pt - g.pb));
      setV('in_peq_freq', Math.round(f)); setV('in_peq_gain', Math.max(-15, Math.min(15, Math.round(db)))); draw(); rowsRef().forEach(r => r.refresh());
    });
    const end = () => { if (drag) { drag = false; setTimeout(() => busy = Math.max(0, busy - 1), 250); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }
  // meter level horizontal berkotak (hijau → kuning → merah), nilai dibaca dari meter asli
  function drawMeter() {
    if (!mCv || !ov || ov.style.display === 'none') return; const ctx = mCv.getContext('2d'), { W, H, d } = size(mCv);
    const f = $('inLevelFill'), p = $('inLevelPeak'), vv = $('inLevelVal');
    const lv = f ? parseFloat(f.style.width) || 0 : 0, pk = p ? parseFloat(p.style.left) || 0 : 0;
    ctx.clearRect(0, 0, W, H);
    const pad = 8 * d, bh = Math.min(H * .38, 20 * d), y0 = H * .5 - bh / 2 + 4 * d, n = 40, gap = 2 * d, bw = (W - pad * 2 - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const pc = (i + 1) / n * 100, on = pc <= lv, col = pc > 92 ? '#ff3b5c' : pc > 78 ? '#ffd23d' : '#2dff9a';
      ctx.fillStyle = on ? col : TH.m('rgba(120,130,170,.16)'); if (on) { ctx.shadowColor = col; ctx.shadowBlur = 6 * d; } else ctx.shadowBlur = 0;
      ctx.fillRect(pad + i * (bw + gap), y0, bw, bh);
    }
    ctx.shadowBlur = 0; const px = pad + (W - pad * 2) * Math.min(99, pk) / 100; ctx.fillStyle = '#fff'; ctx.fillRect(px - d, y0 - 3 * d, 2 * d, bh + 6 * d);
    ctx.fillStyle = TH.m('#9aa6c4'); ctx.font = (8 * d) + 'px sans-serif'; ctx.textBaseline = 'top'; ctx.textAlign = 'center';
    [[0, '-60'], [33.3, '-40'], [66.7, '-20'], [83.3, '-10'], [100, '0']].forEach(([pc, t]) => ctx.fillText(t, pad + (W - pad * 2) * pc / 100 + (pc === 100 ? -8 * d : pc === 0 ? 8 * d : 0), y0 + bh + 4 * d));
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = TH.m('#9aa6c4'); ctx.font = 'bold ' + (9 * d) + 'px sans-serif'; ctx.fillText('LEVEL ' + cur(), pad, 4 * d);
    ctx.textAlign = 'right'; ctx.fillStyle = lv > 92 ? '#ff3b5c' : AC; ctx.font = 'bold ' + (13 * d) + 'px sans-serif'; ctx.fillText(vv ? vv.textContent : '-- dB', W - pad, 3 * d);
  }

  function page() {
    const k = CP(), gap = k ? 6 : 10, rows = [];
    const wrap = el('div', 'flex:1;min-height:0;display:flex;gap:' + gap + 'px;'); wrap.className = 'in-cols';
    const left = el('div', 'flex:1.05;min-width:0;min-height:0;display:flex;flex-direction:column;gap:' + (k ? 4 : 8) + 'px;');
    gCv = mkCanvas('flex:1;min-height:' + (k ? 90 : 150) + 'px;'); left.appendChild(gCv);
    mCv = mkCanvas('flex:none;height:' + (k ? 44 : 62) + 'px;'); left.appendChild(mCv);
    bindGraph(gCv, () => rows);
    const right = el('div', 'flex:1.25;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:2px;'); right.className = 'in-right';
    const grid = el('div', 'display:grid;grid-template-columns:1fr;gap:0 ' + gap + 'px;'); if (k) grid.style.gridTemplateColumns = '1fr 1fr';
    // TRIM + MUTE
    const cT = card('INPUT TRIM', '#ffb020'); const q0 = chip('0 dB', () => { setV('inputGain', 0); rows.forEach(r => r.refresh()); }); cT.head.appendChild(q0);
    const rT = row('GAIN', 'inputGain', { big: true, fmt: v => (v > 0 ? '+' : '') + v + ' dB', color: '#ffb020' }); rows.push(rT); cT.appendChild(rT);
    const cM = card('INPUT SIGNAL', '#00ff88');
    const mb = switchBtn(isSignal, '● SINYAL AKTIF', '⦸ MUTE', () => { const b = $('inputMuteToggle'); if (b) b.click(); }, '#00ff88'); mb.style.fontSize = (k ? 10 : 14) + 'px'; mb.style.padding = k ? '3px 12px' : '8px 22px'; mb.style.minWidth = k ? '' : '170px';
    const mrow = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px;'); mrow.appendChild(el('span', 'font-size:' + (k ? 8 : 11) + 'px;color:var(--t-a8b3cc);line-height:1.3;', 'Tekan untuk mematikan / menyalakan<br>input ' + cur())); mrow.appendChild(mb); cM.appendChild(mrow); rows.push({ refresh: () => mb.refresh() });
    // PEQ
    const cP = card('PEQ · 1 BAND', TH.m('#19c3ff')); const rz = chip('RESET', () => { setV('in_peq_gain', 0); rows.forEach(r => r.refresh()); draw(); }, TH.m('#19c3ff')); cP.head.appendChild(rz);
    const rF = row('FREKUENSI', 'in_peq_freq', { log: true, color: TH.m('#19c3ff'), fmt: v => fmtF(v) + ' Hz', btn: 10 }), rG = row('GAIN', 'in_peq_gain', { color: TH.m('#19c3ff'), fmt: v => (v > 0 ? '+' : '') + v + ' dB' });
    rows.push(rF, rG); cP.appendChild(rF); cP.appendChild(rG);
    // GATE
    const cG = card('NOISE GATE INPUT · L+R', '#2dff9a'); const gt = switchBtn(gateOn, 'ON', 'OFF', () => { const b = $('inGateToggle'); if (b) b.click(); }, '#2dff9a'); cG.head.appendChild(gt); rows.push({ refresh: () => gt.refresh() });
    for (const [lab, id, fm] of [['THR', 'inGateThresh', v => v + ' dB'], ['ATK', 'inGateAtk', v => v + ' ms'], ['REL', 'inGateRel', v => v + ' ms']]) { const r = row(lab, id, { color: '#2dff9a', fmt: fm }); rows.push(r); cG.appendChild(r); }
    cG.appendChild(el('div', 'font-size:' + (k ? 7 : 10) + 'px;color:var(--t-7e8aa8);text-align:center;margin-top:2px;', 'Menutup desis dari mixer saat musik jeda. Berlaku ke semua OUT.'));
    [cT, cM, cP, cG].forEach(c => grid.appendChild(c)); right.appendChild(grid);
    wrap.appendChild(left); wrap.appendChild(right);
    return { root: wrap, refresh: () => rows.forEach(r => r.refresh && r.refresh()) };
  }
  function build() {
    if (!$('inStyle')) {
      const st = document.createElement('style'); st.id = 'inStyle';
      st.textContent = '#opIn input.in-rg{-webkit-appearance:none;appearance:none;background:transparent;outline:none;--p:50%;--a:#ffb020}#opIn input.in-rg::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--a) 0,var(--a) var(--p),var(--t-161c30) var(--p));box-shadow:inset 0 1px 3px #000,0 0 8px rgba(255,170,0,.18)}#opIn input.in-rg::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:22px;margin-top:-8px;border-radius:5px;background:linear-gradient(180deg,#fff7e6 0,#c9b79a 50%,#f1e6d2 100%);border:1px solid #6b5a3a;box-shadow:0 2px 5px #000c,0 0 6px rgba(255,190,80,.5)}#opIn input.in-rg::-moz-range-track{height:6px;border-radius:3px;background:var(--t-161c30)}#opIn input.in-rg::-moz-range-progress{height:6px;border-radius:3px;background:var(--a)}#opIn input.in-rg::-moz-range-thumb{width:15px;height:22px;border-radius:5px;background:#e6d8bd;border:1px solid #6b5a3a}#opIn ::-webkit-scrollbar{width:4px}#opIn ::-webkit-scrollbar-thumb{background:#4a3a1a;border-radius:2px}@media (orientation:portrait){.in-cols{flex-direction:column !important}.in-cols>*{flex:none !important}.in-cols>.in-right{overflow:visible !important}}#opIn button{font-family:inherit;cursor:pointer}';
      document.head.appendChild(st);
    }
    ov = el('div', 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:8500;background:radial-gradient(ellipse at 50% -10%,#3a2a0c 0%,var(--t-120f1c) 42%,var(--t-06070d) 100%);display:none;flex-direction:column;padding:' + (CP() ? '3px 6px' : '6px 8px') + ';padding-top:max(env(safe-area-inset-top, 0px), ' + (window.Capacitor ? 26 : 3) + 'px);box-sizing:border-box;color:#f2efe8;font-family:inherit;overflow-y:auto;');
    ov.id = 'opIn';
    const top = el('div', 'display:flex;align-items:center;gap:' + (CP() ? 3 : 5) + 'px;flex-wrap:wrap;margin-bottom:' + (CP() ? 3 : 6) + 'px;flex:none;');
    titleEl = el('div', 'color:' + AC + ';font-weight:bold;font-size:' + (CP() ? 10 : 13) + 'px;letter-spacing:1.5px;margin-right:auto;text-shadow:0 0 9px ' + AC + ';');
    top.appendChild(titleEl);
    const tb = (t, col) => el('button', 'border-radius:6px;padding:' + (CP() ? '2px 8px' : '5px 11px') + ';font-size:' + (CP() ? 9 : 11) + 'px;font-weight:bold;border:1px solid ' + col + ';', t);
    lBtn = tb('INPUT L', AC); rBtn = tb('INPUT R', AC);
    lBtn.onclick = () => sw('L'); rBtn.onclick = () => sw('R'); top.appendChild(lBtn); top.appendChild(rBtn);
    const sv = tb('💾 SIMPAN', '#00ff88'); sv.style.background = TH.m('#0d1220'); sv.style.color = '#00ff88'; sv.onclick = () => { const b = $('inSaveBtn'); if (b) b.click(); }; top.appendChild(sv);
    const x = tb('✕', '#ff3b5c'); x.style.background = TH.m('#0d1220'); x.style.color = '#ff3b5c'; x.onclick = close; top.appendChild(x);
    ov.appendChild(top);
    body = el('div', 'flex:1;min-height:0;display:flex;flex-direction:column;'); ov.appendChild(body);
    document.body.appendChild(ov);
  }
  function sw(ch) { try { window.switchInputTab(ch); } catch (e) {} render(); }
  function render() {
    const c = cur();
    titleEl.innerHTML = '<svg width="16" height="12" viewBox="0 0 16 12" style="vertical-align:-1px;margin-right:5px"><g fill="' + AC + '"><rect x="0" y="4" width="2" height="8"/><rect x="4" y="1" width="2" height="11"/><rect x="8" y="5" width="2" height="7"/><rect x="12" y="0" width="2" height="12"/></g></svg>INPUT ' + c;
    [[lBtn, 'L'], [rBtn, 'R']].forEach(([b, k]) => { const on = k === c; b.style.background = on ? AC : TH.m('#0d1220'); b.style.color = on ? '#1a1000' : AC; });
    body.innerHTML = ''; obj = page(); body.appendChild(obj.root);
    requestAnimationFrame(() => { obj.refresh(); draw(); drawMeter(); });
  }
  function open() {
    try { window.__inGateShow && window.__inGateShow(); } catch (e) {}
    if (!ov) build(); ov.style.display = 'flex'; render();
    clearInterval(timer); clearInterval(fast);
    timer = setInterval(() => { if (!busy && ov.style.display !== 'none' && obj) { try { obj.refresh(); draw(); } catch (e) {} } }, 500);
    fast = setInterval(() => { try { drawMeter(); } catch (e) {} }, 90);
  }
  function close() { if (ov) ov.style.display = 'none'; clearInterval(timer); clearInterval(fast); try { saveInputUI(); showPage('page-front'); } catch (e) {} }
  window.addEventListener('resize', () => { if (ov && ov.style.display !== 'none') { draw(); drawMeter(); } });
  window.openInputPage = open; window.closeInputPage = close;
  const orig = window.openInputSetting;
  if (typeof orig === 'function') window.openInputSetting = function (ch) { const r = orig.apply(this, arguments); if (ch === 'L' || ch === 'R') setTimeout(open, 30); return r; };
})();

/* === BANDINGKAN PRESET P1-P4: grafik 4 kurva, isi dibaca langsung dari ESP32 (PRESET_PEEK) === */
(function () {
  'use strict';
  const FS = 48000, COL = [TH.m('#00e5ff'), '#ffb020', '#ff4fa3', '#7cff6b'], DBR = 18;
  const store = {}, status = {};
  let ov, cv, outSel = 1, shown = [true, true, true, true], probe = null, queue = [], cur = 0, tmo = null, msgEl, chipEls = [], outEls = [], readEl;
  function nameOf(n) { try { const d = JSON.parse(localStorage.getItem('DLMS_PRESET_' + n) || 'null'); if (d && typeof d.name === 'string' && d.name.trim()) return d.name.trim(); } catch (e) {} return 'P' + n; }
  function el(tag, css, txt) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function mag2(type, f, f0, Q, g) {
    const w0 = 2 * Math.PI * f0 / FS, c = Math.cos(w0), sn = Math.sin(w0), al = sn / (2 * Q);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 3) { b0 = 1; b1 = -2 * c; b2 = 1; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 1 || type === 2) {
      const A = Math.pow(10, g / 40), t = 2 * Math.sqrt(A) * al;
      if (type === 1) { b0 = A * ((A + 1) - (A - 1) * c + t); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - t); a0 = (A + 1) + (A - 1) * c + t; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - t; }
      else { b0 = A * ((A + 1) + (A - 1) * c + t); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - t); a0 = (A + 1) - (A - 1) * c + t; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - t; }
    } else { const A = Math.pow(10, g / 40); b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    const w = 2 * Math.PI * f / FS, cw = Math.cos(w), sw = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    const nr = b0 + b1 * cw + b2 * c2, ni = -(b1 * sw + b2 * s2), dr = a0 + a1 * cw + a2 * c2, di = -(a1 * sw + a2 * s2);
    return (nr * nr + ni * ni) / (dr * dr + di * di);
  }
  function respDb(d, f) {
    let m = 1;
    if (d.hon) { for (const q of xoverQ(d.hs)) m *= mag2('hp', f, d.hf, q); }
    if (d.lon) { for (const q of xoverQ(d.ls)) m *= mag2('lp', f, d.lf, q); }
    for (const b of d.b) { if (b.t === 3 || b.g !== 0) m *= mag2(b.t, f, b.f, Math.max(0.3, b.q), b.g); }
    return 10 * Math.log10(Math.max(m, 1e-12)) + d.gain;
  }
  window.__pvFeed = function (text) {
    let m = /^PV:(\d):(\d):(.+)$/.exec(text);
    if (m) {
      const n = Number(m[1]), o = Number(m[2]), parts = m[3].split(';'), h = parts[0].split(',').map(Number);
      if (h.length < 8 || h.some(x => !Number.isFinite(x))) return;
      const b = [];
      for (let i = 1; i < parts.length; i++) { const v = parts[i].split(',').map(Number); if (v.length === 4 && v.every(Number.isFinite)) b.push({ f: v[0], g: v[1], q: v[2], t: v[3] }); }
      (store[n] = store[n] || {})[o] = { hon: h[0] > 0, hf: h[1], hs: h[2], lon: h[3] > 0, lf: h[4], ls: h[5], gain: h[6], mute: h[7] > 0, b };
      return;
    }
    m = /^STATUS:PV_(DONE|EMPTY)(\d)$/.exec(text);
    if (m) { const n = Number(m[2]); if (n !== cur) return; status[n] = m[1] === 'DONE' ? 'ok' : 'empty'; if (m[1] === 'EMPTY') delete store[n]; clearTimeout(tmo); next(); }
  };
  function next() {
    refreshUI();
    if (!queue.length) { cur = 0; setMsg(allDone() ? '' : ''); refreshUI(); return; }
    cur = queue.shift();
    if (typeof sendBLEData === 'function') sendBLEData('PRESET_PEEK,' + cur);
    tmo = setTimeout(() => { if (!status[cur]) status[cur] = 'timeout'; next(); }, 2500);
    setMsg('Membaca P' + cur + ' dari ESP32…');
  }
  function allDone() { return true; }
  function setMsg(t) { if (msgEl) msgEl.textContent = t; }
  function fetchAll() {
    clearTimeout(tmo); cur = 0;
    for (const k in store) delete store[k]; for (const k in status) delete status[k];
    if (!(typeof isBLEConnected === 'function' && isBLEConnected())) { setMsg('ESP32 belum tersambung. Sambungkan dulu, lalu tekan ⟳.'); refreshUI(); return; }
    queue = [1, 2, 3, 4]; next();
  }
  function curveData(n) { return store[n] && store[n][outSel]; }
  function X(f, w) { return Math.log(f / 20) / Math.log(1000) * w; }
  function draw() {
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1, r = cv.getBoundingClientRect(), W = Math.max(50, Math.round(r.width)), H = Math.max(50, Math.round(r.height));
    if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const L = 30, T = 6, B = 16, w = W - L - 6, h = H - T - B;
    const Y = db => T + (DBR - Math.max(-DBR, Math.min(DBR, db))) / (2 * DBR) * h;
    c.fillStyle = TH.m('#050b16'); c.fillRect(L, T, w, h);
    c.font = '10px sans-serif'; c.textBaseline = 'middle';
    for (let d = -DBR; d <= DBR; d += 6) { const y = Y(d); c.strokeStyle = d === 0 ? 'rgba(255,255,255,.35)' : TH.m('rgba(120,150,200,.15)'); c.lineWidth = 1; c.beginPath(); c.moveTo(L, y); c.lineTo(L + w, y); c.stroke(); c.fillStyle = TH.m('#7f93b5'); c.textAlign = 'right'; c.fillText((d > 0 ? '+' : '') + d, L - 4, y); }
    c.textAlign = 'center'; c.textBaseline = 'top';
    [[20, '20'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k'], [5000, '5k'], [10000, '10k'], [20000, '20k']].forEach(p => { const x = L + X(p[0], w); c.strokeStyle = TH.m('rgba(120,150,200,.15)'); c.beginPath(); c.moveTo(x, T); c.lineTo(x, T + h); c.stroke(); c.fillStyle = TH.m('#7f93b5'); c.fillText(p[1], Math.min(Math.max(x, L + 8), L + w - 8), T + h + 3); });
    let any = false;
    for (let n = 1; n <= 4; n++) {
      const d = curveData(n); if (!d || !shown[n - 1]) continue; any = true;
      c.strokeStyle = COL[n - 1]; c.lineWidth = 2.4; c.lineJoin = 'round'; c.shadowColor = COL[n - 1]; c.shadowBlur = 6;
      c.setLineDash(d.mute ? [6, 4] : []); c.beginPath();
      for (let i = 0; i <= 160; i++) { const f = 20 * Math.pow(1000, i / 160), x = L + X(f, w), y = Y(respDb(d, f)); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke(); c.setLineDash([]); c.shadowBlur = 0;
    }
    if (!any) { c.fillStyle = TH.m('#7f93b5'); c.font = '12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cur ? 'Membaca dari ESP32…' : 'Belum ada kurva untuk ditampilkan', L + w / 2, T + h / 2); }
    if (probe) {
      const f = 20 * Math.pow(1000, probe), x = L + X(f, w); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, T); c.lineTo(x, T + h); c.stroke();
      const parts = [(f >= 1000 ? (f / 1000).toFixed(2) + ' kHz' : Math.round(f) + ' Hz')];
      for (let n = 1; n <= 4; n++) { const d = curveData(n); if (d && shown[n - 1]) { const v = respDb(d, f); parts.push('P' + n + ' ' + (v > 0 ? '+' : '') + v.toFixed(1)); c.fillStyle = COL[n - 1]; c.beginPath(); c.arc(x, Y(v), 3.5, 0, 7); c.fill(); } }
      readEl.textContent = parts.join('   ');
    } else readEl.textContent = 'Sentuh grafik untuk membaca nilai dB';
  }
  function refreshUI() {
    chipEls.forEach((b, i) => {
      const n = i + 1, st = status[n], d = curveData(n);
      b.style.opacity = (st === 'empty' || st === 'timeout') ? '.35' : '1';
      b.style.borderColor = shown[i] && d ? COL[i] : TH.m('#2a3a5a');
      b.style.background = shown[i] && d ? COL[i] + '22' : 'transparent';
      b.firstChild.textContent = nameOf(n);
      b.lastChild.textContent = st === 'empty' ? 'kosong' : st === 'timeout' ? 'tak terbaca' : d ? ('gain ' + (d.gain > 0 ? '+' : '') + d.gain.toFixed(0) + ' dB' + (d.mute ? ' · mute' : '')) : '…';
    });
    outEls.forEach((b, i) => { const on = i + 1 === outSel; b.style.borderColor = on ? '#ffd24a' : TH.m('#2a3a5a'); b.style.color = on ? '#ffd24a' : TH.m('#9fb3d1'); b.style.background = on ? 'rgba(255,210,74,.12)' : 'transparent'; });
    draw();
  }
  function build() {
    ov = el('div', 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:8600;background:radial-gradient(ellipse at 50% -10%,var(--t-0d2a58) 0%,var(--t-07142b) 45%,var(--t-040912) 100%);display:none;flex-direction:column;padding:6px 8px;padding-top:max(env(safe-area-inset-top, 0px), ' + (window.Capacitor ? 26 : 6) + 'px);box-sizing:border-box;color:var(--t-e8f0ff);font-family:inherit;');
    ov.id = 'opCmp';
    const top = el('div', 'display:flex;align-items:center;gap:8px;margin-bottom:6px');
    const back = el('button', 'padding:6px 10px;border-radius:8px;border:1px solid var(--t-2a3a5a);background:transparent;color:var(--t-9fb3d1);font-weight:700', '◀');
    back.onclick = close;
    const title = el('div', 'flex:1;font-weight:800;letter-spacing:2px;color:var(--t-00e5ff);font-size:13px', 'BANDINGKAN PRESET');
    const rf = el('button', 'padding:6px 10px;border-radius:8px;border:1px solid var(--t-2a3a5a);background:transparent;color:var(--t-9fb3d1);font-weight:700', '⟳');
    rf.onclick = fetchAll;
    top.append(back, title, rf);
    const row1 = el('div', 'display:flex;gap:6px;margin-bottom:6px');
    outEls = [1, 2, 3, 4].map(n => { const b = el('button', 'flex:1;padding:6px 0;border-radius:8px;border:1px solid var(--t-2a3a5a);font-weight:700;font-size:12px;background:transparent', 'OUT ' + n); b.onclick = () => { outSel = n; refreshUI(); }; row1.appendChild(b); return b; });
    const row2 = el('div', 'display:flex;gap:6px;margin-bottom:6px');
    chipEls = [1, 2, 3, 4].map(n => {
      const b = el('button', 'flex:1;min-width:0;padding:5px 2px;border-radius:8px;border:2px solid var(--t-2a3a5a);background:transparent;color:' + COL[n - 1] + ';display:flex;flex-direction:column;align-items:center;gap:1px');
      b.appendChild(el('span', 'font-weight:800;font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', 'P' + n));
      b.appendChild(el('span', 'font-size:9px;color:var(--t-9fb3d1);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', '…'));
      b.onclick = () => { shown[n - 1] = !shown[n - 1]; refreshUI(); }; row2.appendChild(b); return b;
    });
    const box = el('div', 'flex:1;min-height:120px;position:relative');
    cv = el('canvas', 'position:absolute;top:0;left:0;width:100%;height:100%;touch-action:none;border-radius:8px');
    box.appendChild(cv);
    const mv = e => { const r = cv.getBoundingClientRect(), L = 30, w = r.width - L - 6; const p = Math.max(0, Math.min(1, (e.clientX - r.left - L) / w)); probe = p; draw(); };
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} mv(e); });
    cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') mv(e); });
    readEl = el('div', 'font-size:11px;color:var(--t-cfe3ff);text-align:center;margin-top:5px;min-height:15px');
    msgEl = el('div', 'font-size:10px;color:var(--t-7f93b5);text-align:center;min-height:13px');
    ov.append(top, row1, row2, box, readEl, msgEl);
    document.body.appendChild(ov);
    window.addEventListener('resize', () => { if (ov.style.display !== 'none') draw(); });
  }
  function open() {
    if (!ov) build();
    ov.style.display = 'flex'; probe = null; refreshUI(); setTimeout(() => { draw(); fetchAll(); }, 60);
  }
  function close() { if (ov) ov.style.display = 'none'; clearTimeout(tmo); queue = []; cur = 0; }
  window.openPresetCompare = open;
  function inject() {
    if (document.getElementById('presetCompareBtn')) return;
    const grid = document.querySelector('.preset-large-grid'); if (!grid || !grid.parentNode) return;
    const b = document.createElement('button'); b.id = 'presetCompareBtn'; b.textContent = '📈 BANDINGKAN P1–P4';
    b.style.cssText = 'width:100%;margin-top:6px;padding:8px 0;font-size:10px;font-weight:bold;letter-spacing:1px;border-radius:4px;border:1px solid #b8892a;background:linear-gradient(180deg,#2a200c,#120d05);color:#ffd24a;cursor:pointer';
    b.onclick = open; grid.parentNode.insertBefore(b, grid.nextSibling);
  }
  inject(); setTimeout(inject, 800);
})();

/* === PENANDA "BELUM DISIMPAN": tombol SIMPAN berkedip merah (status dikirim ESP32: ST:SYS:DT) === */
(function () {
  'use strict';
  let state = false, styled = false;
  function css() {
    if (styled) return; styled = true;
    const st = document.createElement('style');
    st.textContent = '@keyframes dlmsDirty{0%,100%{background:#d90f2a;color:#fff;border-color:#ff5a6e;box-shadow:0 0 12px rgba(255,40,70,.9)}50%{background:var(--t-0d1627);color:#ff5a6e;border-color:#ff5a6e;box-shadow:none}}.dirty-blink{animation:dlmsDirty .9s ease-in-out infinite !important}';
    document.head.appendChild(st);
  }
  function saveBtns() {
    const r = [];
    document.querySelectorAll('button').forEach(function (b) {
      if (b.classList.contains('notes-action-btn')) return;
      if (b.id === 'inSaveBtn' || /^\s*(💾\s*)?SIMPAN\s*$/.test(b.textContent)) r.push(b);
    });
    return r;
  }
  function paint() {
    css();
    const on = state && (typeof isBLEConnected === 'function' && isBLEConnected());
    saveBtns().forEach(function (b) { if (on) b.classList.add('dirty-blink'); else b.classList.remove('dirty-blink'); });
  }
  window.__dirtyShow = function (b) { state = !!b; paint(); };
  setInterval(function () { if (state) paint(); }, 500);
})();

/* === PANGGIL PRESET P1-P4 LEWAT ESP32 (cepat, tanpa ratusan perintah, tanpa klepet) === */
(function () {
  'use strict';
  const orig = window.handlePresetClick;
  if (typeof orig !== 'function') return;
  let pending = null;
  window.__presetEmpty = function () {
    if (!pending) return;
    const p = pending; pending = null; clearTimeout(p.t);
    // Slot kosong di ESP32: kirim isi preset dari HP seperti cara lama.
    window.__presetFallback = true;
    try { orig.call(window, p.n); } finally { window.__presetFallback = false; }
  };
  window.handlePresetClick = function (n) {
    const saving = (typeof saveMode !== 'undefined') && saveMode;
    if (saving || window.__presetFallback || !(typeof isBLEConnected === 'function' && isBLEConnected())) return orig.apply(this, arguments);
    let parsed = null;
    try { parsed = JSON.parse(localStorage.getItem('DLMS_PRESET_' + n) || 'null'); } catch (e) {}
    if (!parsed || !parsed.outs || !parsed.ins) return orig.apply(this, arguments);   // pesan "belum ada data" tetap tampil
    try {
      for (let i = 1; i <= 4; i++) {
        const st = parsed.outs[i]; if (!st) return orig.apply(this, arguments);
        if (st.compOn === undefined) st.compOn = false;
        if (st.compThresh === undefined) st.compThresh = -20;
        if (st.compRatio === undefined) st.compRatio = 4;
        if (st.compAtk === undefined) st.compAtk = 10;
        if (st.compRel === undefined) st.compRel = 200;
      }
      const prev = window.__noSend; window.__noSend = true;   // tampilan langsung berubah, tanpa kirim apa pun ke ESP32
      try {
        globalState = parsed.outs; inputState = parsed.ins;
        loadStateToUI(currentOut); syncDashboardUI(); updatePresetButtons(n);
        const m = document.querySelector('#page-front input[type="range"][oninput*="MASTER,"]');
        if (m && parsed.master !== undefined) { m.value = parsed.master; const lb = document.getElementById(m.id + 'Val'); if (lb) lb.innerText = parsed.master + ' dB'; }
        if (parsed.bypass !== undefined) document.querySelectorAll('#bypass-all-btn, .preset-btn.bypass').forEach(b => b.classList.toggle('active', !!parsed.bypass));
      } finally { window.__noSend = prev; }
      try { localStorage.setItem('DLMS_STATE_V2', JSON.stringify({ outs: globalState, ins: inputState })); } catch (e) {}
    } catch (e) { return orig.apply(this, arguments); }
    if (pending) clearTimeout(pending.t);
    pending = { n: n, t: setTimeout(() => { pending = null; }, 3000) };
    sendBLEData('PRESET_LOAD,' + n);   // ESP32 menerapkan preset sendiri dengan fade senyap, lalu mengirim status terbaru
    showToast('▶ Memanggil P' + n + '…');
  };
})();

/* ===== TEMA: kartu pemilih di halaman SYSTEM ===== */
(function () {
  'use strict';
  function build() {
    var host = document.querySelector('#page-system .sub-page-content');
    if (!host || document.getElementById('themeSec')) return;
    var sec = document.createElement('div'); sec.className = 'sys-section'; sec.id = 'themeSec';
    sec.innerHTML = '<div class="sys-section-title">🎨 TEMA</div>'
      + '<div id="themeSw" style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px"></div>'
      + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:10px;letter-spacing:1px;color:var(--text-dim)" id="themePk"></div>'
      + '<button class="sys-btn-modern" id="themeReset" style="margin-top:10px;width:100%"><span class="sys-icon">↩️</span><span>RESET TEMA</span></button>';
    host.appendChild(sec);
    var sw = document.getElementById('themeSw'), pk = document.getElementById('themePk');
    Object.keys(TH.presets).forEach(function (k) {
      var p = TH.presets[k], b = document.createElement('button');
      b.textContent = p.n; b.setAttribute('data-k', k);
      b.style.cssText = 'padding:9px 12px;border-radius:10px;font-weight:800;font-size:10px;letter-spacing:1px;cursor:pointer;border:1px solid ' + p.acc + ';color:' + p.acc + ';background:linear-gradient(135deg,' + p.bg + ',#000)';
      b.onclick = function () { TH.apply({ n: p.n, acc: p.acc, bg: p.bg, o: p.o.slice() }, true); sync(); };
      sw.appendChild(b);
    });
    var defs = [['acc', 'AKSEN'], ['bg', 'LATAR'], ['o0', 'OUT 1'], ['o1', 'OUT 2'], ['o2', 'OUT 3'], ['o3', 'OUT 4']];
    defs.forEach(function (d) {
      var w = document.createElement('label'); w.style.cssText = 'display:flex;flex-direction:column;gap:4px;align-items:flex-start';
      var i = document.createElement('input'); i.type = 'color'; i.id = 'thc_' + d[0]; i.style.cssText = 'width:100%;height:34px;border:1px solid var(--line, #1a2a40);border-radius:8px;background:transparent;padding:2px';
      i.oninput = function () { var c = JSON.parse(JSON.stringify(TH.cur)); var v = i.value;
        if (d[0] === 'acc') c.acc = v; else if (d[0] === 'bg') c.bg = dark(v); else c.o[+d[0][1]] = v;
        TH.apply(c, true); };
      w.appendChild(document.createTextNode(d[1])); w.appendChild(i); pk.appendChild(w);
    });
    document.getElementById('themeReset').onclick = function () { var p = TH.presets.neon; TH.apply({ n: p.n, acc: p.acc, bg: p.bg, o: p.o.slice() }, true); sync(); };
    sync();
  }
  function dark(v) {   // latar dipaksa tetap gelap supaya teks terbaca
    var r = parseInt(v.substr(1, 2), 16), g = parseInt(v.substr(3, 2), 16), b = parseInt(v.substr(5, 2), 16), mx = Math.max(r, g, b);
    if (mx > 40) { var k = 40 / mx; r = Math.round(r * k); g = Math.round(g * k); b = Math.round(b * k); }
    function p(x) { return (x < 16 ? '0' : '') + x.toString(16); }
    return '#' + p(r) + p(g) + p(b);
  }
  function sync() {
    var c = TH.cur; if (!c) return;
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.value = v; };
    set('thc_acc', c.acc); set('thc_bg', c.bg); for (var i = 0; i < 4; i++) set('thc_o' + i, c.o[i]);
  }
  build();
})();
