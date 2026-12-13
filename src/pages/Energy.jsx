import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Activity, Gauge, Zap, BatteryCharging, Check } from 'lucide-react';
import { useMonitor } from '../hooks/useMonitor';
import { Card, Stat, Badge, RangeSelect, Page, ChartBox, DataTable, Empty, ChartTooltip, AXIS, GRID, CURSOR } from '../components/ui';
import { RANGES, SERIES } from '../config/defaults';
import { fmt, dtm, tm, hourLabel, inRange, downsample } from '../utils/format';

// [nama, satuan, warna, desimal]
const P = {
  v: ['Tegangan', 'V', SERIES.v, 1],
  i: ['Arus', 'A', SERIES.i, 2],
  p: ['Daya (estimasi)', 'W', SERIES.p, 0],
};

export default function Energy() {
  const { latest: l, samples, simulated } = useMonitor();
  const [rk, setRk] = useState('1h');
  const [sel, setSel] = useState(['v', 'i', 'p']);
  const ms = RANGES.find((r) => r.k === rk).ms;

  const rows = inRange(samples, ms);
  const data = downsample(rows).map((s) => ({ ...s, t: ms > 8.64e7 ? dtm(s.ts) : ms <= 3.6e6 ? tm(s.ts) : hourLabel(s.ts) }));
  const toggle = (k) => setSel((x) => (x.includes(k) ? x.filter((a) => a !== k) : [...x, k]));

  return (
    <Page
      title="Monitoring Energi"
      desc="Parameter listrik dari sensor. Daya dihitung sebagai V × I × PF (PF asumsi 0,9), pendekatan dan bukan daya aktif terukur."
      actions={simulated && <Badge tone="amber">Sumber: simulasi</Badge>}
    >
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={Activity} accent="teal" label="Tegangan" value={fmt(l?.v)} unit="V" />
        <Stat icon={Gauge} accent="orange" label="Arus" value={fmt(l?.i, 2)} unit="A" />
        <Stat icon={Zap} accent="blue" label="Daya" value={fmt(l?.p, 0)} unit="W" />
        <Stat icon={BatteryCharging} label="Energi kumulatif" value={fmt(l?.e, 2)} unit="kWh" sub="Sejak awal pencatatan" />
      </div>

      {/* Filter dalam satu baris */}
      <div className="flex flex-wrap items-center gap-3">
        <RangeSelect value={rk} onChange={setRk} />
        <div className="flex flex-wrap gap-2">
          {Object.entries(P).map(([k, [name, , color]]) => {
            const on = sel.includes(k);
            return (
              <button
                key={k}
                onClick={() => toggle(k)}
                aria-pressed={on}
                className={`inline-flex items-center gap-2 text-xs font-medium rounded-full pl-2 pr-3 py-1 border transition ${on ? 'bg-white border-slate-300 text-slate-800 shadow-sm' : 'bg-transparent border-slate-200 text-slate-400'}`}
              >
                <span className="grid place-items-center w-4 h-4 rounded-full" style={{ background: on ? color : '#e2e8f0' }}>
                  {on && <Check size={10} className="text-white" strokeWidth={3} />}
                </span>
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {sel.length === 0 || !data.length ? (
        <Card><Empty text={sel.length ? 'Belum ada data pada rentang ini.' : 'Pilih minimal satu parameter.'} /></Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          {sel.map((k) => {
            const [name, unit, color, d] = P[k];
            return (
              <Card key={k} title={name} subtitle={`Satuan ${unit}`} right={<span className="text-lg font-bold text-slate-900 num">{fmt(l?.[k], d)} <span className="text-xs text-slate-400 font-medium">{unit}</span></span>}>
                <ChartBox h={220}>
                  <ResponsiveContainer>
                    <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`g-${k}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={color} stopOpacity={0.2} />
                          <stop offset="100%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid {...GRID} />
                      <XAxis dataKey="t" {...AXIS} minTickGap={40} />
                      <YAxis {...AXIS} domain={['auto', 'auto']} unit={' ' + unit} width={60} />
                      <Tooltip cursor={CURSOR} content={<ChartTooltip fmtValue={(v) => `${fmt(v, d)} ${unit}`} />} />
                      <Area type="monotone" dataKey={k} name={name} stroke={color} strokeWidth={2} fill={`url(#g-${k})`} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartBox>
              </Card>
            );
          })}
        </div>
      )}

      <Card title="Riwayat pengukuran terbaru" subtitle="20 data terakhir pada rentang terpilih">
        <DataTable
          cols={[
            { h: 'Waktu', f: (r) => dtm(r.ts) },
            { h: 'Tegangan (V)', f: (r) => fmt(r.v), num: true },
            { h: 'Arus (A)', f: (r) => fmt(r.i, 2), num: true },
            { h: 'Daya (W)', f: (r) => fmt(r.p, 0), num: true },
            { h: 'Energi (kWh)', f: (r) => fmt(r.e, 3), num: true },
          ]}
          rows={[...rows].reverse().slice(0, 20)}
        />
      </Card>
    </Page>
  );
}
