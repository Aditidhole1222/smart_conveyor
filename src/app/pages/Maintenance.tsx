import { useState, useMemo } from 'react';
import { Wrench, Plus, Search, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSimulation, type MaintenanceLog } from '../context/SimulationContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const PG = 8;
const STAT_CLS: Record<MaintenanceLog['status'], string> = {
  Scheduled:   'bg-blue-500/10 text-blue-400 border-blue-500/25',
  'In Progress':'bg-yellow-500/10 text-yellow-400 border-yellow-500/25',
  Completed:   'bg-green-500/10 text-green-400 border-green-500/25',
};
const TYPE_CLS: Record<MaintenanceLog['type'], string> = {
  Preventive: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25',
  Corrective: 'bg-orange-500/10 text-orange-400 border-orange-500/25',
  Emergency:  'bg-red-500/10 text-red-400 border-red-500/25',
};
const TECHS = ['Robert Kim','Lisa Torres','Mike Johnson','Emma Davis','Alex Patel','James Wilson'];

interface MaintForm { conveyorId: string; technicianName: string; date: string; type: MaintenanceLog['type']; status: MaintenanceLog['status']; remarks: string; }
const BLANK: MaintForm = { conveyorId: '', technicianName: '', date: new Date().toISOString().split('T')[0], type: 'Preventive', status: 'Scheduled', remarks: '' };

export function Maintenance() {
  const { maintenanceLogs, conveyors, addMaintenanceLog, updateMaintenanceStatus } = useSimulation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [search, setSearch] = useState('');
  const [fStat, setFStat]   = useState<'ALL' | MaintenanceLog['status']>('ALL');
  const [fType, setFType]   = useState<'ALL' | MaintenanceLog['type']>('ALL');
  const [page, setPage]     = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm]     = useState<MaintForm>(BLANK);
  const [saving, setSaving] = useState(false);
  const [viewLog, setViewLog] = useState<MaintenanceLog | null>(null);

  const stats = useMemo(() => ({
    scheduled:  maintenanceLogs.filter(m => m.status === 'Scheduled').length,
    inProgress: maintenanceLogs.filter(m => m.status === 'In Progress').length,
    completed:  maintenanceLogs.filter(m => m.status === 'Completed').length,
    preventive: maintenanceLogs.filter(m => m.type === 'Preventive').length,
  }), [maintenanceLogs]);

  const filtered = useMemo(() => maintenanceLogs.filter(m => {
    const q = search.toLowerCase();
    return [m.id, m.technicianName, m.conveyorId, m.remarks].some(s => s.toLowerCase().includes(q)) && (fStat === 'ALL' || m.status === fStat) && (fType === 'ALL' || m.type === fType);
  }), [maintenanceLogs, search, fStat, fType]);

  const pages = Math.ceil(filtered.length / PG);
  const rows  = filtered.slice((page - 1) * PG, page * PG);

  const convName = (id: string) => conveyors.find(c => c.id === id)?.name ?? id;
  const nextStatus = (s: MaintenanceLog['status']): MaintenanceLog['status'] | null =>
    s === 'Scheduled' ? 'In Progress' : s === 'In Progress' ? 'Completed' : null;

  const handleAdd = async () => {
    if (!form.conveyorId || !form.technicianName || !form.date || !form.remarks.trim()) { toast.error('Please fill in all required fields.'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    addMaintenanceLog(form);
    toast.success('Maintenance log added.');
    setSaving(false); setShowAdd(false); setForm(BLANK);
  };

  const inputSty = { background: '#0a0f1e', border: '1px solid #1a2540' };
  const inputCls = "w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none";

  return (
    <div className="space-y-5">

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { l: 'Scheduled',  v: stats.scheduled,  c: '#60a5fa', bg: 'rgba(59,130,246,0.1)',  br: 'rgba(59,130,246,0.2)' },
          { l: 'In Progress',v: stats.inProgress,  c: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  br: 'rgba(251,191,36,0.2)' },
          { l: 'Completed',  v: stats.completed,   c: '#34d399', bg: 'rgba(52,211,153,0.1)',  br: 'rgba(52,211,153,0.2)' },
          { l: 'Preventive', v: stats.preventive,  c: '#22d3ee', bg: 'rgba(34,211,238,0.1)',  br: 'rgba(34,211,238,0.2)' },
        ].map(s => (
          <div key={s.l} className="flex items-center justify-between px-4 py-3 rounded-xl" style={{ background: s.bg, border: `1px solid ${s.br}` }}>
            <span className="text-slate-400 text-xs">{s.l}</span>
            <span style={{ color: s.c, fontWeight: 700, fontSize: '1.5rem' }}>{s.v}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by technician, conveyor, remarks…" className={inputCls + ' pl-10 pr-4'} style={inputSty} />
        </div>
        <select value={fStat} onChange={e => { setFStat(e.target.value as any); setPage(1); }} className="text-slate-300 rounded-lg px-3 py-2.5 text-sm" style={inputSty}>
          <option value="ALL">All Statuses</option>
          {(['Scheduled','In Progress','Completed'] as const).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={fType} onChange={e => { setFType(e.target.value as any); setPage(1); }} className="text-slate-300 rounded-lg px-3 py-2.5 text-sm" style={inputSty}>
          <option value="ALL">All Types</option>
          {(['Preventive','Corrective','Emergency'] as const).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 text-white px-4 py-2.5 rounded-lg text-sm transition-all" style={{ background: '#ca8a04' }}>
          <Plus size={16} /> Add Log
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #1a2540', background: 'rgba(10,15,30,0.5)' }}>
                {['Log ID','Conveyor','Technician','Date','Type','Status','Remarks','Actions'].map(h => (
                  <th key={h} className="text-left text-xs text-slate-500 px-4 py-3.5 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-slate-500 py-12">No maintenance logs found.</td></tr>
              ) : rows.map(m => {
                const ns = nextStatus(m.status);
                return (
                  <tr key={m.id} className="hover:bg-white/2 transition-colors" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                    <td className="px-4 py-3.5 text-blue-400 text-xs font-mono">{m.id}</td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-200 text-xs">{m.conveyorId}</div>
                      <div className="text-slate-500 text-xs truncate max-w-[100px]">{convName(m.conveyorId)}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 text-xs whitespace-nowrap">{m.technicianName}</td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs">{m.date}</td>
                    <td className="px-4 py-3.5"><span className={`text-xs px-2.5 py-1 rounded-full border ${TYPE_CLS[m.type]}`}>{m.type}</span></td>
                    <td className="px-4 py-3.5"><span className={`text-xs px-2.5 py-1 rounded-full border ${STAT_CLS[m.status]}`}>{m.status}</span></td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs max-w-[150px] truncate" title={m.remarks}>{m.remarks}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setViewLog(m)} className="px-2.5 py-1 rounded text-xs transition-colors" style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}>View</button>
                        {isAdmin && ns && (
                          <button onClick={() => { updateMaintenanceStatus(m.id, ns); toast.success(`Status updated to "${ns}".`); }} className="px-2.5 py-1 rounded text-xs transition-colors" style={{ background: ns === 'In Progress' ? 'rgba(245,158,11,0.1)' : 'rgba(34,197,94,0.1)', color: ns === 'In Progress' ? '#fbbf24' : '#4ade80' }}>
                            {ns === 'In Progress' ? 'Start' : 'Complete'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid #1a2540' }}>
            <span className="text-slate-500 text-xs">Showing {(page-1)*PG+1}–{Math.min(page*PG, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 disabled:opacity-40" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}><ChevronLeft size={13} /></button>
              {Array.from({ length: Math.min(5, pages) }, (_, i) => i+1).map(p => (
                <button key={p} onClick={() => setPage(p)} className="w-7 h-7 flex items-center justify-center rounded text-xs" style={{ background: p===page ? '#2563eb' : '#0a0f1e', color: p===page ? '#fff' : '#94a3b8', border: '1px solid #1a2540' }}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page===pages} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 disabled:opacity-40" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}><ChevronRight size={13} /></button>
            </div>
          </div>
        )}
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-lg rounded-2xl shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #1a2540' }}>
              <div className="flex items-center gap-2.5"><Wrench size={16} className="text-yellow-400" /><h3 className="text-slate-200">Add Maintenance Log</h3></div>
              <button onClick={() => { setShowAdd(false); setForm(BLANK); }} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Conveyor *</label>
                <select value={form.conveyorId} onChange={e => setForm(p => ({ ...p, conveyorId: e.target.value }))} className={inputCls} style={inputSty}>
                  <option value="">Select…</option>
                  {conveyors.map(c => <option key={c.id} value={c.id}>{c.id} — {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Technician *</label>
                <select value={form.technicianName} onChange={e => setForm(p => ({ ...p, technicianName: e.target.value }))} className={inputCls} style={inputSty}>
                  <option value="">Select…</option>
                  {TECHS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Date *</label>
                <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className={inputCls} style={inputSty} />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Initial Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} className={inputCls} style={inputSty}>
                  {(['Scheduled','In Progress','Completed'] as const).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-slate-400 text-xs mb-1.5">Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Preventive','Corrective','Emergency'] as const).map(t => (
                    <button key={t} onClick={() => setForm(p => ({ ...p, type: t }))} className={`py-2 rounded-lg text-xs border transition-all ${form.type === t ? TYPE_CLS[t] : 'text-slate-500 border-[#1a2540]'}`} style={form.type !== t ? { background: '#0a0f1e' } : {}}>{t}</button>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-slate-400 text-xs mb-1.5">Remarks / Notes *</label>
                <textarea value={form.remarks} onChange={e => setForm(p => ({ ...p, remarks: e.target.value }))} rows={3} placeholder="Describe the maintenance task, parts used, observations…" className={inputCls + ' resize-none'} style={inputSty} />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid #1a2540' }}>
              <button onClick={() => { setShowAdd(false); setForm(BLANK); }} className="flex-1 py-2.5 rounded-lg text-slate-400 border border-[#1a2540] text-sm">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 flex items-center justify-center gap-2 text-white py-2.5 rounded-lg text-sm transition-all disabled:opacity-60" style={{ background: '#ca8a04' }}>
                {saving ? <><Loader2 size={14} className="animate-spin" />Saving…</> : 'Add Maintenance Log'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View modal */}
      {viewLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #1a2540' }}>
              <h3 className="text-slate-200">Maintenance Details — {viewLog.id}</h3>
              <button onClick={() => setViewLog(null)} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-2">
              {[['Log ID', viewLog.id], ['Conveyor', `${viewLog.conveyorId} — ${convName(viewLog.conveyorId)}`], ['Technician', viewLog.technicianName], ['Date', viewLog.date]].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                  <span className="text-slate-500 text-xs">{k}</span><span className="text-slate-200 text-xs">{v}</span>
                </div>
              ))}
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Type</span><span className={`text-xs px-2.5 py-1 rounded-full border ${TYPE_CLS[viewLog.type]}`}>{viewLog.type}</span>
              </div>
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Status</span><span className={`text-xs px-2.5 py-1 rounded-full border ${STAT_CLS[viewLog.status]}`}>{viewLog.status}</span>
              </div>
              <div className="py-2">
                <div className="text-slate-500 text-xs mb-2">Remarks</div>
                <div className="text-slate-300 text-xs leading-relaxed rounded-lg p-3" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}>{viewLog.remarks}</div>
              </div>
            </div>
            <div className="px-6 py-4" style={{ borderTop: '1px solid #1a2540' }}>
              <button onClick={() => setViewLog(null)} className="w-full py-2.5 rounded-lg text-slate-400 border border-[#1a2540] text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
