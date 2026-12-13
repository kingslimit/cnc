import { useState, useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { BatteryCharging, Wallet, Zap, History, CalendarDays, TrendingUp, TrendingDown } from 'lucide-react';
import { useMonitor } from '../hooks/useMonitor';
import { Card, Stat, Page, ChartBox, DataTable, Empty, ChartTooltip, Legend, AXIS, GRID, CURSOR, BAR_CURSOR } from '../components/ui';
import { SERIES } from '../config/defaults';
import { fmt, rupiah, dtm, bucket, energyBetween } from '../utils/format';

const iso = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function Analytics() {
  const { samples, settings: st } = useMonitor();
  const [from, setFrom] = useState(iso(Date.now() - 2 * 864e5));
  const [to, setTo] = useState(iso(Date.now()));

  const a = new Date(from + 'T00:00:00').getTime();
  const b = new Date(to + 'T23:59:59').getTime();
  const bad = !from || !to || a > b;

  const rows = useMemo(() => (bad ? [] : samples.filter((s) => s.ts >= a && s.ts <= b)), [samples, a, b, bad]);
  const days = bucket(rows, 'day');
  const hrs = bucket(rows, 'hour');
  const kwh = days.reduce((s, d) => s + d.kwh, 0);
  const len = b - a;
  const prev = bad ? 0 : energyBetween(samples, a - len, a - 1);
  const hasPrev = samples.length && samples[0].ts <= a - len + len * 0.5 && prev > 0;
  const diff = kwh - prev;

  return (
    <Page
      title="Riwayat dan Analitik Energi"
      desc="Analisis konsumsi berdasarkan rentang tanggal."
      actions={
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs font-medium text-slate-500">Dari<input type="date" className="inp mt-1 !py-1.5" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-xs font-medium text-slate-500">Sampai<input type="date" className="inp mt-1 !py-1.5" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
      }
    >
      {bad && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2"><CalendarDays size={16} />Rentang tanggal tidak valid.</div>}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={BatteryCharging} label="Total energi" value={fmt(kwh, 2)} unit="kWh" />
        <Stat icon={Wallet} accent="slate" label="Estimasi biaya" value={rupiah(kwh * st.tariff)} sub={`Tarif ${rupiah(st.tariff)}/kWh`} />
        <Stat icon={Zap} accent="blue" label="Daya puncak" value={fmt(Math.max(0, ...rows.map((r) => r.p)), 0)} unit="W" />
        <Stat
          icon={hasPrev ? (diff > 0 ? TrendingUp : TrendingDown) : History}
          accent="slate"
          label="Periode sebelumnya"
          value={hasPrev ? fmt(prev, 2) : '–'}
          unit={hasPrev ? 'kWh' : ''}
          sub={hasPrev ? `${diff > 0 ? 'Naik' : 'Turun'} ${fmt(Math.abs(diff), 2)} kWh` : 'Data historis tidak tersedia'}
        />
      </div>

      {!days.length ? <Card><Empty /></Card> : (
        <>
          <div className="grid lg:grid-cols-2 gap-5">
            <Card title="Konsumsi energi harian" subtitle="kWh per hari">
              <ChartBox>
                <ResponsiveContainer>
                  <BarChart data={days.map((d) => ({ ...d, kwh: +d.kwh.toFixed(3) }))} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid {...GRID} />
                    <XAxis dataKey="label" {...AXIS} />
                    <YAxis {...AXIS} width={52} tickFormatter={(v) => fmt(v, v && v < 0.1 ? 3 : 1)} />
                    <Tooltip cursor={BAR_CURSOR} content={<ChartTooltip fmtValue={(v) => `${fmt(v, 3)} kWh`} />} />
                    <Bar dataKey="kwh" name="Energi" fill={SERIES.p} radius={[4, 4, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>
            </Card>

            <Card title="Tren daya per jam" right={<Legend items={[['Rata-rata', SERIES.p], ['Puncak', SERIES.i]]} />}>
              <ChartBox>
                <ResponsiveContainer>
                  <LineChart data={hrs.map((h) => ({ ...h, pavg: +h.pavg.toFixed(0), pmax: +h.pmax.toFixed(0), label: dtm(h.t).slice(0, 12) }))} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid {...GRID} />
                    <XAxis dataKey="label" {...AXIS} minTickGap={50} />
                    <YAxis {...AXIS} unit=" W" width={60} />
                    <Tooltip cursor={CURSOR} content={<ChartTooltip fmtValue={(v) => `${fmt(v, 0)} W`} />} />
                    <Line dataKey="pavg" name="Rata-rata" stroke={SERIES.p} dot={hrs.length < 3 && { r: 4, fill: SERIES.p }} strokeWidth={2} activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} />
                    <Line dataKey="pmax" name="Puncak" stroke={SERIES.i} dot={hrs.length < 3 && { r: 4, fill: SERIES.i }} strokeWidth={2} activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartBox>
            </Card>
          </div>

          <Card title="Ringkasan harian">
            <DataTable
              cols={[
                { h: 'Tanggal', f: (r) => r.label },
                { h: 'Energi (kWh)', f: (r) => fmt(r.kwh, 2), num: true },
                { h: 'Daya puncak (W)', f: (r) => fmt(r.pmax, 0), num: true },
                { h: 'Biaya', f: (r) => rupiah(r.kwh * st.tariff), num: true },
              ]}
              rows={days}
            />
          </Card>

          <Card title="Riwayat pengukuran" subtitle="50 data terbaru pada rentang">
            <DataTable
              cols={[
                { h: 'Waktu', f: (r) => dtm(r.ts) },
                { h: 'V', f: (r) => fmt(r.v), num: true },
                { h: 'A', f: (r) => fmt(r.i, 2), num: true },
                { h: 'W', f: (r) => fmt(r.p, 0), num: true },
                { h: 'kWh kumulatif', f: (r) => fmt(r.e, 3), num: true },
              ]}
              rows={[...rows].reverse().slice(0, 50)}
            />
          </Card>
        </>
      )}
    </Page>
  );
}
