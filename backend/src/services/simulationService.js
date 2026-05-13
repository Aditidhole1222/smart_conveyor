import { query } from '../config/database.js';
import { logActivity } from '../utils/activityLogger.js';

const FAULT_TYPES = [
  'Overheating', 'Belt Slippage', 'Motor Failure', 'Speed Deviation',
  'Vibration Anomaly', 'Sensor Fault', 'Power Fluctuation', 'Bearing Wear',
];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

async function tick() {
  try {
    const { rows: conveyors } = await query("SELECT * FROM conveyors WHERE status='ON'");

    for (const conveyor of conveyors) {
      const speedDelta = (Math.random() - 0.5) * 4;
      const tempDelta  = (Math.random() - 0.5) * 2;
      const newSpeed   = clamp(conveyor.speed + speedDelta, 20, 70);
      const newTemp    = clamp(conveyor.temperature + tempDelta, 50, 100);

      await query(
        'UPDATE conveyors SET speed=$1, temperature=$2 WHERE id=$3',
        [parseFloat(newSpeed.toFixed(1)), parseFloat(newTemp.toFixed(1)), conveyor.id],
      );

      const faultProbability = parseFloat(process.env.FAULT_PROBABILITY || '0.04');
      if (Math.random() < faultProbability && !conveyor.fault_status) {
        const faultType = FAULT_TYPES[Math.floor(Math.random() * FAULT_TYPES.length)];
        const severity  = SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)];

        await query(
          `INSERT INTO faults (conveyor_id, fault_type, severity, description)
           VALUES ($1, $2, $3, $4)`,
          [conveyor.id, faultType, severity, `Auto-detected: ${faultType} on ${conveyor.name}`],
        );
        await query('UPDATE conveyors SET fault_status=TRUE WHERE id=$1', [conveyor.id]);
        await logActivity(
          `Auto-detected fault: ${faultType} on ${conveyor.name}`,
          `Conveyor ${conveyor.id}`,
          null,
          'System',
          severity === 'Critical' || severity === 'High' ? 'error' : 'warning',
        );
        console.log(`[Simulation] Fault generated on ${conveyor.id}: ${faultType} (${severity})`);
      }
    }
  } catch (err) {
    console.error('[Simulation] tick error:', err);
  }
}

export function startSimulation() {
  const interval = parseInt(process.env.SIMULATION_INTERVAL || '3000');
  console.log(`[Simulation] Started — interval: ${interval}ms`);
  return setInterval(tick, interval);
}
