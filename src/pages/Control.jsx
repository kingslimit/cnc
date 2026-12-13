import { PlugZap, Power, Loader2, Factory, CheckCircle2, XCircle, Info, WifiOff, Cpu } from 'lucide-react';
import { useMonitor } from '../hooks/useMonitor';
import { Card, Badge, Page } from '../components/ui';
import { dtm, fmt } from '../utils/format';
import { RELAY_CHANNEL, RELAY_NAME } from '../config/defaults';

/* Saklar besar untuk satu-satunya relay: Stop Kontak (channel 1, GPIO 26). */
function SocketControl() {
  const { conn, cmd, sendRelay } = useMonitor();
  const relay = conn.relays?.[RELAY_CHANNEL] || { on: false };
  const c = cmd[RELAY_CHANNEL] || {};
  const pending = c.state === 'pending';
  const offline = !conn.online;
  const on = relay.on && !offline;
  const toggle = () => sendRelay(RELAY_CHANNEL, !relay.on);

  return (
    <Card
      title={`Relay ${RELAY_NAME}`}
      subtitle={`Channel ${RELAY_CHANNEL} · GPIO 26 · satu-satunya beban yang dapat dikendalikan`}
      right={<Badge tone={offline ? 'gray' : on ? 'green' : 'gray'} dot>{offline ? 'Tidak tersedia' : on ? 'ON' : 'OFF'}</Badge>}
      bodyClass="p-6"
    >
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Ikon besar dengan efek menyala */}
        <div className={`relative grid place-items-center w-32 h-32 rounded-3xl transition-all duration-300 ${on ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-navy-900 shadow-xl shadow-amber-500/30' : 'bg-slate-100 text-slate-400'}`}>
          {on && <span className="absolute inset-0 rounded-3xl ring-4 ring-amber-300/40 animate-pulse" />}
          <PlugZap size={56} strokeWidth={1.6} />
        </div>

        <div className="flex-1 w-full text-center sm:text-left">
          <div className="text-3xl font-bold tracking-tight text-slate-900">{offline ? 'Status tidak diketahui' : on ? 'Stop kontak menyala' : 'Stop kontak mati'}</div>
          <p className="text-sm text-slate-500 mt-1">
            Status terkonfirmasi oleh perangkat. Perubahan terakhir: <span className="num">{dtm(relay.at)}</span>
          </p>

          <div className="mt-5 flex flex-col sm:flex-row items-center gap-4">
            {/* Toggle switch */}
            <button
              role="switch"
              aria-checked={!!relay.on}
              aria-label={`Saklar ${RELAY_NAME}`}
              disabled={pending || offline}
              onClick={toggle}
              className={`relative inline-flex h-10 w-20 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${relay.on ? 'bg-emerald-500' : 'bg-slate-300'}`}
            >
              <span className={`grid place-items-center h-8 w-8 rounded-full bg-white shadow-md transform transition-transform duration-200 ${relay.on ? 'translate-x-11' : 'translate-x-1'}`}>
                {pending ? <Loader2 size={16} className="animate-spin text-slate-500" /> : <Power size={16} className={relay.on ? 'text-emerald-600' : 'text-slate-400'} />}
              </span>
            </button>
            <div className="flex gap-2">
              <button className="btn bg-emerald-600 text-white hover:bg-emerald-700" disabled={pending || offline || relay.on} onClick={() => sendRelay(RELAY_CHANNEL, true)}>
                Nyalakan
              </button>
              <button className="btn bg-slate-800 text-white hover:bg-slate-900" disabled={pending || offline || !relay.on} onClick={() => sendRelay(RELAY_CHANNEL, false)}>
                Matikan
              </button>
            </div>
          </div>

          <div className="mt-4 text-sm min-h-[24px]" aria-live="polite">
            {pending && <span className="inline-flex items-center gap-1.5 text-amber-700"><Loader2 size={16} className="animate-spin" />Menunggu konfirmasi perangkat…</span>}
            {c.state === 'ok' && <span className="inline-flex items-center gap-1.5 text-emerald-700"><CheckCircle2 size={16} />Perintah dikonfirmasi {dtm(c.at)}</span>}
            {c.state === 'fail' && <span className="inline-flex items-center gap-1.5 text-red-600"><XCircle size={16} />Gagal: {c.msg}</span>}
            {offline && !c.state && <span className="inline-flex items-center gap-1.5 text-red-600"><WifiOff size={16} />Perangkat offline, kontrol dinonaktifkan.</span>}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function Control() {
  const { conn, latest } = useMonitor();
  const offline = !conn.online;

  return (
    <Page title="Kontrol Stop Kontak" desc="Sistem ini memiliki satu relay yang mengendalikan stop kontak. Mesin CNC tidak dapat dikendalikan dari aplikasi ini.">
      <SocketControl />

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Status mesin CNC" subtitle="Terpisah dari relay stop kontak">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600"><Factory size={24} /></div>
            <div>
              <Badge tone={offline ? 'gray' : latest?.run ? 'green' : 'gray'} dot>{offline ? 'Tidak diketahui' : latest?.run ? 'Beroperasi' : 'Idle'}</Badge>
              <div className="text-xs text-slate-500 mt-1.5">Daya terbaca: <span className="font-semibold text-slate-700 num">{fmt(latest?.p, 0)} W</span></div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 leading-relaxed">
            Sumber status mesin dari perangkat nyata (misalnya ambang arus atau sinyal I/O) belum ditentukan. Status relay tidak dipakai untuk menyimpulkannya.
          </p>
        </Card>

        <Card title="Informasi perangkat keras">
          <ul className="text-sm space-y-3">
            <li className="flex items-center gap-3"><Cpu size={16} className="text-slate-400" /><span className="text-slate-500">Kontroler</span><span className="ml-auto font-medium">ESP32 DevKit</span></li>
            <li className="flex items-center gap-3"><PlugZap size={16} className="text-slate-400" /><span className="text-slate-500">Relay</span><span className="ml-auto font-medium">1 channel · Stop Kontak</span></li>
            <li className="flex items-center gap-3"><Info size={16} className="text-slate-400" /><span className="text-slate-500">Topik MQTT</span><span className="ml-auto font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">cnc/relay/set</span></li>
          </ul>
        </Card>
      </div>
    </Page>
  );
}
