import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Cpu, Eye, EyeOff, Lock, User, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername]       = useState('');
  const [password, setPassword]       = useState('');
  const [showPwd, setShowPwd]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  useEffect(() => {
    document.documentElement.classList.add('dark');
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) { setError('Please enter both username and password.'); return; }
    setLoading(true); setError('');
    const res = await login(username, password);
    setLoading(false);
    if (res.success) { toast.success('Authentication successful. Welcome back!'); navigate('/dashboard'); }
    else setError(res.error ?? 'Authentication failed.');
  };

  const fill = (role: 'admin' | 'employee') => {
    setUsername(role === 'admin' ? 'admin' : 'employee');
    setPassword(role === 'admin' ? 'admin123' : 'emp123');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: '#060b14' }}>
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.07]" style={{
        backgroundImage: 'linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)',
        backgroundSize: '50px 50px',
      }} />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-4 shadow-lg shadow-blue-600/30">
            <Cpu size={28} className="text-white" />
          </div>
          <h1 className="text-slate-100 mb-1">Smart Conveyor</h1>
          <p className="text-slate-500 text-sm">Industrial Monitoring System</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 shadow-2xl" style={{ background: '#0f1629', border: '1px solid #1a2540' }}>
          <h2 className="text-slate-200 mb-1">Operator Sign In</h2>
          <p className="text-slate-500 text-sm mb-6">Authenticate to access the control dashboard</p>

          {error && (
            <div className="flex items-center gap-2.5 rounded-lg px-4 py-3 mb-5 text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
              <AlertCircle size={15} className="flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-400 text-sm mb-2">Username</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your username"
                  className="w-full rounded-lg pl-10 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-all"
                  style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(59,130,246,0.6)')}
                  onBlur={e => (e.target.style.borderColor = '#1a2540')}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-sm mb-2">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                  className="w-full rounded-lg pl-10 pr-11 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-all"
                  style={{ background: '#0a0f1e', border: '1px solid #1a2540' }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(59,130,246,0.6)')}
                  onBlur={e => (e.target.style.borderColor = '#1a2540')}
                />
                <button type="button" onClick={() => setShowPwd(p => !p)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white rounded-lg py-3 text-sm transition-all shadow-lg shadow-blue-600/25"
            >
              {loading ? <><Loader2 size={15} className="animate-spin" /> Authenticating…</> : 'Sign In to Dashboard'}
            </button>
          </form>

          {/* Demo creds */}
          <div className="mt-6 pt-5" style={{ borderTop: '1px solid #1a2540' }}>
            <p className="text-slate-600 text-xs text-center mb-3">Quick demo access</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => fill('admin')} className="flex flex-col items-center gap-1 py-3 rounded-lg text-xs transition-all hover:opacity-90" style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)' }}>
                <span className="text-purple-400">Admin Login</span>
                <span className="text-slate-600">admin / admin123</span>
              </button>
              <button onClick={() => fill('employee')} className="flex flex-col items-center gap-1 py-3 rounded-lg text-xs transition-all hover:opacity-90" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
                <span className="text-green-400">Employee Login</span>
                <span className="text-slate-600">employee / emp123</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-slate-700 text-xs mt-6">Smart Conveyor Monitoring System © 2026 — Industrial Automation Division</p>
      </div>
    </div>
  );
}
