import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

let pool;

// Prefer a single DATABASE_URL (e.g. from Supabase) if provided.
if (process.env.DATABASE_URL) {
  // By default, require valid SSL certificates. To allow self-signed
  // certificates (not recommended for production), set
  // DB_SSL_REJECT_UNAUTHORIZED=false in your .env — this will keep SSL
  // but skip certificate verification.
  const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED === 'false' ? false : true;
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized },
    max: parseInt(process.env.PG_MAX_CLIENTS || '10'),
    idleTimeoutMillis: parseInt(process.env.PG_IDLE_TIMEOUT || '30000'),
    connectionTimeoutMillis: parseInt(process.env.PG_CONN_TIMEOUT || '2000'),
  });
} else {
  pool = new Pool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME     || 'smart_conveyor_db',
    user:     process.env.DB_USER     || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
}

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

export const query = (text, params) => pool.query(text, params);

export const getClient = () => pool.connect();

export default pool;
