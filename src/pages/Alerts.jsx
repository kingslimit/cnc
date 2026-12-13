import { useState } from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useMonitor } from '../hooks/useMonitor';
import { Card, Badge, Page, DataTable } from '../components/ui';
import { fmt, dtm } from '../utils/format';

const Chip = ({ active, onClick, children }) => (
  <button onClick={onClick} className={`px-3 py-1 text-xs font-medium rounded-full border transition ${active ? 'bg-navy-800 border-navy-800 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}>
    {children}
  </button>
);

export default function Alerts() {
  const { alerts, handle } = useMonitor();
  const [lv, setLv] = useState('');
  const [sx, setSx] = useState('');
  const rows = alerts.filter((a) => (!lv || a.level === lv) && (!sx || a.status === sx));
  const count = (f) => alerts.filter(f).length;

  return (
    <Page title="Peringatan" desc="Peringatan dihitung dari data 24 jam terakhir terhadap ambang batas di halaman Pengaturan.">
      <div className="grid grid-cols-3 gap-4">
        {[
          ['Kritis aktif', count((a) => a.level === 'Kritis' && a.status === 'Aktif'), AlertOctagon, 'text-red-600 bg-red-50'],
          ['Peringatan aktif', count((a) => a.level === 'Peringatan' && a.status === 'Aktif'), AlertTriangle, 'text-amber-600 bg-amber-50'],
          ['Ditangani', count((a) => a.status === 'Ditangani'), CheckCircle2, 'text-emerald-600 bg-emerald-50'],
        ].map(([l, n, I, c]) => (
          <div key={l} className="bg-white border border-slate-200/80 rounded-xl shadow-card p-4 flex items-center gap-3">
            <span className={`p-2 rounded-lg ${c}`}><I size={20} /></span>
            <div><div className="text-2xl font-bold num">{n}</div><div className="text-xs text-slate-500">{l}</div></div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-medium text-slate-500 mr-1">Prioritas</span>
        {['', 'Kritis', 'Peringatan'].map((v) => <Chip key={v} active={lv === v} onClick={() => setLv(v)}>{v || 'Semua'}</Chip>)}
        <span className="text-xs font-medium text-slate-500 ml-3 mr-1">Status</span>
        {['', 'Aktif', 'Ditangani'].map((v) => <Chip key={v} active={sx === v} onClick={() => setSx(v)}>{v || 'Semua'}</Chip>)}
        <span className="ml-auto text-sm text-slate-500">{rows.length} peringatan</span>
      </div>

      <Card>
        <DataTable
          cols={[
            { h: 'Jenis', f: (a) => <span className="font-medium text-slate-800">{a.type}</span> },
            { h: 'Prioritas', f: (a) => <Badge tone={a.level === 'Kritis' ? 'red' : 'amber'} dot>{a.level}</Badge> },
            { h: 'Waktu', f: (a) => <span className="num text-slate-600">{dtm(a.ts)}</span> },
            {
              h: 'Parameter',
              f: (a) => a.value == null ? a.param : (
                <span className="num">{a.param}: <b>{fmt(a.value, a.unit === 'A' || a.unit === 'kWh' ? 2 : 0)} {a.unit}</b> <span className="text-slate-400">(batas {fmt(a.limit, a.unit === 'W' ? 0 : 1)} {a.unit})</span></span>
              ),
            },
            { h: 'Status', f: (a) => <Badge tone={a.status === 'Aktif' ? 'red' : 'green'} dot>{a.status}</Badge> },
            { h: 'Aksi', f: (a) => a.status === 'Aktif' ? <button className="btn-ghost !px-3 !py-1 !text-xs" onClick={() => handle(a.id)}>Tandai ditangani</button> : null },
          ]}
          rows={rows}
        />
      </Card>
    </Page>
  );
}
