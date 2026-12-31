// Satu parser dan validasi untuk initial import dan (tahap 2) upload manual.
import XLSX from '@e965/xlsx';
import { createHash } from 'node:crypto';

const REF = /^\d{8}[A-Z0-9]{10,}$/;
const AMOUNT = /^\d{1,3}(\.\d{3})*,\d{2}$/;
const p2 = (n) => String(n).padStart(2, '0');

// Excel pada file sumber membaca dd/mm sebagai mm/dd untuk tanggal 1-12,
// sehingga nilai serial harus ditukar kembali. Tanggal 13+ tetap berupa teks.
export function parseDate(v) {
  let y, m, d, time;
  if (typeof v === 'number') {
    const t = new Date(Math.round((v - 25569) * 86400) * 1000);
    [y, d, m] = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
    if (d > 12 || m > 12) return null;
    time = t.toISOString().slice(11, 19);
  } else {
    const x = /^(\d\d)\/(\d\d)\/(\d{4}) ([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/.exec(String(v).trim());
    if (!x) return null;
    [d, m, y, time] = [+x[1], +x[2], +x[3], `${x[4]}:${x[5]}:${x[6]}`];
  }
  const check = new Date(Date.UTC(y, m - 1, d));
  return check.getUTCMonth() === m - 1 && check.getUTCDate() === d ? { date: `${y}-${p2(m)}-${p2(d)}`, time } : null;
}
export const parseAmount = (v) => (AMOUNT.test(String(v)) ? String(v).replaceAll('.', '').replace(',', '.') : null);
const text = (v) => (v === null || v === undefined ? null : String(v));

export function parseRow(v, { bsb, fileDate }) {
  const errors = [];
  const started = parseDate(v[10]), done = parseDate(v[11]), amount = parseAmount(v[8]);
  if (!REF.test(String(v[0]))) errors.push('Ref. Number tidak valid');
  if (!started) errors.push('Tanggal mulai tidak valid');
  if (started && fileDate && started.date !== fileDate) errors.push('Tanggal tidak sama dengan tanggal pada nama file');
  if (!amount) errors.push('Nominal tidak valid');
  if (!v[2] || !v[5]) errors.push('Kode bank kosong');
  if (!v[13]) errors.push('Status kosong');
  const out = v[2] === bsb, inc = v[5] === bsb;
  if (out === inc) errors.push('Arah tidak dapat ditentukan terhadap BSB');
  if (errors.length) return { errors };
  const row = {
    ref_number: String(v[0]), service_type: text(v[1]),
    sender_bank: text(v[2]), sender_name: text(v[3]), sender_account: text(v[4]),
    receiver_bank: text(v[5]), receiver_name: text(v[6]), receiver_account: text(v[7]),
    amount, purpose: text(v[9]), txn_date: started.date, txn_time: started.time,
    completed_at: done ? `${done.date} ${done.time}` : null,
    description: text(v[12]), status: text(v[13]), status_reason: text(v[14]), additional_info: text(v[15]),
    direction: out ? 'out' : 'in', other_bank: String(out ? v[5] : v[2]),
  };
  row.row_hash = createHash('sha256').update(JSON.stringify(Object.values(row))).digest('hex');
  return { row };
}

export function parseWorkbook(buffer, options) {
  const book = XLSX.read(buffer, { type: 'buffer', cellFormula: false, cellHTML: false, cellStyles: false });
  const rows = [], errors = [];
  for (const sheet of book.SheetNames) {
    const cells = XLSX.utils.sheet_to_json(book.Sheets[sheet], { header: 1, raw: true, defval: '', blankrows: true });
    cells.forEach((v, i) => {
      const first = String(v[0] ?? '');
      // Baris kosong dan dua baris header bukan transaksi.
      if (v.every((c) => c === '') || first === 'Ref. Number' || (i < 2 && first === '')) return;
      const r = parseRow(v.slice(0, 16), options);
      if (r.row) rows.push({ ...r.row, raw_payload: JSON.stringify(v), sheet_name: sheet, row_no: i + 1 });
      else errors.push({ sheet, row: i + 1, reasons: r.errors });
    });
  }
  return { rows, errors };
}