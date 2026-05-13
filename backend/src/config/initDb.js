import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import pool from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

async function initDb() {
  const schemaPath = path.join(__dirname, '../../database/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  const client = await pool.connect();
  try {
    await client.query(sql);
    console.log('✅  Database initialized successfully');
  } finally {
    client.release();
    await pool.end();
  }
}

initDb().catch((err) => {
  console.error('❌  Database initialization failed:', err);
  process.exit(1);
});

