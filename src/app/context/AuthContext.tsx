import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  role: 'Admin' | 'Employee';
  department: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

/* Simulated user database — replaces PostgreSQL users table in this frontend-only build */
const MOCK_USERS = [
  { id: 1, username: 'admin', password: 'admin123', role: 'Admin' as const, name: 'John Mitchell', email: 'admin@smartconveyor.com', department: 'Operations Management' },
  { id: 2, username: 'employee', password: 'emp123', role: 'Employee' as const, name: 'Sarah Chen', email: 'sarah.chen@smartconveyor.com', department: 'Maintenance Engineering' },
];

function generateMockJWT(user: Omit<typeof MOCK_USERS[0], 'password'>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ ...user, iat: Date.now(), exp: Date.now() + 24 * 60 * 60 * 1000 }));
  const sig = btoa('scm-secret-key-2026');
  return `${header}.${payload}.${sig}`;
}

function decodeJWT(token: string): User | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp < Date.now()) return null;
    return { id: payload.id, username: payload.username, name: payload.name, email: payload.email, role: payload.role, department: payload.department };
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('scm_auth_token');
    if (saved) {
      const decoded = decodeJWT(saved);
      if (decoded) { setUser(decoded); setToken(saved); }
      else localStorage.removeItem('scm_auth_token');
    }
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise(r => setTimeout(r, 900)); // Simulate API latency
    const found = MOCK_USERS.find(u => u.username === username && u.password === password);
    if (!found) return { success: false, error: 'Invalid credentials. Please check your username and password.' };
    const { password: _pwd, ...safeUser } = found;
    const newToken = generateMockJWT(safeUser);
    localStorage.setItem('scm_auth_token', newToken);
    setToken(newToken);
    setUser(safeUser);
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem('scm_auth_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
