import express from 'express';
import { pool } from './db.js';
import { config } from './config.js';
import { buildWhere, BadRequest } from './filters.js';

export const app = express();
app.disable('x-powered-by');
const LIST = 'ref_number AS id, txn_date AS date, txn_time AS waktu, sender_bank AS `from`, receiver_bank AS `to`, amount, direction';
const route = (fn) => (req, res, next) => fn(req, res).catch(next);
const clean = (r) => ({ ...r, amount: Number(r.amount) });

app.get('/api/periods', route(async (req, res) => {
  const [[p]] = await pool.query('SELECT MIN(txn_date) AS first, MAX(txn_date) AS latest FROM transactions');
  const [banks] = await pool.query('SELECT DISTINCT other_bank AS code FROM transactions');
  res.json({ ...p, bsb: config.bsb, banks: banks.map((b) => b.code) });
}));

// Dipakai Dashboard, Analisis Antarbank, dan Shift. bucket = jam, tanggal, atau bulan.
app.get('/api/summary', route(async (req, res) => {
  const bucket = { jam: 'HOUR(txn_time)', tanggal: 'DAY(txn_date)', bulan: 'MONTH(txn_date)' }[req.query.bucket || 'jam'];
  if (!bucket) throw new BadRequest('Bucket tidak valid');
  const w = buildWhere(req.query);
  const [rows] = await pool.query(
    `SELECT ${bucket} AS b, HOUR(txn_time) AS h, direction AS d, other_bank AS bank, COUNT(*) AS n, SUM(amount) AS amt
     FROM transactions WHERE ${w.sql} GROUP BY b, h, d, bank`, w.args);
  res.json(rows.map((r) => ({ ...r, amt: Number(r.amt) })));
}));

app.get('/api/transactions', route(async (req, res) => {
  const w = buildWhere(req.query);
  const size = [10, 20, 50].includes(+req.query.size) ? +req.query.size : 10;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [[total]] = await pool.query(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amt FROM transactions WHERE ${w.sql}`, w.args);
  const [rows] = await pool.query(`SELECT ${LIST} FROM transactions WHERE ${w.sql} ORDER BY txn_date, txn_time, id LIMIT ? OFFSET ?`, [...w.args, size, (page - 1) * size]);
  res.json({ total: total.n, nominal: Number(total.amt), rows: rows.map(clean) });
}));

app.get('/api/transactions/export', route(async (req, res) => {
  const w = buildWhere(req.query);
  const db = await pool.getConnection();
  res.attachment('transaksi-bifast.csv').type('text/csv');
  res.write('ID;Waktu;Asal;Tujuan;Nominal\n');
  // Cegah formula injection saat CSV dibuka di spreadsheet.
  const safe = (v) => String(v).replace(/^([=+\-@\t\r])/, "'$1").replace(/[;\n\r]/g, ' ');
  const stream = db.connection.query(`SELECT ${LIST} FROM transactions WHERE ${w.sql} ORDER BY txn_date, txn_time, id`, w.args).stream();
  res.on('close', () => { if (!res.writableFinished) db.destroy(); });
  try {
    for await (const r of stream) {
      if (!res.write([r.id, `${r.date} ${r.waktu}`, r.from, r.to, r.amount].map(safe).join(';') + '\n')) {
        await new Promise((ok) => { res.once('drain', ok); res.once('close', ok); });
      }
      if (res.destroyed) return;
    }
    res.end();
    db.release();
  } catch (error) {
    console.error('Export gagal:', error.code);
    db.destroy();
    res.destroy();
  }
}));

// Nama, rekening, deskripsi, dan raw_payload sengaja tidak dikirim.
app.get('/api/transactions/:id', route(async (req, res) => {
  const [[row]] = await pool.query(`SELECT ${LIST}, status FROM transactions WHERE ref_number = ?`, [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Transaksi tidak ditemukan' });
  res.json(clean(row));
}));

app.use((error, req, res, next) => {
  const bad = error instanceof BadRequest;
  if (!bad) console.error(req.path, error.code || error.name);
  res.status(bad ? 400 : 500).json({ error: bad ? error.message : 'Server atau database bermasalah' });
});