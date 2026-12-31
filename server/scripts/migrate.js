import { readFile } from 'node:fs/promises';
import { pool } from '../src/db.js';
const sql = await readFile(new URL('../migrations/001_init.sql', import.meta.url), 'utf8');
for (const s of sql.split(/;\s*\n/).filter((x) => x.trim())) await pool.query(s);
console.log('Migration selesai.');
await pool.end();