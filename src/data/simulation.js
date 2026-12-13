import { LOADS, RELAY_CHANNEL } from '../config/defaults';

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Jadwal simulasi, bukan data mesin nyata.
const running = (ts) => { const h = new Date(ts).getHours(); return h >= 7 && h < 16 && h !== 12; };

export function makeSample(ts, prev, relays, rand) {
  const dtH = prev ? (ts - prev.ts) / 3.6e6 : 0;
  const run = running(ts);
  const socketOn = relays[RELAY_CHANNEL]?.on;
  const w = LOADS.controller
    + (run ? LOADS.machine[0] + rand() * (LOADS.machine[1] - LOADS.machine[0]) : 0)
    + (socketOn ? LOADS.socket : 0);
  const v = 220 + (rand() - 0.5) * 10;
  const i = w / (v * LOADS.pf);
  const p = v * i * LOADS.pf; // estimasi, PF diasumsikan
  return { ts, v, i, p, e: (prev ? prev.e : 0) + (p * dtH) / 1000, run, r1: !!socketOn };
}

export function buildHistory() {
  const r = mulberry(42);
  const rel = { [RELAY_CHANNEL]: { on: true } };
  const now = Date.now(), step = 3e5, a = [];
  let prev = null;
  for (let t = now - 2.592e8; t < now; t += step) { prev = makeSample(t, prev, rel, r); a.push(prev); }
  return a;
}
