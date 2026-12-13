import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Zap, PlugZap, BarChart3, Bell, Settings, Menu, X, Factory, Clock } from 'lucide-react';
import { useMonitor } from '../hooks/useMonitor';
import { Badge } from '../components/ui';
import { tm } from '../utils/format';
import { RELAY_CHANNEL } from '../config/defaults';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/energi', label: 'Monitoring Energi', icon: Zap },
  { to: '/kontrol', label: 'Kontrol Stop Kontak', icon: PlugZap },
  { to: '/analitik', label: 'Riwayat & Analitik', icon: BarChart3 },
  { to: '/peringatan', label: 'Peringatan', icon: Bell },
  { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { conn, latest, alerts, simulated, loading } = useMonitor();
  const { pathname } = useLocation();
  const activeAlerts = alerts.filter((a) => a.status === 'Aktif').length;
  const socketOn = conn.relays?.[RELAY_CHANNEL]?.on;
  const current = NAV.find((n) => (n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)));

  return (
    <div className="min-h-screen flex">
      {open && <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm z-30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* ---------- Sidebar ---------- */}
      <aside className={`fixed lg:sticky top-0 h-screen w-64 shrink-0 bg-gradient-to-b from-navy-800 to-navy-950 text-slate-300 z-40 flex flex-col transition-transform duration-200 ${open ? '' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center gap-3 px-5 h-16">
          <div className="bg-gradient-to-br from-amber-300 to-amber-500 text-navy-900 p-2 rounded-lg shadow-lg shadow-amber-500/20">
            <Factory size={18} />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-white tracking-tight">CNC Energy</div>
            <div className="text-[11px] text-slate-400">Monitoring Industrial IoT</div>
          </div>
          <button className="lg:hidden ml-auto p-1 rounded hover:bg-white/10" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={20} /></button>
        </div>

        <div className="px-5 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Menu</div>
        <nav className="px-3 space-y-0.5 flex-1">
          {NAV.map(({ to, label, icon: I }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive ? 'bg-white/10 text-white font-semibold' : 'hover:bg-white/5 hover:text-white'}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-amber-400" />}
                  <I size={18} className={isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'} />
                  {label}
                  {to === '/peringatan' && activeAlerts > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center">{activeAlerts}</span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Ringkasan perangkat */}
        <div className="m-3 p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">ESP32</span>
            <span className={`flex items-center gap-1.5 font-medium ${conn.online ? 'text-emerald-400' : 'text-red-400'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${conn.online ? 'bg-emerald-400' : 'bg-red-400'}`} />
              {conn.online ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Stop kontak</span>
            <span className="font-medium text-slate-200">{!conn.online ? '—' : socketOn ? 'ON' : 'OFF'}</span>
          </div>
        </div>
        <div className="px-5 pb-4 text-[11px] text-slate-500">Tugas Akhir · v0.2</div>
      </aside>

      {/* ---------- Konten ---------- */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200/80 h-16 px-4 lg:px-8 flex items-center gap-3">
          <button className="lg:hidden p-1.5 -ml-1.5 rounded hover:bg-slate-100" onClick={() => setOpen(true)} aria-label="Buka menu"><Menu size={22} /></button>
          <span className="text-sm font-medium text-slate-500 hidden sm:block">{current?.label}</span>
          <div className="flex-1" />
          {simulated && <Badge tone="amber">Mode simulasi</Badge>}
          <Badge tone={conn.online ? 'green' : 'red'} dot pulse={conn.online}>{conn.online ? 'ESP32 online' : 'ESP32 offline'}</Badge>
          <span className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 num">
            <Clock size={13} />{loading ? '…' : tm(latest?.ts)}
          </span>
        </header>
        <main className="p-4 lg:p-8 max-w-[1500px] w-full mx-auto"><Outlet /></main>
      </div>
    </div>
  );
}
