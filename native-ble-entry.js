import { BleClient } from '@capacitor-community/bluetooth-le';
import { registerPlugin } from '@capacitor/core';

// Expose the native runtime microphone permission bridge to the web UI.
window.DLMSMicrophonePermission = registerPlugin('MicrophonePermission');

const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
const CHARACTERISTIC_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

let initialized = false;
let device = null;
let connected = false;

async function initialize() {
  if (initialized) return;
  await BleClient.initialize();
  initialized = true;
}

export const nativeBLE = {
  isConnected() {
    return connected && !!device;
  },

  getDevice() {
    return device;
  },

  hasDevice() {
    return !!device;
  },

  async _attach(onData, onDisconnect) {
    await BleClient.connect(device.deviceId, () => {
      connected = false;
      if (typeof onDisconnect === 'function') onDisconnect();
    });
    connected = true;

    try {
      await BleClient.startNotifications(
        device.deviceId,
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        (value) => {
          if (typeof onData === 'function') onData(value);
        }
      );
    } catch (error) {
      try { await BleClient.disconnect(device.deviceId); } catch (_) {}
      connected = false;
      throw error;
    }

    // Diagnostik: baca MTU hasil negosiasi (paket notifikasi maksimum = MTU - 3).
    let mtu = null;
    try { mtu = await BleClient.getMtu(device.deviceId); } catch (_) {}

    return { deviceId: device.deviceId, name: device.name || 'ESP32-S3', mtu };
  },

  async connect(onData, onDisconnect) {
    await initialize();
    device = await BleClient.requestDevice({ services: [SERVICE_UUID] });
    try {
      return await this._attach(onData, onDisconnect);
    } catch (error) {
      device = null;
      throw error;
    }
  },

  // Sambung ulang ke perangkat yang sama TANPA membuka pemilih perangkat.
  async reconnect(onData, onDisconnect) {
    await initialize();
    if (!device) throw new Error('Belum ada perangkat tersimpan');
    // Lepas sisa koneksi GATT lama di Android supaya sambungan baru bersih.
    try { await BleClient.disconnect(device.deviceId); } catch (_) {}
    return await this._attach(onData, onDisconnect);
  },

  async write(text) {
    if (!device || !connected) throw new Error('BLE belum terhubung');
    const bytes = new TextEncoder().encode(String(text));
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    await BleClient.write(device.deviceId, SERVICE_UUID, CHARACTERISTIC_UUID, view);
  },

  async disconnect() {
    if (device) {
      const id = device.deviceId;
      connected = false;
      device = null;
      try { await BleClient.disconnect(id); } catch (_) {}
    }
  }
};
