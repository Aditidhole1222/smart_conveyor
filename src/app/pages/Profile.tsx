import { useState } from 'react';
import { User, Mail, Building, Shield, Key, Save, Loader2, Eye, EyeOff, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSimulation } from '../context/SimulationContext';
import { toast } from 'sonner';

const ACT_C: Record<string, string> = { error: '#ef4444', warning: '#f59e0b', success: '#22c55e', info: '#3b82f6' };

export function Profile() {
  const { user } = useAuth();
  const { activityLogs, faults, maintenanceLogs } = useSimulation();

  const [displayName, setDisplayName] = useState(user?.name ?? '');
  const [email, setEmail]             = useState(user?.email ?? '');
  const [saving, setSaving]           = useState(false);
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [oldPwd, setOldPwd]           = useState('');
  const [newPwd, setNewPwd]           = useState('');
  const [showOld, setShowOld]         = useState(false);
  const [showNew, setShowNew]         = useState(false);

  const myActivity = activityLogs.filter(a => a.user === user?.name).slice(0, 8);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    toast.success('Profile updated successfully.');
  };

  const handlePwd = async () => {
    if (!oldPwd || !newPwd) { toast.error('Fill in both fields.'); return; }
    if (newPwd.length < 6)  { toast.error('New password must be at least 6 characters.'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setOldPwd(''); setNewPwd(''); setShowPwdForm(false);
    toast.success('Password updated. Changes take effect on next login.');
  };

  const inputSty = { background: '#0a0f1e', border: '1px solid #1a2540' };
  const inputCls = "w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none";

  const PERMISSIONS = [
    { label: 'View Dashboard',      ok: true },
    { label: 'View Conveyors',      ok: true },
    { label: 'Add / Edit Conveyors',ok: user?.role === 'Admin' },
    { label: 'Delete Conveyors',    ok: user?.role === 'Admin' },
    { label: 'Report Faults',       ok: true },
    { label: 'Resolve Faults',      ok: user?.role === 'Admin' },
    { label: 'Manage Maintenance',  ok: true },
    { label: 'Generate Reports',    ok: true },
    { label: 'Export Data',         ok: true },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* Profile header */}
      <div className="rounded-2xl p-6" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-600/25" style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
            <span className="text-white text-2xl" style={{ fontWeight: 700 }}>{user?.name.slice(0, 2).toUpperCase()}</span>
          </div>
          <div className="flex-1">
            <h2 className="text-slate-100 mb-0.5">{user?.name}</h2>
            <p className="text-slate-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border ${user?.role === 'Admin' ? 'bg-purple-500/15 text-purple-400 border-purple-500/30' : 'bg-green-500/15 text-green-400 border-green-500/30'}`}>
                <Shield size={11} /> {user?.role}
              </span>
              <span className="text-xs text-slate-500 px-3 py-1 rounded-full" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}>{user?.department}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6 text-center">
            {[['Activity', myActivity.length], ['Faults', faults.length], ['Maint.', maintenanceLogs.length]].map(([l, v]) => (
              <div key={l}><div className="text-blue-400 text-xl" style={{ fontWeight: 700 }}>{v}</div><div className="text-slate-500 text-xs">{l}</div></div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Edit profile */}
        <div className="rounded-2xl p-6" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <h3 className="text-slate-200 mb-1">Profile Information</h3>
          <p className="text-slate-500 text-xs mb-5">Update your display name and email</p>
          <div className="space-y-4">
            {[
              { label: 'Display Name', val: displayName, set: setDisplayName, icon: User, readOnly: false, ph: '' },
              { label: 'Email Address', val: email, set: setEmail, icon: Mail, readOnly: false, ph: '' },
            ].map(f => (
              <div key={f.label}>
                <label className="block text-slate-400 text-xs mb-1.5">{f.label}</label>
                <div className="relative">
                  <f.icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={f.val} onChange={e => f.set(e.target.value)} readOnly={f.readOnly} className={inputCls + ' pl-10 pr-4'} style={f.readOnly ? { ...inputSty, opacity: 0.6 } : inputSty} />
                </div>
              </div>
            ))}
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Department</label>
              <div className="relative"><Building size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" /><input value={user?.department ?? ''} readOnly className={inputCls + ' pl-10 pr-4 opacity-60 cursor-not-allowed'} style={inputSty} /></div>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Username</label>
              <input value={user?.username ?? ''} readOnly className={inputCls + ' font-mono opacity-60 cursor-not-allowed pl-4'} style={inputSty} />
            </div>
            <button onClick={handleSave} disabled={saving} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm transition-all disabled:opacity-60">
              {saving ? <><Loader2 size={14} className="animate-spin" />Saving…</> : <><Save size={14} />Save Changes</>}
            </button>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Security */}
          <div className="rounded-2xl p-6" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <div className="flex items-center justify-between mb-4">
              <div><h3 className="text-slate-200 mb-0.5">Security</h3><p className="text-slate-500 text-xs">Manage your password</p></div>
              <button onClick={() => setShowPwdForm(p => !p)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors" style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)' }}>
                <Key size={12} /> Change Password
              </button>
            </div>
            {!showPwdForm ? (
              <div className="flex items-center gap-2.5 rounded-lg p-3" style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}>
                <Shield size={15} className="text-green-400" />
                <span className="text-slate-400 text-xs">JWT authentication active. Token valid for 24 h.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {[{ l: 'Current Password', v: oldPwd, set: setOldPwd, show: showOld, toggle: () => setShowOld(p => !p) }, { l: 'New Password', v: newPwd, set: setNewPwd, show: showNew, toggle: () => setShowNew(p => !p) }].map(f => (
                  <div key={f.l}>
                    <label className="block text-slate-400 text-xs mb-1.5">{f.l}</label>
                    <div className="relative">
                      <input type={f.show ? 'text' : 'password'} value={f.v} onChange={e => f.set(e.target.value)} className={inputCls + ' pr-10 pl-3'} style={inputSty} />
                      <button type="button" onClick={f.toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">{f.show ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2">
                  <button onClick={() => { setShowPwdForm(false); setOldPwd(''); setNewPwd(''); }} className="flex-1 py-2 rounded-lg text-slate-400 border border-[#1a2540] text-sm">Cancel</button>
                  <button onClick={handlePwd} disabled={saving} className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm disabled:opacity-60">{saving ? 'Updating…' : 'Update'}</button>
                </div>
              </div>
            )}
          </div>

          {/* Permissions */}
          <div className="rounded-2xl p-6" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
            <h3 className="text-slate-200 mb-4">Role Permissions</h3>
            <div className="space-y-1.5">
              {PERMISSIONS.map(p => (
                <div key={p.label} className="flex items-center justify-between py-1.5">
                  <span className="text-slate-400 text-xs">{p.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.ok ? 'text-green-400 bg-green-500/10' : 'text-red-400 bg-red-500/10'}`}>{p.ok ? '✓ Allowed' : '✕ Restricted'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activity */}
      <div className="rounded-2xl p-6" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
        <div className="flex items-center gap-2 mb-4"><Bell size={15} className="text-blue-400" /><h3 className="text-slate-200">My Recent Activity</h3></div>
        {myActivity.length === 0 ? (
          <p className="text-slate-500 text-xs text-center py-6">No activity recorded for this account yet.</p>
        ) : (
          <div className="space-y-1">
            {myActivity.map(log => (
              <div key={log.id} className="flex items-start gap-3 py-2.5" style={{ borderBottom: '1px solid rgba(26,37,64,0.5)' }}>
                <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: ACT_C[log.type] }} />
                <div>
                  <div className="text-slate-300 text-xs">{log.action} — <span className="text-slate-400">{log.entity}</span></div>
                  <div className="text-slate-600 text-xs mt-0.5">{log.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
