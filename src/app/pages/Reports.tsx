import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Printer, Activity, AlertTriangle, Wrench } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { toast } from 'sonner';

type Tab = 'activity' | 'fault' | 'maintenance';

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#0d1424', border: '1px solid #1a2540' }}>
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p: any) => <p key={p.name} style={{ color: p.color || p.fill }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export function Reports() {
  const { conveyors, faults, maintenanceLogs } = useSimulation();
  const [tab, setTab] = useState<Tab>('activity');

  const summary = useMemo(() => ({
    activeConveyors: conveyors.filter(c => c.status === 'ON').length,
    totalFaults: faults.length,
    openFaults:  faults.filter(f => f.status !== 'Resolved').length,
    resolvedFaults: faults.filter(f => f.status === 'Resolved').length,
    totalMaint: maintenanceLogs.length,
    doneMaint:  maintenanceLogs.filter(m => m.status === 'Completed').length,
    faultRes: faults.length ? Math.round(faults.filter(f => f.status === 'Resolved').length / faults.length * 100) : 0,
    maintDone: maintenanceLogs.length ? Math.round(maintenanceLogs.filter(m => m.status === 'Completed').length / maintenanceLogs.length * 100) : 0,
  }), [conveyors, faults, maintenanceLogs]);

  /* Chart datasets */
  const speedData  = useMemo(() => conveyors.map(c => ({ name: c.id, speed: c.status === 'ON' ? c.speed : 0 })), [conveyors]);
  const tempData   = useMemo(() => conveyors.map(c => ({ name: c.id, temperature: c.temperature })), [conveyors]);

  const sevPie = useMemo(() => {
    const m: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    faults.forEach(f => m[f.severity] = (m[f.severity] || 0) + 1);
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [faults]);

  const statPie = useMemo(() => {
    const m: Record<string, number> = { Open: 0, 'In Progress': 0, Resolved: 0 };
    faults.forEach(f => m[f.status] = (m[f.status] || 0) + 1);
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [faults]);

  const faultConvBar = useMemo(() => {
    const m: Record<string, number> = {};
    faults.forEach(f => m[f.conveyorId] = (m[f.conveyorId] || 0) + 1);
    return Object.entries(m).map(([id, count]) => ({ id, count }));
  }, [faults]);

  const techBar = useMemo(() => {
    const m: Record<string, number> = {};
    maintenanceLogs.forEach(l => m[l.technicianName.split(' ')[0]] = (m[l.technicianName.split(' ')[0]] || 0) + 1);
    return Object.entries(m).map(([name, count]) => ({ name, count }));
  }, [maintenanceLogs]);

  const typePie = useMemo(() => {
    const m: Record<string, number> = { Preventive: 0, Corrective: 0, Emergency: 0 };
    maintenanceLogs.forEach(l => m[l.type] = (m[l.type] || 0) + 1);
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [maintenanceLogs]);

  const SEV_C  = ['#ef4444', '#f97316', '#eab308', '#3b82f6'];
  const STAT_C = ['#ef4444', '#f59e0b', '#22c55e'];
  const TYPE_C = ['#22d3ee', '#fb923c', '#f43f5e'];

  const downloadCSV = (t: Tab) => {
    let csv = '';
    if (t === 'activity') {
      csv = 'ID,Name,Location,Status,Speed,Temperature,Fault,Last Maintenance\n' + conveyors.map(c => `${c.id},${c.name},${c.location},${c.status},${c.speed.toFixed(1)},${c.temperature.toFixed(1)},${c.faultStatus ? 'Fault' : 'Normal'},${c.lastMaintenance}`).join('\n');
    } else if (t === 'fault') {
      csv = 'ID,Conveyor,Type,Severity,Status,Reported,Resolved,Description\n' + faults.map(f => `${f.id},${f.conveyorId},${f.faultType},${f.severity},${f.status},${f.reportedDate},${f.resolvedDate ?? ''},"${f.description}"`).join('\n');
    } else {
      csv = 'ID,Conveyor,Technician,Date,Type,Status,Remarks\n' + maintenanceLogs.map(m => `${m.id},${m.conveyorId},${m.technicianName},${m.date},${m.type},${m.status},"${m.remarks}"`).join('\n');
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `scm_${t}_${new Date().toISOString().split('T')[0]}.csv` });
    a.click(); URL.revokeObjectURL(a.href);
    toast.success('CSV downloaded successfully.');
  };

  const card = (bg: string, label: string, value: string, sub: string) => (
    <div key={label} className="rounded-xl px-4 py-4" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
      <div className="text-slate-400 text-xs mb-1">{label}</div>
      <div className="mb-0.5" style={{ color: bg, fontWeight: 700, fontSize: '1.5rem' }}>{value}</div>
      <div className="text-slate-600 text-xs">{sub}</div>
    </div>
  );

  const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'activity',     label: 'Conveyor Activity', icon: Activity },
    { id: 'fault',        label: 'Fault Report',       icon: AlertTriangle },
    { id: 'maintenance',  label: 'Maintenance Report',  icon: Wrench },
  ];

  const inSty = { background: '#0a0f1e', border: '1px solid #1a2540' };

  return (
    <div className="space-y-5">

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {card('#22c55e', 'Active Conveyors', `${summary.activeConveyors}/${conveyors.length}`, `${Math.round(summary.activeConveyors/conveyors.length*100)}% uptime`)}
        {card('#ef4444', 'Total Faults',     `${summary.totalFaults}`,  `${summary.openFaults} open, ${summary.resolvedFaults} resolved`)}
        {card('#3b82f6', 'Fault Resolution',  `${summary.faultRes}%`,   `${summary.resolvedFaults} of ${summary.totalFaults} resolved`)}
        {card('#f59e0b', 'Maintenance Done',  `${summary.maintDone}%`,  `${summary.doneMaint} of ${summary.totalMaint} completed`)}
      </div>

      {/* Tabs + actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1 p-1 rounded-lg" style={inSty}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)} className="flex items-center gap-1.5 px-3 py-2 rounded text-xs transition-all" style={{ background: tab === id ? '#2563eb' : 'transparent', color: tab === id ? '#fff' : '#94a3b8' }}>
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadCSV(tab)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs transition-all" style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.25)' }}>
            <Download size={13} /> Export CSV
          </button>
          <button onClick={() => { window.print(); toast.info('Opening print dialog…'); }} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs transition-all" style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)' }}>
            <Printer size={13} /> Print PDF
          </button>
        </div>
      </div>

      {/* ── Activity tab ── */}
      {tab === 'activity' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[{ title: 'Speed by Conveyor (RPM)', data: speedData, key: 'speed', color: '#3b82f6' }, { title: 'Temperature by Conveyor (°C)', data: tempData, key: 'temperature', color: '#fb923c' }].map(c => (
              <div key={c.title} className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
                <h3 className="text-slate-200 mb-4">{c.title}</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={c.data} barSize={24}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                    <Tooltip content={<ChartTip />} />
                    <Bar dataKey={c.key} name={c.key} fill={c.color} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
          <div className="rounded-xl overflow-hidden" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid #1a2540' }}><h3 className="text-slate-200">Conveyor Activity Summary</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr style={{ borderBottom: '1px solid #1a2540', background: 'rgba(10,15,30,0.5)' }}>{['ID','Name','Location','Status','Speed','Temperature','Fault','Last Maint.'].map(h => <th key={h} className="text-left text-xs text-slate-500 px-4 py-3">{h}</th>)}</tr></thead>
                <tbody>
                  {conveyors.map(c => (
                    <tr key={c.id} className="hover:bg-white/2" style={{ borderBottom: '1px solid rgba(26,37,64,0.4)' }}>
                      <td className="px-4 py-3 text-blue-400 text-xs font-mono">{c.id}</td>
                      <td className="px-4 py-3 text-slate-200 text-xs">{c.name}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{c.location}</td>
                      <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full border ${c.status === 'ON' ? 'bg-green-500/10 text-green-400 border-green-500/25' : 'bg-slate-500/10 text-slate-400 border-slate-500/25'}`}>{c.status}</span></td>
                      <td className="px-4 py-3 font-mono text-slate-200 text-xs">{c.status === 'ON' ? `${c.speed.toFixed(1)} RPM` : '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: c.temperature > 80 ? '#f87171' : c.temperature > 70 ? '#fbbf24' : '#e2e8f0' }}>{c.temperature.toFixed(1)}°C</td>
                      <td className="px-4 py-3 text-xs">{c.faultStatus ? <span className="text-red-400">⚠ Fault</span> : <span className="text-green-400">✓ Normal</span>}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{c.lastMaintenance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Fault tab ── */}
      {tab === 'fault' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { title: 'By Severity', data: sevPie, colors: SEV_C },
              { title: 'By Status',   data: statPie, colors: STAT_C },
            ].map(p => (
              <div key={p.title} className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
                <h3 className="text-slate-200 mb-4">{p.title}</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart><Pie data={p.data} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${value}`}>
                    {p.data.map((_, i) => <Cell key={i} fill={p.colors[i]} />)}
                  </Pie><Tooltip contentStyle={{ background: '#0d1424', border: '1px solid #1a2540', fontSize: 12 }} /></PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2 justify-center">
                  {p.data.map((d, i) => <span key={d.name} className="flex items-center gap-1 text-xs text-slate-400"><span className="w-2 h-2 rounded-full" style={{ background: p.colors[i] }} />{d.name}</span>)}
                </div>
              </div>
            ))}
            <div className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
              <h3 className="text-slate-200 mb-4">By Conveyor</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={faultConvBar} layout="vertical" barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#475569', fontSize: 10 }} />
                  <YAxis type="category" dataKey="id" width={40} tick={{ fill: '#475569', fontSize: 10 }} />
                  <Tooltip content={<ChartTip />} />
                  <Bar dataKey="count" name="Faults" fill="#ef4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid #1a2540' }}><h3 className="text-slate-200">Fault History ({faults.length} records)</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr style={{ borderBottom: '1px solid #1a2540', background: 'rgba(10,15,30,0.5)' }}>{['ID','Conveyor','Type','Severity','Status','Reported','Resolved'].map(h => <th key={h} className="text-left text-xs text-slate-500 px-4 py-3">{h}</th>)}</tr></thead>
                <tbody>
                  {faults.map(f => (
                    <tr key={f.id} className="hover:bg-white/2" style={{ borderBottom: '1px solid rgba(26,37,64,0.4)' }}>
                      <td className="px-4 py-3 text-blue-400 text-xs font-mono">{f.id}</td>
                      <td className="px-4 py-3 text-slate-300 text-xs">{f.conveyorId}</td>
                      <td className="px-4 py-3 text-slate-300 text-xs">{f.faultType}</td>
                      <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full border ${f.severity === 'Critical' ? 'bg-red-500/15 text-red-400 border-red-500/30' : f.severity === 'High' ? 'bg-orange-500/15 text-orange-400 border-orange-500/30' : f.severity === 'Medium' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' : 'bg-blue-500/15 text-blue-400 border-blue-500/30'}`}>{f.severity}</span></td>
                      <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full border ${f.status === 'Open' ? 'bg-red-500/10 text-red-400 border-red-500/25' : f.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/25' : 'bg-green-500/10 text-green-400 border-green-500/25'}`}>{f.status}</span></td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{f.reportedDate}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{f.resolvedDate ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Maintenance tab ── */}
      {tab === 'maintenance' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
              <h3 className="text-slate-200 mb-4">Tasks by Technician</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={techBar} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 10 }} />
                  <Tooltip content={<ChartTip />} />
                  <Bar dataKey="count" name="Tasks" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-xl p-5" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
              <h3 className="text-slate-200 mb-4">By Maintenance Type</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart><Pie data={typePie} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {typePie.map((_, i) => <Cell key={i} fill={TYPE_C[i]} />)}
                </Pie><Tooltip contentStyle={{ background: '#0d1424', border: '1px solid #1a2540', fontSize: 12 }} /></PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid #1a2540' }}><h3 className="text-slate-200">Maintenance History ({maintenanceLogs.length} records)</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr style={{ borderBottom: '1px solid #1a2540', background: 'rgba(10,15,30,0.5)' }}>{['ID','Conveyor','Technician','Date','Type','Status','Remarks'].map(h => <th key={h} className="text-left text-xs text-slate-500 px-4 py-3">{h}</th>)}</tr></thead>
                <tbody>
                  {maintenanceLogs.map(m => (
                    <tr key={m.id} className="hover:bg-white/2" style={{ borderBottom: '1px solid rgba(26,37,64,0.4)' }}>
                      <td className="px-4 py-3 text-blue-400 text-xs font-mono">{m.id}</td>
                      <td className="px-4 py-3 text-slate-300 text-xs">{m.conveyorId}</td>
                      <td className="px-4 py-3 text-slate-300 text-xs">{m.technicianName}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{m.date}</td>
                      <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full border ${m.type === 'Preventive' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25' : m.type === 'Corrective' ? 'bg-orange-500/10 text-orange-400 border-orange-500/25' : 'bg-red-500/10 text-red-400 border-red-500/25'}`}>{m.type}</span></td>
                      <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full border ${m.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/25' : m.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/25' : 'bg-blue-500/10 text-blue-400 border-blue-500/25'}`}>{m.status}</span></td>
                      <td className="px-4 py-3 text-slate-400 text-xs max-w-xs truncate">{m.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
