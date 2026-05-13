import { useState, useMemo } from 'react';
import { AlertTriangle, Plus, CheckCircle, Search, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSimulation, type Fault } from '../context/SimulationContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const PG = 8;
const SEV_CLS: Record<Fault['severity'], string> = {
  Critical: 'bg-red-500/15 text-red-400 border-red-500/30',
  High:     'bg-orange-500/15 text-orange-400 border-orange-500/30',
  Medium:   'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  Low:      'bg-blue-500/15 text-blue-400 border-blue-500/30',
};
const STAT_CLS: Record<Fault['status'], string> = {
  Open:        'bg-red-500/10 text-red-400 border-red-500/25',
  'In Progress':'bg-yellow-500/10 text-yellow-400 border-yellow-500/25',
  Resolved:    'bg-green-500/10 text-green-400 border-green-500/25',
};
const FAULT_TYPES = ['Overheating','Belt Slippage','Speed Deviation','Vibration Anomaly','Sensor Error','Motor Surge','Belt Tear','Lubrication Failure','Electrical Fault','Other'];

interface FaultForm { conveyorId: string; faultType: string; severity: Fault['severity']; description: string; }
const BLANK: FaultForm = { conveyorId: '', faultType: '', severity: 'Low', description: '' };

export function Faults() {
  const { faults, conveyors, addFault, resolveFault, updateFaultStatus } = useSimulation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [search, setSearch] = useState('');
  const [fSev, setFSev]     = useState<'ALL' | Fault['severity']>('ALL');
  const [fStat, setFStat]   = useState<'ALL' | Fault['status']>('ALL');
  const [page, setPage]     = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm]     = useState<FaultForm>(BLANK);
  const [saving, setSaving] = useState(false);
  const [viewFault, setViewFault] = useState<Fault | null>(null);

  const stats = useMemo(() => ({
    open:       faults.filter(f => f.status === 'Open').length,
    inProgress: faults.filter(f => f.status === 'In Progress').length,
    resolved:   faults.filter(f => f.status === 'Resolved').length,
    critical:   faults.filter(f => f.severity === 'Critical' && f.status !== 'Resolved').length,
  }), [faults]);

  const filtered = useMemo(() => faults.filter(f => {
    const q = search.toLowerCase();
    return [f.id, f.faultType, f.conveyorId].some(s => s.toLowerCase().includes(q)) && (fSev === 'ALL' || f.severity === fSev) && (fStat === 'ALL' || f.status === fStat);
  }), [faults, search, fSev, fStat]);

  const pages = Math.ceil(filtered.length / PG);
  const rows  = filtered.slice((page - 1) * PG, page * PG);

  const convName = (id: string) => conveyors.find(c => c.id === id)?.name ?? id;

  const handleAdd = async () => {
    if (!form.conveyorId || !form.faultType || !form.description.trim()) { toast.error('Please fill in all required fields.'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    addFault({ ...form, status: 'Open', reportedDate: new Date().toISOString().split('T')[0] });
    toast.success('Fault report submitted.');
    setSaving(false); setShowAdd(false); setForm(BLANK);
  };

  const inputSty = { background: '#0a0f1e', border: '1px solid #1a2540' };
  const inputCls = "w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-all";

  return (
    <div className="space-y-5">

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { l: 'Open Faults',   v: stats.open,       c: '#ef4444', bg: 'rgba(239,68,68,0.1)',    br: 'rgba(239,68,68,0.2)' },
          { l: 'In Progress',   v: stats.inProgress,  c: '#f59e0b', bg: 'rgba(245,158,11,0.1)',   br: 'rgba(245,158,11,0.2)' },
          { l: 'Resolved',      v: stats.resolved,    c: '#22c55e', bg: 'rgba(34,197,94,0.1)',    br: 'rgba(34,197,94,0.2)' },
          { l: 'Critical Active',v: stats.critical,   c: '#ef4444', bg: 'rgba(239,68,68,0.15)',   br: 'rgba(239,68,68,0.3)' },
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
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search fault ID, type, conveyor…" className={inputCls + ' pl-10 pr-4'} style={inputSty} />
        </div>
        <select value={fSev} onChange={e => { setFSev(e.target.value as any); setPage(1); }} className="text-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none" style={inputSty}>
          <option value="ALL">All Severities</option>
          {(['Critical','High','Medium','Low'] as const).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={fStat} onChange={e => { setFStat(e.target.value as any); setPage(1); }} className="text-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none" style={inputSty}>
          <option value="ALL">All Statuses</option>
          {(['Open','In Progress','Resolved'] as const).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2.5 rounded-lg text-sm transition-all">
          <Plus size={16} /> Report Fault
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #1a2540', background: 'rgba(10,15,30,0.5)' }}>
                {['Fault ID','Conveyor','Fault Type','Severity','Status','Reported','Resolved','Actions'].map(h => (
                  <th key={h} className="text-left text-xs text-slate-500 px-4 py-3.5 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-slate-500 py-12">No faults match the current filters.</td></tr>
              ) : rows.map(f => (
                <tr key={f.id} className="hover:bg-white/2 transition-colors" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                  <td className="px-4 py-3.5 text-blue-400 text-xs font-mono">{f.id}</td>
                  <td className="px-4 py-3.5">
                    <div className="text-slate-200 text-xs">{f.conveyorId}</div>
                    <div className="text-slate-500 text-xs">{convName(f.conveyorId)}</div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-300 text-xs">{f.faultType}</td>
                  <td className="px-4 py-3.5"><span className={`text-xs px-2.5 py-1 rounded-full border ${SEV_CLS[f.severity]}`}>{f.severity}</span></td>
                  <td className="px-4 py-3.5"><span className={`text-xs px-2.5 py-1 rounded-full border ${STAT_CLS[f.status]}`}>{f.status}</span></td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">{f.reportedDate}</td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">{f.resolvedDate ?? '—'}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button onClick={() => setViewFault(f)} className="px-2.5 py-1 rounded text-xs transition-colors" style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}>View</button>
                      {f.status === 'Open' && (
                        <button onClick={() => { updateFaultStatus(f.id, 'In Progress'); toast.info('Status updated to In Progress.'); }} className="px-2.5 py-1 rounded text-xs transition-colors" style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>Progress</button>
                      )}
                      {f.status !== 'Resolved' && isAdmin && (
                        <button onClick={() => { resolveFault(f.id); toast.success(`Fault ${f.id} resolved.`); }} className="px-2.5 py-1 rounded text-xs flex items-center gap-1 transition-colors" style={{ background: 'rgba(34,197,94,0.1)', color: '#4ade80' }}>
                          <CheckCircle size={11} /> Resolve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid #1a2540' }}>
            <span className="text-slate-500 text-xs">Showing {(page-1)*PG+1}–{Math.min(page*PG, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 disabled:opacity-40" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}><ChevronLeft size={13} /></button>
              {Array.from({ length: Math.min(5, pages) }, (_, i) => i + 1).map(p => (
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
          <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #1a2540' }}>
              <div className="flex items-center gap-2.5"><AlertTriangle size={16} className="text-red-400" /><h3 className="text-slate-200">Report New Fault</h3></div>
              <button onClick={() => { setShowAdd(false); setForm(BLANK); }} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Conveyor *</label>
                <select value={form.conveyorId} onChange={e => setForm(p => ({ ...p, conveyorId: e.target.value }))} className={inputCls} style={inputSty}>
                  <option value="">Select conveyor…</option>
                  {conveyors.map(c => <option key={c.id} value={c.id}>{c.id} — {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Fault Type *</label>
                <select value={form.faultType} onChange={e => setForm(p => ({ ...p, faultType: e.target.value }))} className={inputCls} style={inputSty}>
                  <option value="">Select fault type…</option>
                  {FAULT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Severity *</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Low','Medium','High','Critical'] as const).map(s => (
                    <button key={s} onClick={() => setForm(p => ({ ...p, severity: s }))} className={`py-2 rounded-lg text-xs border transition-all ${form.severity === s ? SEV_CLS[s] : 'text-slate-500 border-[#1a2540] hover:border-slate-500/30'}`} style={form.severity !== s ? { background: '#0a0f1e' } : {}}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Description *</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} placeholder="Describe the fault in detail…" className={inputCls + ' resize-none'} style={inputSty} />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid #1a2540' }}>
              <button onClick={() => { setShowAdd(false); setForm(BLANK); }} className="flex-1 py-2.5 rounded-lg text-slate-400 border border-[#1a2540] text-sm">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-lg text-sm transition-all disabled:opacity-60">
                {saving ? <><Loader2 size={14} className="animate-spin" />Submitting…</> : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View modal */}
      {viewFault && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #1a2540' }}>
              <h3 className="text-slate-200">Fault Details — {viewFault.id}</h3>
              <button onClick={() => setViewFault(null)} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-2">
              {[['Fault ID', viewFault.id], ['Conveyor', `${viewFault.conveyorId} — ${convName(viewFault.conveyorId)}`], ['Fault Type', viewFault.faultType], ['Reported', viewFault.reportedDate], ['Resolved', viewFault.resolvedDate ?? '—']].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                  <span className="text-slate-500 text-xs">{k}</span>
                  <span className="text-slate-200 text-xs text-right max-w-xs">{v}</span>
                </div>
              ))}
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Severity</span>
                <span className={`text-xs px-2.5 py-1 rounded-full border ${SEV_CLS[viewFault.severity]}`}>{viewFault.severity}</span>
              </div>
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Status</span>
                <span className={`text-xs px-2.5 py-1 rounded-full border ${STAT_CLS[viewFault.status]}`}>{viewFault.status}</span>
              </div>
              <div className="py-2">
                <div className="text-slate-500 text-xs mb-2">Description</div>
                <div className="text-slate-300 text-xs leading-relaxed rounded-lg p-3" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}>{viewFault.description}</div>
              </div>
            </div>
            <div className="px-6 py-4" style={{ borderTop: '1px solid #1a2540' }}>
              <button onClick={() => setViewFault(null)} className="w-full py-2.5 rounded-lg text-slate-400 border border-[#1a2540] text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
