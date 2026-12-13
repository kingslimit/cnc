// KONFIGURASI CONTOH (bukan tarif/standar resmi). Dapat diubah di halaman Pengaturan.
export const DEFAULT_SETTINGS = { tariff: 1500, energyLimit: 5, powerLimit: 700, vMin: 200, vMax: 240, iMax: 3.5, interval: 3 };

// Perangkat keras hanya memiliki SATU relay: channel 1 (GPIO 26) -> Stop Kontak.
export const RELAY_CHANNEL = 1;
export const RELAY_NAME = 'Stop Kontak';

// Beban (watt) untuk simulasi saja.
export const LOADS = { socket: 60, controller: 35, machine: [520, 680], pf: 0.9 };

export const RANGES = [
  { k: '15m', l: '15 menit', ms: 9e5 },
  { k: '1h', l: '1 jam', ms: 3.6e6 },
  { k: '6h', l: '6 jam', ms: 2.16e7 },
  { k: '24h', l: '24 jam', ms: 8.64e7 },
  { k: '3d', l: '3 hari', ms: 2.592e8 },
];

// Warna grafik (palet kategorikal yang sudah divalidasi untuk buta warna).
// Warna mengikuti parameter, tidak pernah berganti per halaman.
export const SERIES = {
  p: '#257de0', // Daya  - biru
  i: '#f47230', // Arus  - oranye
  v: '#00b894', // Tegangan - aqua
};
