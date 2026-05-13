import { NavLink, useNavigate } from 'react-router';
import { LayoutDashboard, Settings2, AlertTriangle, Wrench, BarChart2, User, LogOut, Cpu, Play, Pause, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSimulation } from '../../context/SimulationContext';
import { toast } from 'sonner';

const NAV = [
  { to: '/dashboard',   label: 'Dashboard',        icon: LayoutDashboard },
  { to: '/conveyors',   label: 'Conveyors',         icon: Settings2 },
  { to: '/faults',      label: 'Fault Management',  icon: AlertTriangle },
  { to: '/maintenance', label: 'Maintenance',        icon: Wrench },
  { to: '/reports',     label: 'Reports',            icon: BarChart2 },
  { to: '/profile',     label: 'Profile',            icon: User },
];

export function Sidebar() {
  const { user, logout }                          = useAuth();
  const { simulationRunning, toggleSimulation, conveyors, faults } = useSimulation();
  const navigate                                  = useNavigate();

  const activeFaults    = faults.filter(f => f.status !== 'Resolved').length;
  const activeConveyors = conveyors.filter(c => c.status === 'ON').length;

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col" style={{ background: '#070b16', borderRight: '1px solid #131e30' }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: '1px solid #131e30' }}>
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-600/30">
          <Cpu size={18} className="text-white" />
        </div>
        <div>
          <div className="text-slate-100 text-sm leading-tight" style={{ fontWeight: 600 }}>Smart Conveyor</div>
          <div className="text-blue-400 text-xs leading-tight">Monitoring System v2.6</div>
        </div>
      </div>

      {/* User chip */}
      <div className="px-4 py-3" style={{ borderBottom: '1px solid #131e30' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs" style={{ fontWeight: 700 }}>{user?.name.slice(0, 2).toUpperCase()}</span>
          </div>
          <div className="min-w-0">
            <div className="text-slate-200 text-xs truncate" style={{ fontWeight: 500 }}>{user?.name}</div>
            <div className="flex items-center gap-1 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${user?.role === 'Admin' ? 'bg-purple-400' : 'bg-green-400'}`} />
              <span className="text-slate-500 text-xs">{user?.role}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <p className="px-3 mb-2 text-slate-600 uppercase tracking-widest" style={{ fontSize: 10 }}>Navigation</p>
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm transition-all group ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={16} className={isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'} />
                <span className="flex-1">{label}</span>
                {to === '/faults' && activeFaults > 0 && (
                  <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-full">{activeFaults}</span>
                )}
                {isActive && <ChevronRight size={14} className="text-blue-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sim widget + logout */}
      <div className="px-3 py-3" style={{ borderTop: '1px solid #131e30' }}>
        <div className="rounded-lg p-3 mb-3" style={{ background: '#0d1424', border: '1px solid #131e30' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Simulation Engine</span>
            <button
              onClick={() => { toggleSimulation(); toast.info(simulationRunning ? 'Simulation paused' : 'Simulation resumed'); }}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-all ${
                simulationRunning
                  ? 'bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500/25'
                  : 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/25'
              }`}
            >
              {simulationRunning ? <Play size={10} fill="currentColor" /> : <Pause size={10} />}
              {simulationRunning ? 'Live' : 'Paused'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div>
              <div className="text-green-400 text-sm" style={{ fontWeight: 700 }}>{activeConveyors}</div>
              <div className="text-slate-600 text-xs">Active</div>
            </div>
            <div>
              <div className="text-red-400 text-sm" style={{ fontWeight: 700 }}>{activeFaults}</div>
              <div className="text-slate-600 text-xs">Faults</div>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm"
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
