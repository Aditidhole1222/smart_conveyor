import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, Power, Eye, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSimulation, type Conveyor } from '../context/SimulationContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const PG = 6;

interface FormState { name: string; location: string; status: 'ON' | 'OFF'; lastMaintenance: string; }
const BLANK: FormState = { name: '', location: '', status: 'ON', lastMaintenance: '' };

function OnBadge({ status }: { status: 'ON' | 'OFF' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${status === 'ON' ? 'bg-green-500/10 text-green-400 border-green-500/25' : 'bg-slate-500/10 text-slate-400 border-slate-500/25'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'ON' ? 'bg-green-400 animate-pulse' : 'bg-slate-500'}`} /> {status}
    </span>
  );
}

function FaultBadge({ fault }: { fault: boolean }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${fault ? 'bg-red-500/15 text-red-400 border-red-500/25' : 'bg-green-500/10 text-green-400 border-green-500/20'}`}>
      {fault ? '⚠ Fault' : '✓ Normal'}
    </span>
  );
}

export function Conveyors() {
  const { conveyors, addConveyor, updateConveyor, deleteConveyor, toggleConveyorStatus } = useSimulation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [search, setSearch]             = useState('');
  const [fStat, setFStat]               = useState<'ALL' | 'ON' | 'OFF'>('ALL');
  const [fFault, setFFault]             = useState<'ALL' | 'FAULT' | 'NORMAL'>('ALL');
  const [page, setPage]                 = useState(1);
  const [modal, setModal]               = useState<'add' | 'edit' | 'view' | null>(null);
  const [selected, setSelected]         = useState<Conveyor | null>(null);
  const [form, setForm]                 = useState<FormState>(BLANK);
  const [saving, setSaving]             = useState(false);
  const [delId, setDelId]               = useState<string | null>(null);

  const filtered = useMemo(() => conveyors.filter(c => {
    const q = search.toLowerCase();
    const ms = [c.name, c.id, c.location].some(s => s.toLowerCase().includes(q));
    return ms && (fStat === 'ALL' || c.status === fStat) && (fFault === 'ALL' || (fFault === 'FAULT' ? c.faultStatus : !c.faultStatus));
  }), [conveyors, search, fStat, fFault]);

  const pages = Math.ceil(filtered.length / PG);
  const rows  = filtered.slice((page - 1) * PG, page * PG);

  const closeModal = () => { setModal(null); setSelected(null); setForm(BLANK); };
  const openAdd    = () => { setForm(BLANK); setModal('add'); };
  const openEdit   = (c: Conveyor) => { setSelected(c); setForm({ name: c.name, location: c.location, status: c.status, lastMaintenance: c.lastMaintenance }); setModal('edit'); };
  const openView   = (c: Conveyor) => { setSelected(c); setModal('view'); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.location.trim()) { toast.error('Name and location are required.'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    if (modal === 'add')        { addConveyor(form);                              toast.success(`Conveyor "${form.name}" added.`); }
    else if (selected)          { updateConveyor(selected.id, form);              toast.success(`Conveyor updated.`); }
    setSaving(false); closeModal();
  };

  const handleDel = (id: string) => {
    deleteConveyor(id); setDelId(null);
    toast.success(`Conveyor ${id} deleted.`);
  };

  const handleToggle = (c: Conveyor) => {
    toggleConveyorStatus(c.id);
    toast.info(`${c.name} turned ${c.status === 'ON' ? 'OFF' : 'ON'}.`);
  };

  const inputCls = "w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-all";
  const inputSty = { background: '#0a0f1e', border: '1px solid #1a2540' };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-slate-400 text-xs">Total: <span className="text-blue-400">{conveyors.length}</span> &nbsp;|&nbsp; Filtered: <span className="text-slate-300">{filtered.length}</span></p>
        {isAdmin && (
          <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg text-sm transition-all shadow-lg shadow-blue-600/20">
            <Plus size={16} /> Add Conveyor
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, ID, or location…" className={inputCls + ' pl-10 pr-4'} style={inputSty} />
        </div>
        {[
          { val: fStat,  set: (v: string) => { setFStat(v as any); setPage(1); }, opts: [['ALL','All Status'],['ON','Active (ON)'],['OFF','Offline (OFF)']] },
          { val: fFault, set: (v: string) => { setFFault(v as any); setPage(1); }, opts: [['ALL','All Faults'],['FAULT','Faulty'],['NORMAL','Normal']] },
        ].map((s, i) => (
          <select key={i} value={s.val} onChange={e => s.set(e.target.value)} className="text-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none" style={inputSty}>
            {s.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #1a2540', background: 'rgba(10,15,30,0.5)' }}>
                {['ID', 'Name', 'Location', 'Status', 'Speed', 'Temp (°C)', 'Fault', 'Last Maint.', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs text-slate-500 px-4 py-3.5 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-slate-500 py-12">No conveyors match the current filters.</td></tr>
              ) : rows.map(c => (
                <tr key={c.id} className="hover:bg-white/2 transition-colors" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                  <td className="px-4 py-3.5 text-blue-400 text-xs font-mono">{c.id}</td>
                  <td className="px-4 py-3.5 text-slate-200 text-xs whitespace-nowrap">{c.name}</td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">{c.location}</td>
                  <td className="px-4 py-3.5"><OnBadge status={c.status} /></td>
                  <td className="px-4 py-3.5 font-mono text-slate-200 text-xs">{c.status === 'ON' ? `${c.speed.toFixed(1)} RPM` : '—'}</td>
                  <td className="px-4 py-3.5">
                    <span className={`font-mono text-xs ${c.temperature > 80 ? 'text-red-400' : c.temperature > 70 ? 'text-yellow-400' : 'text-slate-200'}`}>{c.temperature.toFixed(1)}°C</span>
                  </td>
                  <td className="px-4 py-3.5"><FaultBadge fault={c.faultStatus} /></td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">{c.lastMaintenance}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openView(c)} className="w-7 h-7 flex items-center justify-center rounded transition-colors" style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }} title="View"><Eye size={13} /></button>
                      {isAdmin && <>
                        <button onClick={() => openEdit(c)} className="w-7 h-7 flex items-center justify-center rounded transition-colors" style={{ background: 'rgba(234,179,8,0.1)', color: '#fbbf24' }} title="Edit"><Edit2 size={13} /></button>
                        <button onClick={() => handleToggle(c)} className={`w-7 h-7 flex items-center justify-center rounded transition-colors`} style={{ background: c.status === 'ON' ? 'rgba(249,115,22,0.1)' : 'rgba(34,197,94,0.1)', color: c.status === 'ON' ? '#fb923c' : '#4ade80' }} title="Toggle"><Power size={13} /></button>
                        <button onClick={() => setDelId(c.id)} className="w-7 h-7 flex items-center justify-center rounded transition-colors" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }} title="Delete"><Trash2 size={13} /></button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid #1a2540' }}>
            <span className="text-slate-500 text-xs">Showing {(page - 1) * PG + 1}–{Math.min(page * PG, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 disabled:opacity-40" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}><ChevronLeft size={13} /></button>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className="w-7 h-7 flex items-center justify-center rounded text-xs" style={{ background: p === page ? '#2563eb' : '#0a0f1e', color: p === page ? '#fff' : '#94a3b8', border: '1px solid #1a2540' }}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 disabled:opacity-40" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}><ChevronRight size={13} /></button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #1a2540' }}>
              <h3 className="text-slate-200">{modal === 'add' ? 'Add New Conveyor' : 'Edit Conveyor'}</h3>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              {[
                { label: 'Conveyor Name *', key: 'name',            ph: 'e.g. Assembly Line Alpha', type: 'text' },
                { label: 'Location *',      key: 'location',        ph: 'e.g. Zone A – Floor 1',   type: 'text' },
                { label: 'Last Maintenance',key: 'lastMaintenance', ph: '',                          type: 'date' },
              ].map(({ label, key, ph, type }) => (
                <div key={key}>
                  <label className="block text-slate-400 text-xs mb-1.5">{label}</label>
                  <input type={type} value={(form as any)[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={ph} className={inputCls} style={inputSty} />
                </div>
              ))}
              <div>
                <label className="block text-slate-400 text-xs mb-1.5">Initial Status</label>
                <div className="flex gap-3">
                  {(['ON', 'OFF'] as const).map(s => (
                    <button key={s} onClick={() => setForm(p => ({ ...p, status: s }))} className="flex-1 py-2.5 rounded-lg text-sm border transition-all" style={form.status === s ? s === 'ON' ? { background: 'rgba(34,197,94,0.2)', color: '#4ade80', borderColor: 'rgba(34,197,94,0.4)' } : { background: 'rgba(100,116,139,0.2)', color: '#94a3b8', borderColor: 'rgba(100,116,139,0.4)' } : { background: '#0a0f1e', color: '#475569', borderColor: '#1a2540' }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid #1a2540' }}>
              <button onClick={closeModal} className="flex-1 py-2.5 rounded-lg text-slate-400 text-sm border border-[#1a2540] hover:text-slate-200">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm transition-all disabled:opacity-60">
                {saving ? <><Loader2 size={14} className="animate-spin" />Saving…</> : modal === 'add' ? 'Add Conveyor' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View modal */}
      {modal === 'view' && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #1a2540' }}>
              <h3 className="text-slate-200">Conveyor Details</h3>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-2">
              {[['ID', selected.id], ['Name', selected.name], ['Location', selected.location], ['Created', selected.createdAt], ['Last Maintenance', selected.lastMaintenance]].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                  <span className="text-slate-500 text-xs">{k}</span><span className="text-slate-200 text-xs">{v}</span>
                </div>
              ))}
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Status</span><OnBadge status={selected.status} />
              </div>
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Speed</span>
                <span className="text-slate-200 text-xs font-mono">{selected.speed.toFixed(1)} RPM</span>
              </div>
              <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="text-slate-500 text-xs">Temperature</span>
                <span className={`text-xs font-mono ${selected.temperature > 80 ? 'text-red-400' : selected.temperature > 70 ? 'text-yellow-400' : 'text-slate-200'}`}>{selected.temperature.toFixed(1)}°C</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500 text-xs">Fault Status</span><FaultBadge fault={selected.faultStatus} />
              </div>
            </div>
            <div className="px-6 py-4" style={{ borderTop: '1px solid #1a2540' }}>
              <button onClick={closeModal} className="w-full py-2.5 rounded-lg text-slate-400 border border-[#1a2540] hover:text-slate-200 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {delId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-sm rounded-2xl shadow-2xl p-6" style={{ background: '#0f1629', border: '1px solid rgba(239,68,68,0.3)' }}>
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(239,68,68,0.15)' }}>
                <Trash2 size={20} className="text-red-400" />
              </div>
              <h3 className="text-slate-200 mb-2">Delete Conveyor?</h3>
              <p className="text-slate-400 text-sm">This cannot be undone. All associated data will be removed.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDelId(null)} className="flex-1 py-2.5 rounded-lg text-slate-400 border border-[#1a2540] text-sm">Cancel</button>
              <button onClick={() => handleDel(delId)} className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
