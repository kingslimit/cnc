import { useState } from 'react';
import { Save, RotateCcw, CheckCircle2, XCircle, Wallet, Gauge } from 'lucide-react';
import { useMonitor } from '../hooks/useMonitor';
import { Card, Page, Badge } from '../components/ui';
import { DEFAULT_SETTINGS } from '../config/defaults';

// [key, label, step, satuan]
const GROUPS = [
  { title: 'Tarif & energi', icon: Wallet, fields: [['tariff', 'Tarif listrik', 1, 'Rp/kWh'], ['energyLimit', 'Batas energi harian', 0.1, 'kWh'], ['interval', 'Interval penyegaran', 1, 'detik']] },
  { title: 'Ambang batas listrik', icon: Gauge, fields: [['powerLimit', 'Ambang daya', 1, 'W'], ['vMin', 'Tegangan minimum', 1, 'V'], ['vMax', 'Tegangan maksimum', 1, 'V'], ['iMax', 'Batas arus', 0.1, 'A']] },
];
const ALL = GROUPS.flatMap((g) => g.fields);
const toForm = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)]));

export default function SettingsPage() {
  const { settings, save } = useMonitor();
  const [f, setF] = useState(toForm(settings));
  const [err, setErr] = useState({});
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const er = {}, n = {};
    for (const [k] of ALL) {
      const v = Number(f[k]);
      if (f[k] === '' || !isFinite(v) || v <= 0) er[k] = 'Harus angka lebih dari 0';
      n[k] = v;
    }
    if (!er.vMin && !er.vMax && n.vMin >= n.vMax) er.vMax = 'Harus lebih besar dari minimum';
    if (!er.interval && (n.interval < 1 || n.interval > 60)) er.interval = 'Isi 1–60 detik';
    setErr(er); setMsg(null);
    if (Object.keys(er).length) return setMsg({ ok: false, t: 'Periksa kembali isian yang salah.' });
    setBusy(true);
    try { await save(n); setMsg({ ok: true, t: 'Pengaturan tersimpan dan langsung dipakai.' }); }
    catch { setMsg({ ok: false, t: 'Gagal menyimpan pengaturan.' }); }
    setBusy(false);
  };

  return (
    <Page title="Pengaturan" desc="Nilai awal adalah konfigurasi contoh, bukan tarif atau standar resmi. Disimpan di browser ini.">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid lg:grid-cols-2 gap-5">
          {GROUPS.map(({ title, icon: I, fields }) => (
            <Card key={title} title={<span className="inline-flex items-center gap-2"><I size={16} className="text-amber-500" />{title}</span>} right={<Badge tone="amber">Nilai contoh</Badge>}>
              <div className="grid sm:grid-cols-2 gap-4">
                {fields.map(([k, l, s, u]) => (
                  <label key={k} className="text-sm font-medium text-slate-700">
                    {l}
                    <div className="relative mt-1.5">
                      <input type="number" step={s} className={`inp pr-16 num ${err[k] ? '!border-red-400 !ring-red-200' : ''}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">{u}</span>
                    </div>
                    {err[k] && <span className="text-xs text-red-600 font-normal">{err[k]}</span>}
                  </label>
                ))}
              </div>
            </Card>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-primary" disabled={busy}><Save size={16} />{busy ? 'Menyimpan…' : 'Simpan pengaturan'}</button>
          <button type="button" className="btn-ghost" onClick={() => setF(toForm(DEFAULT_SETTINGS))}><RotateCcw size={16} />Kembalikan contoh</button>
          {msg && <span className={`inline-flex items-center gap-1.5 text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-600'}`}>{msg.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{msg.t}</span>}
        </div>
      </form>
    </Page>
  );
}
