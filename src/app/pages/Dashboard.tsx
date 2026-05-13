import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Activity, AlertTriangle, CheckCircle2, Clock, TrendingUp, Thermometer, Gauge, Zap } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

/* ─── Shared tooltip ─── */
const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs shadow-xl" style={{ background: '#0d1424', border: '1px solid #1a2540' }}>
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p: any) => <p key={p.name} style={{ color: p.color || p.fill }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</p>)}
    </div>
  );
};

/* ─── Stat card ─── */
function StatCard({ title, value, sub, icon: Icon, color, trend }: { title: string; value: string | number; sub: string; icon: React.ElementType; color: string; trend?: string }) {
  return (
    <div className="relative rounded-xl p-5 overflow-hidden flex flex-col gap-3" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-5 -translate-y-1/3 translate-x-1/3" style={{ background: color }} />
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-sm">{title}</span>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}22` }}>
          <Icon size={17} style={{ color }} />
        </div>
      </div>
      <div>
        <div className="text-slate-100 text-3xl mb-0.5" style={{ fontWeight: 700 }}>{value}</div>
        <div className="text-slate-500 text-xs">{sub}</div>
      </div>
      {trend && <div className="text-xs" style={{ color }}>{trend}</div>}
    </div>
  );
}

/* ─── Colour maps ─── */
const SEV_COLOR: Record<string, string> = { Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#3b82f6' };
const ACT_COLOR: Record<string, string> = { error: '#ef4444', warning: '#f59e0b', success: '#22c55e', info: '#3b82f6' };

export function Dashboard() {
  const { conveyors, faults, maintenanceLogs, activityLogs, history } = useSimulation();

  const stats = useMemo(() => ({
    total:    conveyors.length,
    active:   conveyors.filter(c => c.status === 'ON').length,
    faulty:   conveyors.filter(c => c.faultStatus).length,
    pending:  maintenanceLogs.filter(m => m.status !== 'Completed').length,
    openFaults: faults.filter(f => f.status !== 'Resolved').length,
  }), [conveyors, faults, maintenanceLogs]);

  const pieStat = useMemo(() => [
    { name: 'Active',  value: conveyors.filter(c => c.status === 'ON' && !c.faultStatus).length, color: '#22c55e' },
    { name: 'Faulty',  value: conveyors.filter(c => c.faultStatus).length,                       color: '#ef4444' },
    { name: 'Offline', value: conveyors.filter(c => c.status === 'OFF' && !c.faultStatus).length,color: '#475569' },
  ], [conveyors]);

  const faultBar = useMemo(() => {
    const m: Record<string, number> = {};
    faults.forEach(f => { m[f.conveyorId] = (m[f.conveyorId] || 0) + 1; });
    return Object.entries(m).slice(0, 6).map(([id, count]) => ({ id, count }));
  }, [faults]);

  const sevBar = useMemo(() => {
    const c = { Critical: 0, High: 0, Medium: 0, Low: 0 } as Record<string, number>;
    faults.filter(f => f.status !== 'Resolved').forEach(f => c[f.severity] = (c[f.severity] || 0) + 1);
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [faults]);

  const on       = conveyors.filter(c => c.status === 'ON');
  const avgSpeed = on.length ? (on.reduce((a, c) => a + c.speed, 0) / on.length).toFixed(1) : '0';
  const avgTemp  = on.length ? (on.reduce((a, c) => a + c.temperature, 0) / on.length).toFixed(1) : '0';

  return (
    <div className="space-y-6">

      {/* ── Primary stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Conveyors"     value={stats.total}  sub="Registered units"                             icon={Activity}     color="#3b82f6" trend="↑ 2 added this month" />
        <StatCard title="Active Conveyors"    value={stats.active} sub={`${Math.round(stats.active / stats.total * 100)}% operational`}   icon={CheckCircle2} color="#22c55e" trend="Running normally" />
        <StatCard title="Faulty Units"        value={stats.faulty} sub={`${stats.openFaults} open fault reports`}     icon={AlertTriangle} color="#ef4444" trend={stats.faulty > 0 ? '⚠ Attention needed' : '✓ All clear'} />
        <StatCard title="Maintenance Pending" value={stats.pending} sub="Scheduled or in-progress"                    icon={Clock}         color="#f59e0b" trend="Next: 2026-05-16" />
      </div>

      {/* ── Live metric chips ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg Speed',      value: `${avgSpeed} RPM`, icon: Gauge,      color: '#818cf8' },
          { label: 'Avg Temperature',value: `${avgTemp}°C`,    icon: Thermometer, color: '#fb923c' },
          { label: 'Uptime Rate',    value: `${(stats.active / stats.total * 100).toFixed(1)}%`, icon: TrendingUp, color: '#34d399' },
          { label: 'Power Efficiency',value: `${(88 + Math.random() * 4).toFixed(1)}%`, icon: Zap, color: '#fbbf24' },
        ].map(m => (
          <div key={m.label} className="flex items-center gap-4 px-5 py-4 rounded-xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${m.color}18` }}>
              <m.icon size={18} style={{ color: m.color }} />
            </div>
            <div>
              <div className="text-slate-400 text-xs">{m.label}</div>
              <div className="text-slate-100" style={{ fontWeight: 700, fontSize: '1.1rem' }}>{m.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Line chart */}
        <div className="lg:col-span-2 rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-slate-200">Live System Metrics</h3>
              <p className="text-slate-500 text-xs">Avg speed & temperature — refreshes every 3 s</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 rounded bg-blue-400" />Speed</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 rounded bg-orange-400" />Temp</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={history} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" />
              <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey="speed"       stroke="#60a5fa" strokeWidth={2} dot={false} name="Speed" />
              <Line type="monotone" dataKey="temperature" stroke="#fb923c" strokeWidth={2} dot={false} name="Temp" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie */}
        <div className="rounded-xl p-5 flex flex-col" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <h3 className="text-slate-200 mb-1">Conveyor Status</h3>
          <p className="text-slate-500 text-xs mb-3">Distribution overview</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieStat} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                {pieStat.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v} units`, n]} contentStyle={{ background: '#0d1424', border: '1px solid #1a2540', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-auto pt-2">
            {pieStat.map(s => (
              <div key={s.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                  <span className="text-slate-400 text-xs">{s.name}</span>
                </div>
                <span className="text-slate-200 text-xs">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Severity bar */}
        <div className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <h3 className="text-slate-200 mb-1">Active Faults by Severity</h3>
          <p className="text-slate-500 text-xs mb-4">Open &amp; in-progress only</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={sevBar} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 10 }} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="value" name="Faults" radius={[4, 4, 0, 0]}>
                {sevBar.map((e, i) => <Cell key={i} fill={SEV_COLOR[e.name] ?? '#3b82f6'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Faults per conveyor */}
        <div className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <h3 className="text-slate-200 mb-1">Faults per Conveyor</h3>
          <p className="text-slate-500 text-xs mb-4">Cumulative fault history</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={faultBar} layout="vertical" barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: '#475569', fontSize: 10 }} />
              <YAxis type="category" dataKey="id" width={42} tick={{ fill: '#475569', fontSize: 10 }} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="count" name="Faults" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity log */}
        <div className="rounded-xl p-5 flex flex-col" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <h3 className="text-slate-200 mb-1">Activity Log</h3>
          <p className="text-slate-500 text-xs mb-4">Recent system events</p>
          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-44">
            {activityLogs.slice(0, 12).map(log => (
              <div key={log.id} className="flex items-start gap-2.5 py-1.5" style={{ borderBottom: '1px solid #131e30' }}>
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: ACT_COLOR[log.type] }} />
                <div className="min-w-0">
                  <div className="text-slate-300 text-xs truncate">{log.action}</div>
                  <div className="text-slate-500 text-xs truncate">{log.entity}</div>
                  <div className="text-slate-700 text-xs">{log.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Live conveyor table ── */}
      <div className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-slate-200">Live Conveyor Status</h3>
            <p className="text-slate-500 text-xs">Auto-refreshing every 3 s</p>
          </div>
          <span className="flex items-center gap-1.5 text-green-400 text-xs px-3 py-1.5 rounded-full" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Live
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #1a2540' }}>
                {['ID', 'Name', 'Location', 'Status', 'Speed (RPM)', 'Temp (°C)', 'Fault'].map(h => (
                  <th key={h} className="text-left text-xs text-slate-500 py-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {conveyors.map(c => (
                <tr key={c.id} className="hover:bg-white/2 transition-colors" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                  <td className="py-3 pr-4 text-blue-400 text-xs font-mono">{c.id}</td>
                  <td className="py-3 pr-4 text-slate-200 text-xs">{c.name}</td>
                  <td className="py-3 pr-4 text-slate-400 text-xs">{c.location}</td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${c.status === 'ON' ? 'bg-green-500/10 text-green-400 border-green-500/25' : 'bg-slate-500/10 text-slate-400 border-slate-500/25'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'ON' ? 'bg-green-400 animate-pulse' : 'bg-slate-500'}`} />
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-200 text-xs">{c.status === 'ON' ? c.speed.toFixed(1) : '—'}</td>
                  <td className="py-3 pr-4">
                    <span className={`font-mono text-xs ${c.temperature > 80 ? 'text-red-400' : c.temperature > 70 ? 'text-yellow-400' : 'text-slate-200'}`}>
                      {c.temperature.toFixed(1)}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${c.faultStatus ? 'bg-red-500/15 text-red-400 border-red-500/25' : 'bg-green-500/10 text-green-400 border-green-500/20'}`}>
                      {c.faultStatus ? '⚠ Fault' : '✓ Normal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
