import { RANGES } from '../config/defaults';
import { Inbox } from 'lucide-react';

/* ---------- Kartu ---------- */
export const Card = ({ title, subtitle, right, children, className = '', bodyClass = 'p-5' }) => (
  <section className={`bg-white border border-slate-200/80 rounded-xl shadow-card animate-fade-in ${className}`}>
    {(title || right) && (
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {right}
      </header>
    )}
    <div className={bodyClass}>{children}</div>
  </section>
);

/* ---------- Badge status (selalu titik + label, tidak hanya warna) ---------- */
const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  gray: 'bg-slate-100 text-slate-600 ring-slate-500/15',
};
const DOTS = { green: 'bg-emerald-500', red: 'bg-red-500', amber: 'bg-amber-500', blue: 'bg-blue-500', gray: 'bg-slate-400' };

export const Badge = ({ tone = 'gray', dot = false, pulse = false, children }) => (
  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset whitespace-nowrap ${TONES[tone]}`}>
    {dot && (
      <span className="relative flex h-1.5 w-1.5">
        {pulse && <span className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${DOTS[tone]}`} />}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} />
      </span>
    )}
    {children}
  </span>
);

/* ---------- Kartu statistik ---------- */
export const Stat = ({ icon: I, label, value, unit, sub, warn, accent = 'amber' }) => {
  const chip = warn
    ? 'bg-red-50 text-red-600'
    : { amber: 'bg-amber-50 text-amber-600', blue: 'bg-blue-50 text-blue-600', orange: 'bg-orange-50 text-orange-600', teal: 'bg-teal-50 text-teal-600', slate: 'bg-slate-100 text-slate-600' }[accent];
  return (
    <div className={`relative bg-white border rounded-xl p-4 shadow-card animate-fade-in overflow-hidden ${warn ? 'border-red-200' : 'border-slate-200/80'}`}>
      {warn && <div className="absolute inset-x-0 top-0 h-0.5 bg-red-500" />}
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className={`p-1.5 rounded-lg ${chip}`}><I size={16} /></span>
      </div>
      <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 num">
        {value}
        {unit && <span className="text-sm font-medium text-slate-400 ml-1">{unit}</span>}
      </div>
      {sub && <div className={`text-xs mt-1 ${warn ? 'text-red-600 font-medium' : 'text-slate-400'}`}>{warn ? '⚠ ' : ''}{sub}</div>}
    </div>
  );
};

/* ---------- Pemilih rentang waktu (segmented) ---------- */
export const RangeSelect = ({ value, onChange }) => (
  <div className="inline-flex p-0.5 bg-slate-100 rounded-lg" role="radiogroup" aria-label="Rentang waktu">
    {RANGES.map((r) => (
      <button
        key={r.k}
        role="radio"
        aria-checked={value === r.k}
        onClick={() => onChange(r.k)}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${value === r.k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
      >
        {r.l}
      </button>
    ))}
  </div>
);

export const Empty = ({ text = 'Belum ada data pada rentang ini.' }) => (
  <div className="flex flex-col items-center gap-2 py-12 text-slate-400 text-sm">
    <div className="p-3 rounded-full bg-slate-50"><Inbox size={24} /></div>
    {text}
  </div>
);

export const Page = ({ title, desc, actions, children }) => (
  <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {desc && <p className="text-sm text-slate-500 mt-1 max-w-3xl">{desc}</p>}
      </div>
      {actions}
    </div>
    {children}
  </div>
);

export const DataTable = ({ cols, rows }) =>
  rows.length ? (
    <div className="overflow-x-auto -mx-5 -mb-5">
      <table className="w-full">
        <thead><tr>{cols.map((c) => <th key={c.h} className={`th ${c.num ? '!text-right' : ''}`}>{c.h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{cols.map((c) => <td key={c.h} className={`td ${c.num ? 'num text-right' : ''}`}>{c.f(r)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : <Empty />;

export const ChartBox = ({ h = 260, children }) => <div style={{ height: h }} className="w-full">{children}</div>;

/* ---------- Gaya grafik bersama (grid & sumbu samar) ---------- */
export const AXIS = { axisLine: false, tickLine: false, tick: { fontSize: 11, fill: '#64748b' } };
export const GRID = { vertical: false, stroke: '#e2e8f0', strokeDasharray: '0' };
export const CURSOR = { stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3' };
export const BAR_CURSOR = { fill: '#f1f5f9' };

/* Tooltip seragam: nilai dalam warna teks, warna seri hanya sebagai penanda. */
export const ChartTooltip = ({ active, payload, label, fmtValue }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      {label != null && <div className="font-medium text-slate-500 mb-1">{label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color || p.payload?.fill }} />
          <span className="text-slate-600">{p.name}</span>
          <span className="ml-auto pl-3 font-semibold text-slate-900 num">{fmtValue ? fmtValue(p.value, p) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* Legenda sederhana di atas grafik (dipakai saat >= 2 seri). */
export const Legend = ({ items }) => (
  <div className="flex flex-wrap gap-4 text-xs text-slate-600">
    {items.map(([name, color, dashed]) => (
      <span key={name} className="inline-flex items-center gap-1.5">
        <span className="w-4 h-0.5 rounded" style={{ background: dashed ? 'transparent' : color, borderTop: dashed ? `2px dashed ${color}` : 0 }} />
        {name}
      </span>
    ))}
  </div>
);
