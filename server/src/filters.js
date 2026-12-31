// Definisi filter tunggal untuk ringkasan, daftar, dan CSV. Semua nilai lewat parameter SQL.
import { config } from './config.js';
const DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^([01]\d|2[0-3]):[0-5]\d$/, BANK = /^[A-Z0-9]{8,11}$/;
const SHIFT = { 1: ['07:00:00', '14:59:59'], 2: ['15:00:00', '22:59:59'], 3: ['23:00:00', '06:59:59'] };
export class BadRequest extends Error {}
const must = (ok, msg) => { if (!ok) throw new BadRequest(msg); };

export function buildWhere(q) {
  const where = [], args = [];
  const add = (sql, ...v) => { where.push(sql); args.push(...v); };
  const range = (a, b) => add(a <= b ? 'txn_time BETWEEN ? AND ?' : '(txn_time >= ? OR txn_time <= ?)', a, b);
  must(DATE.test(q.start) && DATE.test(q.end), 'Periode tidak valid');
  if (config.status) add('status = ?', config.status);
  add('txn_date >= ? AND txn_date < ?', q.start, q.end);
  if (q.dari || q.sampai) {
    must(TIME.test(q.dari) && TIME.test(q.sampai), 'Jam tidak valid');
    range(q.dari + ':00', q.sampai + ':59');
  }
  if (q.shift) { must(SHIFT[q.shift], 'Shift tidak valid'); range(...SHIFT[q.shift]); }
  if (q.arah) { must(['in', 'out'].includes(q.arah), 'Arah tidak valid'); add('direction = ?', q.arah); }
  for (const [key, col] of [['from', 'sender_bank'], ['to', 'receiver_bank']]) {
    if (q[key]) { must(BANK.test(q[key]), 'Kode bank tidak valid'); add(`${col} = ?`, q[key]); }
  }
  if (q.q) { must(typeof q.q === 'string' && q.q.length <= 64, 'Pencarian tidak valid'); add('ref_number LIKE ?', `%${q.q.replace(/[\\%_]/g, '\\$&')}%`); }
  return { sql: where.join(' AND '), args };
}