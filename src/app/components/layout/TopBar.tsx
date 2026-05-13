import { useLocation } from 'react-router';
import { Bell, Wifi, WifiOff } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { useState, useEffect } from 'react';

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/dashboard':   { title: 'Operations Dashboard',   subtitle: 'Real-time conveyor monitoring overview' },
  '/conveyors':   { title: 'Conveyor Management',    subtitle: 'Manage and monitor all conveyor units' },
  '/faults':      { title: 'Fault Management',       subtitle: 'Track, report, and resolve conveyor faults' },
  '/maintenance': { title: 'Maintenance Logs',        subtitle: 'Schedule and track maintenance activities' },
  '/reports':     { title: 'Reports & Analytics',    subtitle: 'Generate and export operational reports' },
  '/profile':     { title: 'User Profile',            subtitle: 'Manage your account and preferences' },
};

export function TopBar() {
  const { pathname }                              = useLocation();
  const { simulationRunning, faults }             = useSimulation();
  const [time, setTime]                           = useState(new Date());
  const [showNotes, setShowNotes]                 = useState(false);

  const openFaults = faults.filter(f => f.status !== 'Resolved');
  const meta       = PAGE_META[pathname] ?? { title: 'Smart Conveyor', subtitle: '' };

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="h-16 flex-shrink-0 flex items-center justify-between px-6" style={{ background: '#0a0f1c', borderBottom: '1px solid #131e30' }}>
      <div>
        <h1 className="text-slate-100 leading-tight">{meta.title}</h1>
        <p className="text-slate-500 text-xs">{meta.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Clock */}
        <div className="hidden md:flex items-center gap-2 text-slate-500 text-xs px-3 py-1.5 rounded-lg" style={{ background: '#0d1424', border: '1px solid #131e30' }}>
          <span>{time.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <span className="text-slate-700">|</span>
          <span className="font-mono text-slate-400">{time.toLocaleTimeString()}</span>
        </div>

        {/* Sim badge */}
        <div className={`hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border ${simulationRunning ? 'bg-green-500/10 text-green-400 border-green-500/25' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/25'}`}>
          {simulationRunning ? <Wifi size={12} /> : <WifiOff size={12} />}
          {simulationRunning ? 'Live Data' : 'Paused'}
        </div>

        {/* Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotes(p => !p)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 transition-all"
            style={{ background: '#0d1424', border: '1px solid #131e30' }}
          >
            <Bell size={16} />
            {openFaults.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center" style={{ fontSize: 9 }}>
                {openFaults.length > 9 ? '9+' : openFaults.length}
              </span>
            )}
          </button>

          {showNotes && (
            <div className="absolute right-0 top-11 w-80 rounded-xl shadow-2xl z-50" style={{ background: '#0d1424', border: '1px solid #131e30' }}>
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #131e30' }}>
                <span className="text-slate-200 text-sm">Active Alerts</span>
                <span className="ml-2 text-slate-500 text-xs">({openFaults.length})</span>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {openFaults.length === 0 ? (
                  <div className="px-4 py-6 text-slate-500 text-xs text-center">No active alerts</div>
                ) : openFaults.slice(0, 7).map(f => (
                  <div key={f.id} className="px-4 py-3 hover:bg-white/5" style={{ borderBottom: '1px solid #131e30' }}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${f.severity === 'Critical' ? 'bg-red-500' : f.severity === 'High' ? 'bg-orange-500' : f.severity === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'}`} />
                      <span className="text-slate-300 text-xs truncate">{f.faultType}</span>
                      <span className="ml-auto text-slate-600 text-xs">{f.conveyorId}</span>
                    </div>
                    <div className="text-slate-500 text-xs mt-0.5 pl-4">{f.reportedDate}</div>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowNotes(false)} className="w-full text-center text-blue-400 text-xs py-3 hover:text-blue-300 transition-colors">
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>

      {showNotes && <div className="fixed inset-0 z-40" onClick={() => setShowNotes(false)} />}
    </header>
  );
}
