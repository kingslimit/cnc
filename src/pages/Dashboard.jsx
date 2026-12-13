import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Gauge, Zap, Wallet, Cpu, Factory, PlugZap, BatteryCharging, ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { useMonitor } from '../hooks/useMonitor';
import { Card, Stat, Badge, RangeSelect, Empty, Page, ChartBox, ChartTooltip, AXIS, GRID, CURSOR, BAR_CURSOR } from '../components/ui';
import { RANGES, RELAY_CHANNEL, RELAY_NAME, SERIES } from '../config/defaults';
import { fmt, rupiah, tm, dtm, inRange, bucket } from '../utils/format';

const Row = ({ icon: I, label, children }) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0 text-sm">
    <span className="flex items-center gap-3 text-slate-600">
      <span className="p-1.5 rounded-lg bg-slate-50 text-slate-500"><I size={16} /></span>{label}
    </span>
    {children}
  </div>
);

export default function Dashboard() {
  const { latest: l, conn, settings: st, samples, energyToday, costToday, alerts } = useMonitor();
  const [rk, setRk] = useState('6h');
  const ms = RANGES.find((r) => r.k === rk).ms;

  const live = samples.slice(-60).map((s) => ({ t: tm(s.ts), p: +s.p.toFixed(1) }));
  const hourly = bucket(inRange(samples, Math.max(ms, 3.6e6 * 2)), 'hour').map((b) => ({ label: b.label, kwh: +b.kwh.toFixed(3) }));
  const offline = !conn.online;
  const socket = conn.relays?.[RELAY_CHANNEL] || { on: false };
  const activeAlerts = alerts.filter((a) => a.status === 'Aktif');

  return (
    <Page title="Dashboard" desc="Ringkasan kondisi energi dan operasional mesin CNC.">
      {offline && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-4">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div><span className="font-semibold">ESP32 terputus.</span> Nilai di bawah adalah pembacaan terakhir pada {dtm(conn.lastSeen)}, bukan data saat ini.</div>
        </div>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        <Stat icon={Activity} accent="teal" label="Tegangan" value={fmt(l?.v)} unit="V" warn={l && (l.v < st.vMin || l.v > st.vMax)} sub={`Batas ${st.vMin}–${st.vMax} V`} />
        <Stat icon={Gauge} accent="orange" label="Arus" value={fmt(l?.i, 2)} unit="A" warn={l && l.i > st.iMax} sub={`Batas ${st.iMax} A`} />
        <Stat icon={Zap} accent="blue" label="Daya (estimasi)" value={fmt(l?.p, 0)} unit="W" warn={l && l.p > st.powerLimit} sub={`Ambang ${st.powerLimit} W`} />
        <Stat icon={BatteryCharging} label="Energi hari ini" value={fmt(energyToday, 2)} unit="kWh" warn={energyToday > st.energyLimit} sub={`Batas ${st.energyLimit} kWh/hari`} />
        <Stat icon={Wallet} accent="slate" label="Biaya hari ini" value={rupiah(costToday)} sub={`Tarif ${rupiah(st.tariff)}/kWh`} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <Card title="Status sistem">
          <div className="-my-3">
            <Row icon={Cpu} label="ESP32"><Badge tone={offline ? 'red' : 'green'} dot>{offline ? 'Offline' : 'Online'}</Badge></Row>
            <Row icon={Factory} label="Mesin CNC"><Badge tone={offline ? 'gray' : l?.run ? 'green' : 'gray'} dot>{offline ? 'Tidak diketahui' : l?.run ? 'Beroperasi' : 'Idle'}</Badge></Row>
            <Row icon={PlugZap} label={RELAY_NAME}><Badge tone={offline ? 'gray' : socket.on ? 'green' : 'gray'} dot>{offline ? 'Tidak tersedia' : socket.on ? 'ON' : 'OFF'}</Badge></Row>
          </div>
          <Link to="/kontrol" className="btn-ghost w-full mt-5">
            <PlugZap size={16} />Kontrol stop kontak<ArrowRight size={14} className="ml-auto" />
          </Link>
          <p className="text-xs text-slate-400 mt-3">Pembaruan terakhir {dtm(conn.lastSeen)}</p>
        </Card>

        <Card title="Daya real-time" subtitle="60 sampel terakhir" className="lg:col-span-2" right={<span className="text-2xl font-bold text-slate-900 num">{fmt(l?.p, 0)}<span className="text-sm text-slate-400 font-medium ml-1">W</span></span>}>
          {live.length ? (
            <ChartBox h={240}>
              <ResponsiveContainer>
                <AreaChart data={live} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={SERIES.p} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={SERIES.p} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="t" {...AXIS} minTickGap={40} />
                  <YAxis {...AXIS} unit=" W" width={56} domain={['auto', 'auto']} />
                  <Tooltip cursor={CURSOR} content={<ChartTooltip fmtValue={(v) => `${fmt(v, 0)} W`} />} />
                  <Area type="monotone" dataKey="p" name="Daya" stroke={SERIES.p} strokeWidth={2} fill="url(#gP)" dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartBox>
          ) : <Empty text="Belum ada data dari perangkat." />}
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <Card title="Konsumsi energi per jam" subtitle="kWh per jam" right={<RangeSelect value={rk} onChange={setRk} />} className="lg:col-span-2">
          {hourly.length ? (
            <ChartBox>
              <ResponsiveContainer>
                <BarChart data={hourly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} minTickGap={20} />
                  <YAxis {...AXIS} width={52} tickFormatter={(v) => fmt(v, v && v < 0.1 ? 3 : 1)} />
                  <Tooltip cursor={BAR_CURSOR} content={<ChartTooltip fmtValue={(v) => `${fmt(v, 3)} kWh`} />} />
                  <Bar dataKey="kwh" name="Energi" fill={SERIES.p} radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </ChartBox>
          ) : <Empty />}
        </Card>

        <Card title="Peringatan terbaru" right={<Link className="text-xs text-amber-700 font-semibold hover:underline inline-flex items-center gap-1" to="/peringatan">Lihat semua<ArrowRight size={12} /></Link>}>
          {activeAlerts.length ? (
            <ul className="-my-2">
              {activeAlerts.slice(0, 5).map((a) => (
                <li key={a.id} className="flex gap-3 py-2.5 border-b border-slate-100 last:border-0">
                  <AlertTriangle size={16} className={`shrink-0 mt-0.5 ${a.level === 'Kritis' ? 'text-red-500' : 'text-amber-500'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-sm font-medium text-slate-800 truncate">{a.type}</span>
                      <Badge tone={a.level === 'Kritis' ? 'red' : 'amber'}>{a.level}</Badge>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 num">{dtm(a.ts)}</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 py-10 text-sm text-slate-500">
              <div className="p-3 rounded-full bg-emerald-50 text-emerald-600"><ShieldCheck size={24} /></div>
              Semua parameter normal.
            </div>
          )}
        </Card>
      </div>
    </Page>
  );
}
