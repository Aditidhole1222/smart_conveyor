-- ============================================================
--  Smart Conveyor Monitoring System — PostgreSQL Schema
--  Run: psql -U postgres -d smart_conveyor_db -f schema.sql
-- ============================================================

-- Create database (run separately as superuser if needed)
-- CREATE DATABASE smart_conveyor_db;

-- ── Extensions ────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Drop tables in dependency order ───────────────────────
DROP TABLE IF EXISTS activity_logs    CASCADE;
DROP TABLE IF EXISTS maintenance_logs CASCADE;
DROP TABLE IF EXISTS faults           CASCADE;
DROP TABLE IF EXISTS conveyors        CASCADE;
DROP TABLE IF EXISTS users            CASCADE;

-- ── users ─────────────────────────────────────────────────
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username      VARCHAR(50)  UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) UNIQUE NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'Employee'
                  CHECK (role IN ('Admin', 'Employee')),
    department    VARCHAR(100),
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── conveyors ─────────────────────────────────────────────
CREATE TABLE conveyors (
    id               VARCHAR(20)  PRIMARY KEY,          -- e.g. C001
    name             VARCHAR(150) NOT NULL,
    location         VARCHAR(150) NOT NULL,
    status           VARCHAR(5)   NOT NULL DEFAULT 'OFF'
                     CHECK (status IN ('ON', 'OFF')),
    speed            NUMERIC(6,2) NOT NULL DEFAULT 0,   -- RPM
    temperature      NUMERIC(6,2) NOT NULL DEFAULT 25,  -- °C
    fault_status     BOOLEAN      NOT NULL DEFAULT FALSE,
    last_maintenance DATE,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── faults ────────────────────────────────────────────────
CREATE TABLE faults (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conveyor_id   VARCHAR(20)  NOT NULL REFERENCES conveyors(id) ON DELETE CASCADE,
    fault_type    VARCHAR(100) NOT NULL,
    severity      VARCHAR(10)  NOT NULL
                  CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    status        VARCHAR(20)  NOT NULL DEFAULT 'Open'
                  CHECK (status IN ('Open', 'In Progress', 'Resolved')),
    description   TEXT,
    reported_by   UUID         REFERENCES users(id) ON DELETE SET NULL,
    reported_date DATE         NOT NULL DEFAULT CURRENT_DATE,
    resolved_date DATE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── maintenance_logs ──────────────────────────────────────
CREATE TABLE maintenance_logs (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conveyor_id      VARCHAR(20)  NOT NULL REFERENCES conveyors(id) ON DELETE CASCADE,
    technician_name  VARCHAR(100) NOT NULL,
    maintenance_date DATE         NOT NULL,
    type             VARCHAR(20)  NOT NULL DEFAULT 'Preventive'
                     CHECK (type IN ('Preventive', 'Corrective', 'Emergency')),
    status           VARCHAR(20)  NOT NULL DEFAULT 'Scheduled'
                     CHECK (status IN ('Scheduled', 'In Progress', 'Completed')),
    remarks          TEXT,
    created_by       UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── activity_logs ─────────────────────────────────────────
CREATE TABLE activity_logs (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action      VARCHAR(150) NOT NULL,
    entity      VARCHAR(200),
    user_id     UUID         REFERENCES users(id) ON DELETE SET NULL,
    user_name   VARCHAR(100),
    type        VARCHAR(10)  NOT NULL DEFAULT 'info'
                CHECK (type IN ('info', 'warning', 'error', 'success')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Indexes ───────────────────────────────────────────────
CREATE INDEX idx_faults_conveyor   ON faults(conveyor_id);
CREATE INDEX idx_faults_status     ON faults(status);
CREATE INDEX idx_faults_severity   ON faults(severity);
CREATE INDEX idx_maint_conveyor    ON maintenance_logs(conveyor_id);
CREATE INDEX idx_maint_status      ON maintenance_logs(status);
CREATE INDEX idx_activity_user     ON activity_logs(user_id);
CREATE INDEX idx_activity_created  ON activity_logs(created_at DESC);

-- ── Trigger: auto-update updated_at ───────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_conveyors_updated_at
  BEFORE UPDATE ON conveyors
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_faults_updated_at
  BEFORE UPDATE ON faults
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_maint_updated_at
  BEFORE UPDATE ON maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Seed Data ─────────────────────────────────────────────
-- Passwords are bcrypt hashes of: admin123 / emp123
INSERT INTO users (username, password_hash, name, email, role, department) VALUES
  ('admin',    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6o5Q2D.Mvi', 'John Mitchell', 'admin@smartconveyor.com',        'Admin',    'Operations Management'),
  ('employee', '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah Chen',    'sarah.chen@smartconveyor.com',    'Employee', 'Maintenance Engineering');

INSERT INTO conveyors (id, name, location, status, speed, temperature, fault_status, last_maintenance) VALUES
  ('C001', 'Assembly Line Alpha',    'Zone A – Floor 1', 'ON',  45.2, 72.1, FALSE, '2026-04-15'),
  ('C002', 'Packaging Belt Bravo',   'Zone B – Floor 1', 'ON',  38.7, 86.3, TRUE,  '2026-03-20'),
  ('C003', 'Material Feed Charlie',  'Zone C – Floor 2', 'OFF',  0.0, 28.4, FALSE, '2026-04-28'),
  ('C004', 'Distribution Line Delta','Zone D – Floor 2', 'ON',  52.1, 68.9, FALSE, '2026-04-10'),
  ('C005', 'Sorting System Echo',    'Zone A – Floor 3', 'ON',  41.5, 76.2, FALSE, '2026-04-05'),
  ('C006', 'Loading Bay Foxtrot',    'Zone B – Floor 3', 'OFF',  0.0, 31.7, TRUE,  '2026-02-28'),
  ('C007', 'Output Line Golf',       'Zone C – Floor 1', 'ON',  47.3, 71.4, FALSE, '2026-04-22'),
  ('C008', 'Inspection Belt Hotel',  'Zone D – Floor 1', 'ON',  33.8, 65.6, FALSE, '2026-04-30');

INSERT INTO faults (conveyor_id, fault_type, severity, status, description, reported_date) VALUES
  ('C002', 'Overheating',     'High',     'Open',        'Temperature exceeded safe operating threshold of 80°C.', '2026-05-10'),
  ('C006', 'Motor Failure',   'Critical', 'In Progress', 'Main drive motor not responding to control signals.',    '2026-05-08'),
  ('C001', 'Belt Slippage',   'Medium',   'Resolved',    'Belt misalignment causing speed loss at high load.',    '2026-04-25'),
  ('C004', 'Speed Deviation', 'Low',      'Resolved',    'Speed sensor calibration drift.',                       '2026-04-20'),
  ('C005', 'Vibration Anomaly','Medium',  'Open',        'Unusual vibration at main bearing points.',             '2026-05-12');

UPDATE faults SET resolved_date = '2026-04-26' WHERE conveyor_id = 'C001' AND fault_type = 'Belt Slippage';
UPDATE faults SET resolved_date = '2026-04-21' WHERE conveyor_id = 'C004' AND fault_type = 'Speed Deviation';

INSERT INTO maintenance_logs (conveyor_id, technician_name, maintenance_date, type, status, remarks) VALUES
  ('C001', 'Robert Kim',   '2026-04-15', 'Preventive', 'Completed',   'Replaced worn belt rollers, lubricated all bearings.'),
  ('C003', 'Lisa Torres',  '2026-04-28', 'Preventive', 'Completed',   'Full system inspection, cleaning, calibration.'),
  ('C006', 'Mike Johnson', '2026-05-08', 'Corrective', 'In Progress', 'Motor replacement in progress. Parts ordered.'),
  ('C002', 'Emma Davis',   '2026-05-16', 'Corrective', 'Scheduled',   'Cooling system overhaul to fix recurring overheating.'),
  ('C004', 'Robert Kim',   '2026-04-10', 'Corrective', 'Completed',   'Speed sensor recalibration and firmware update.'),
  ('C007', 'Lisa Torres',  '2026-04-22', 'Preventive', 'Completed',   'Routine quarterly inspection — all systems nominal.'),
  ('C008', 'Mike Johnson', '2026-04-30', 'Preventive', 'Completed',   'Belt tension adjustment, roller replacement, oil change.');
