import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';

/* ─── Domain types (mirror PostgreSQL schema) ─── */

export interface Conveyor {
  id: string;
  name: string;
  location: string;
  status: 'ON' | 'OFF';
  speed: number;       // RPM
  temperature: number; // °C
  faultStatus: boolean;
  lastMaintenance: string;
  createdAt: string;
}

export interface Fault {
  id: string;
  conveyorId: string;
  faultType: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved';
  reportedDate: string;
  resolvedDate?: string;
  description: string;
}

export interface MaintenanceLog {
  id: string;
  conveyorId: string;
  technicianName: string;
  date: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
  type: 'Preventive' | 'Corrective' | 'Emergency';
  remarks: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  timestamp: string;
  user: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export interface HistoryPoint {
  time: string;
  speed: number;
  temperature: number;
}

interface SimContextType {
  conveyors: Conveyor[];
  faults: Fault[];
  maintenanceLogs: MaintenanceLog[];
  activityLogs: ActivityLog[];
  history: HistoryPoint[];
  simulationRunning: boolean;
  // Conveyor CRUD
  addConveyor: (data: Omit<Conveyor, 'id' | 'createdAt' | 'speed' | 'temperature' | 'faultStatus'>) => void;
  updateConveyor: (id: string, data: Partial<Conveyor>) => void;
  deleteConveyor: (id: string) => void;
  toggleConveyorStatus: (id: string) => void;
  // Fault ops
  addFault: (data: Omit<Fault, 'id'>) => void;
  resolveFault: (id: string) => void;
  updateFaultStatus: (id: string, status: Fault['status']) => void;
  // Maintenance ops
  addMaintenanceLog: (data: Omit<MaintenanceLog, 'id'>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceLog['status']) => void;
  toggleSimulation: () => void;
}

/* ─── Seed data ─── */

const INIT_CONVEYORS: Conveyor[] = [
  { id: 'C001', name: 'Assembly Line Alpha',    location: 'Zone A – Floor 1', status: 'ON',  speed: 45.2, temperature: 72.1, faultStatus: false, lastMaintenance: '2026-04-15', createdAt: '2025-01-10' },
  { id: 'C002', name: 'Packaging Belt Bravo',   location: 'Zone B – Floor 1', status: 'ON',  speed: 38.7, temperature: 86.3, faultStatus: true,  lastMaintenance: '2026-03-20', createdAt: '2025-01-10' },
  { id: 'C003', name: 'Material Feed Charlie',  location: 'Zone C – Floor 2', status: 'OFF', speed: 0,    temperature: 28.4, faultStatus: false, lastMaintenance: '2026-04-28', createdAt: '2025-02-01' },
  { id: 'C004', name: 'Distribution Line Delta',location: 'Zone D – Floor 2', status: 'ON',  speed: 52.1, temperature: 68.9, faultStatus: false, lastMaintenance: '2026-04-10', createdAt: '2025-02-15' },
  { id: 'C005', name: 'Sorting System Echo',    location: 'Zone A – Floor 3', status: 'ON',  speed: 41.5, temperature: 76.2, faultStatus: false, lastMaintenance: '2026-04-05', createdAt: '2025-03-01' },
  { id: 'C006', name: 'Loading Bay Foxtrot',    location: 'Zone B – Floor 3', status: 'OFF', speed: 0,    temperature: 31.7, faultStatus: true,  lastMaintenance: '2026-02-28', createdAt: '2025-03-10' },
  { id: 'C007', name: 'Output Line Golf',       location: 'Zone C – Floor 1', status: 'ON',  speed: 47.3, temperature: 71.4, faultStatus: false, lastMaintenance: '2026-04-22', createdAt: '2025-03-15' },
  { id: 'C008', name: 'Inspection Belt Hotel',  location: 'Zone D – Floor 1', status: 'ON',  speed: 33.8, temperature: 65.6, faultStatus: false, lastMaintenance: '2026-04-30', createdAt: '2025-04-01' },
];

const INIT_FAULTS: Fault[] = [
  { id: 'F001', conveyorId: 'C002', faultType: 'Overheating',     severity: 'High',     status: 'Open',        reportedDate: '2026-05-10', description: 'Temperature exceeded safe operating threshold of 80 °C.' },
  { id: 'F002', conveyorId: 'C006', faultType: 'Motor Failure',   severity: 'Critical', status: 'In Progress', reportedDate: '2026-05-08', description: 'Main drive motor not responding to control signals.' },
  { id: 'F003', conveyorId: 'C001', faultType: 'Belt Slippage',   severity: 'Medium',   status: 'Resolved',    reportedDate: '2026-04-25', resolvedDate: '2026-04-26', description: 'Belt misalignment detected causing speed loss at high load.' },
  { id: 'F004', conveyorId: 'C004', faultType: 'Speed Deviation', severity: 'Low',      status: 'Resolved',    reportedDate: '2026-04-20', resolvedDate: '2026-04-21', description: 'Speed sensor calibration drift causing incorrect readings.' },
  { id: 'F005', conveyorId: 'C005', faultType: 'Vibration Anomaly', severity: 'Medium', status: 'Open',        reportedDate: '2026-05-12', description: 'Unusual vibration patterns detected at main bearing points.' },
];

const INIT_MAINT: MaintenanceLog[] = [
  { id: 'M001', conveyorId: 'C001', technicianName: 'Robert Kim',   date: '2026-04-15', status: 'Completed',  type: 'Preventive', remarks: 'Replaced worn belt rollers, lubricated all bearings.' },
  { id: 'M002', conveyorId: 'C003', technicianName: 'Lisa Torres',  date: '2026-04-28', status: 'Completed',  type: 'Preventive', remarks: 'Full system inspection, cleaning, speed sensor calibration.' },
  { id: 'M003', conveyorId: 'C006', technicianName: 'Mike Johnson', date: '2026-05-08', status: 'In Progress', type: 'Corrective', remarks: 'Motor replacement in progress. Parts ordered, ETA 2-3 days.' },
  { id: 'M004', conveyorId: 'C002', technicianName: 'Emma Davis',   date: '2026-05-16', status: 'Scheduled',  type: 'Corrective', remarks: 'Cooling system overhaul to address recurring overheating.' },
  { id: 'M005', conveyorId: 'C004', technicianName: 'Robert Kim',   date: '2026-04-10', status: 'Completed',  type: 'Corrective', remarks: 'Speed sensor recalibration and firmware update.' },
  { id: 'M006', conveyorId: 'C007', technicianName: 'Lisa Torres',  date: '2026-04-22', status: 'Completed',  type: 'Preventive', remarks: 'Routine quarterly inspection — all systems nominal.' },
  { id: 'M007', conveyorId: 'C008', technicianName: 'Mike Johnson', date: '2026-04-30', status: 'Completed',  type: 'Preventive', remarks: 'Belt tension adjustment, roller replacement, motor oil changed.' },
];

const INIT_ACTIVITY: ActivityLog[] = [
  { id: 'A001', action: 'Fault Detected',       entity: 'C005 – Vibration Anomaly',       timestamp: '2026-05-12 14:32', user: 'System Monitor', type: 'warning' },
  { id: 'A002', action: 'Maintenance Scheduled', entity: 'C002 – Cooling System Overhaul', timestamp: '2026-05-11 09:15', user: 'John Mitchell',  type: 'info' },
  { id: 'A003', action: 'Fault Resolved',        entity: 'C001 – Belt Slippage',           timestamp: '2026-04-26 16:45', user: 'John Mitchell',  type: 'success' },
  { id: 'A004', action: 'Conveyor Started',      entity: 'C007 – Output Line Golf',        timestamp: '2026-05-13 07:00', user: 'System Auto',    type: 'info' },
  { id: 'A005', action: 'Maintenance Completed', entity: 'C007 – Quarterly Inspection',    timestamp: '2026-04-22 17:30', user: 'Lisa Torres',    type: 'success' },
  { id: 'A006', action: 'Critical Fault',        entity: 'C006 – Motor Failure',           timestamp: '2026-05-08 11:20', user: 'System Monitor', type: 'error' },
];

const FAULT_TYPES = ['Overheating', 'Belt Slippage', 'Speed Deviation', 'Vibration Anomaly', 'Sensor Error', 'Motor Surge', 'Belt Tear', 'Lubrication Failure'];

/* ─── Context ─── */

const SimContext = createContext<SimContextType | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [conveyors, setConveyors]           = useState<Conveyor[]>(INIT_CONVEYORS);
  const [faults, setFaults]                 = useState<Fault[]>(INIT_FAULTS);
  const [maintenanceLogs, setMaintLogs]     = useState<MaintenanceLog[]>(INIT_MAINT);
  const [activityLogs, setActivityLogs]     = useState<ActivityLog[]>(INIT_ACTIVITY);
  const [history, setHistory]               = useState<HistoryPoint[]>([]);
  const [simulationRunning, setSimRunning]  = useState(true);

  const conveyorsRef = useRef(conveyors);
  conveyorsRef.current = conveyors;

  // Bootstrap history chart with 20 points
  useEffect(() => {
    const now = Date.now();
    setHistory(Array.from({ length: 20 }, (_, i) => ({
      time: new Date(now - (19 - i) * 3000).toLocaleTimeString(),
      speed: Math.round((38 + Math.random() * 14) * 10) / 10,
      temperature: Math.round((65 + Math.random() * 12) * 10) / 10,
    })));
  }, []);

  const pushActivity = useCallback((action: string, entity: string, user: string, type: ActivityLog['type']) => {
    setActivityLogs(prev => [{
      id: `A${Date.now()}`, action, entity,
      timestamp: new Date().toLocaleString(), user, type,
    }, ...prev.slice(0, 49)]);
  }, []);

  /* Simulation tick — every 3 seconds */
  useEffect(() => {
    if (!simulationRunning) return;
    const iv = setInterval(() => {
      const ts = new Date().toLocaleTimeString();

      // Jitter speed & temperature for running conveyors
      setConveyors(prev => prev.map(c => {
        if (c.status === 'OFF') return c;
        return {
          ...c,
          speed:       Math.round(Math.max(20, Math.min(80, c.speed       + (Math.random() - 0.5) * 3)) * 10) / 10,
          temperature: Math.round(Math.max(45, Math.min(99, c.temperature + (Math.random() - 0.5) * 1.5)) * 10) / 10,
        };
      }));

      // Rolling average for the chart
      setHistory(prev => {
        const active = conveyorsRef.current.filter(c => c.status === 'ON');
        const avgSpeed = active.length ? active.reduce((a, c) => a + c.speed, 0) / active.length : 0;
        const avgTemp  = active.length ? active.reduce((a, c) => a + c.temperature, 0) / active.length : 0;
        return [...prev.slice(-29), { time: ts, speed: Math.round(avgSpeed * 10) / 10, temperature: Math.round(avgTemp * 10) / 10 }];
      });

      // 4 % chance of auto-generating a fault on a healthy running conveyor
      if (Math.random() < 0.04) {
        const eligible = conveyorsRef.current.filter(c => c.status === 'ON' && !c.faultStatus);
        if (eligible.length) {
          const target = eligible[Math.floor(Math.random() * eligible.length)];
          const sevs: Fault['severity'][] = ['Low', 'Medium', 'High'];
          const fault: Fault = {
            id: `F${Date.now()}`, conveyorId: target.id,
            faultType: FAULT_TYPES[Math.floor(Math.random() * FAULT_TYPES.length)],
            severity: sevs[Math.floor(Math.random() * sevs.length)],
            status: 'Open', reportedDate: new Date().toISOString().split('T')[0],
            description: 'Automatically detected by real-time monitoring system.',
          };
          setFaults(prev => [fault, ...prev]);
          setConveyors(prev => prev.map(c => c.id === target.id ? { ...c, faultStatus: true } : c));
          pushActivity('Auto Fault Detected', `${target.id} – ${fault.faultType}`, 'System Monitor', 'warning');
        }
      }
    }, 3000);
    return () => clearInterval(iv);
  }, [simulationRunning, pushActivity]);

  /* ─── CRUD helpers ─── */

  const addConveyor = useCallback((data: Omit<Conveyor, 'id' | 'createdAt' | 'speed' | 'temperature' | 'faultStatus'>) => {
    const c: Conveyor = {
      ...data,
      id: `C${String(Date.now()).slice(-4)}`,
      createdAt: new Date().toISOString().split('T')[0],
      speed:       data.status === 'ON' ? Math.round((35 + Math.random() * 20) * 10) / 10 : 0,
      temperature: data.status === 'ON' ? Math.round((60 + Math.random() * 15) * 10) / 10 : Math.round((25 + Math.random() * 5) * 10) / 10,
      faultStatus: false,
    };
    setConveyors(prev => [...prev, c]);
    pushActivity('Conveyor Added', `${c.id} – ${c.name}`, 'User', 'info');
  }, [pushActivity]);

  const updateConveyor = useCallback((id: string, data: Partial<Conveyor>) => {
    setConveyors(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
    pushActivity('Conveyor Updated', id, 'User', 'info');
  }, [pushActivity]);

  const deleteConveyor = useCallback((id: string) => {
    const target = conveyorsRef.current.find(c => c.id === id);
    setConveyors(prev => prev.filter(c => c.id !== id));
    if (target) pushActivity('Conveyor Deleted', `${id} – ${target.name}`, 'User', 'warning');
  }, [pushActivity]);

  const toggleConveyorStatus = useCallback((id: string) => {
    setConveyors(prev => prev.map(c => {
      if (c.id !== id) return c;
      const next = c.status === 'ON' ? 'OFF' : 'ON';
      return { ...c, status: next, speed: next === 'OFF' ? 0 : Math.round((35 + Math.random() * 20) * 10) / 10 };
    }));
    pushActivity('Status Toggled', id, 'User', 'info');
  }, [pushActivity]);

  const addFault = useCallback((data: Omit<Fault, 'id'>) => {
    const f: Fault = { ...data, id: `F${Date.now()}` };
    setFaults(prev => [f, ...prev]);
    setConveyors(prev => prev.map(c => c.id === data.conveyorId ? { ...c, faultStatus: true } : c));
    pushActivity('Fault Reported', `${data.conveyorId} – ${data.faultType}`, 'User', 'error');
  }, [pushActivity]);

  const resolveFault = useCallback((id: string) => {
    setFaults(prev => {
      const updated = prev.map(f => f.id !== id ? f : { ...f, status: 'Resolved' as const, resolvedDate: new Date().toISOString().split('T')[0] });
      const resolved = updated.find(f => f.id === id);
      if (resolved) {
        const stillOpen = updated.filter(f => f.conveyorId === resolved.conveyorId && f.id !== id && f.status !== 'Resolved');
        if (!stillOpen.length) setConveyors(cvs => cvs.map(c => c.id === resolved.conveyorId ? { ...c, faultStatus: false } : c));
        pushActivity('Fault Resolved', `${resolved.conveyorId} – ${resolved.faultType}`, 'User', 'success');
      }
      return updated;
    });
  }, [pushActivity]);

  const updateFaultStatus = useCallback((id: string, status: Fault['status']) => {
    setFaults(prev => prev.map(f => f.id === id ? { ...f, status } : f));
  }, []);

  const addMaintenanceLog = useCallback((data: Omit<MaintenanceLog, 'id'>) => {
    const m: MaintenanceLog = { ...data, id: `M${Date.now()}` };
    setMaintLogs(prev => [m, ...prev]);
    pushActivity('Maintenance Logged', `${data.conveyorId} – ${data.type}`, data.technicianName, 'info');
  }, [pushActivity]);

  const updateMaintenanceStatus = useCallback((id: string, status: MaintenanceLog['status']) => {
    setMaintLogs(prev => prev.map(m => {
      if (m.id !== id) return m;
      if (status === 'Completed') {
        const today = new Date().toISOString().split('T')[0];
        setConveyors(cvs => cvs.map(c => c.id === m.conveyorId ? { ...c, lastMaintenance: today } : c));
        pushActivity('Maintenance Completed', `${m.conveyorId} – ${m.type}`, m.technicianName, 'success');
      }
      return { ...m, status };
    }));
  }, [pushActivity]);

  const toggleSimulation = useCallback(() => setSimRunning(p => !p), []);

  return (
    <SimContext.Provider value={{
      conveyors, faults, maintenanceLogs, activityLogs, history, simulationRunning,
      addConveyor, updateConveyor, deleteConveyor, toggleConveyorStatus,
      addFault, resolveFault, updateFaultStatus,
      addMaintenanceLog, updateMaintenanceStatus, toggleSimulation,
    }}>
      {children}
    </SimContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimContext);
  if (!ctx) throw new Error('useSimulation must be within SimulationProvider');
  return ctx;
}
