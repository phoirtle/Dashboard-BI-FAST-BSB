// npm run import -- <folder> [--dry-run] [--from=2026-11-01] [--until=2026-11-21]  (until eksklusif)
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pool } from '../src/db.js';
import { config } from '../src/config.js';
import { parseWorkbook } from '../src/parser.js';

const args = process.argv.slice(2);
const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const dir = args.find((a) => !a.startsWith('--'));
const dry = args.includes('--dry-run');
const from = opt('from', '2026-11-01'), until = opt('until', '2026-11-21');
if (!dir) throw new Error('Sebutkan folder berisi file Excel.');

const files = (await readdir(dir)).filter((f) => /\.xlsx?$/i.test(f)).sort();
const COLS = ['ref_number','service_type','sender_bank','sender_name','sender_account','receiver_bank','receiver_name','receiver_account','amount','purpose','txn_date','txn_time','completed_at','description','status','status_reason','additional_info','direction','other_bank','row_hash','raw_payload','sheet_name','row_no'];
const db = await pool.getConnection();
const total = { inserted: 0, skipped: 0, amount: 0n };
try {
  if (!dry) await db.beginTransaction(); // satu transaksi: semua masuk atau tidak sama sekali
  for (const file of files) {
    const m = /(\d\d)-(\d\d)-(\d{4})/.exec(file);
    const fileDate = m ? `${m[3]}-${m[2]}-${m[1]}` : null;
    if (fileDate && (fileDate < from || fileDate >= until)) continue;
    const buffer = await readFile(path.join(dir, file));
    const { rows, errors } = parseWorkbook(buffer, { bsb: config.bsb, fileDate });
    if (errors.length) throw new Error(`${file}: ${errors.length} baris tidak valid. Contoh baris ${errors[0].row}: ${errors[0].reasons.join(', ')}`);
    if (new Set(rows.map((r) => r.ref_number)).size !== rows.length) throw new Error(`${file}: ada Ref. Number ganda di dalam file`);
    const use = rows.filter((r) => r.txn_date >= from && r.txn_date < until);
    const sum = use.reduce((a, r) => a + BigInt(r.amount.replace('.', '')), 0n);
    let inserted = 0, skipped = 0;
    if (!dry) {
      const [b] = await db.query('INSERT INTO import_batches (file_name,checksum,total_rows,inserted_rows,skipped_rows,outside_range_rows) VALUES (?,?,?,0,0,?)',
        [file.slice(0, 255), createHash('sha256').update(buffer).digest('hex'), rows.length, rows.length - use.length]);
      for (let i = 0; i < use.length; i += 1000) {
        const part = use.slice(i, i + 1000);
        const [found] = await db.query('SELECT ref_number,row_hash FROM transactions WHERE ref_number IN (?)', [part.map((r) => r.ref_number)]);
        const old = new Map(found.map((r) => [r.ref_number, r.row_hash]));
        const fresh = part.filter((r) => {
          if (!old.has(r.ref_number)) return true;
          if (old.get(r.ref_number) !== r.row_hash) throw new Error(`${file} baris ${r.row_no}: konflik, Ref. Number sudah ada dengan isi berbeda`);
          skipped++;
          return false;
        });
        if (fresh.length) await db.query(`INSERT INTO transactions (${COLS},batch_id) VALUES ?`, [fresh.map((r) => [...COLS.map((c) => r[c]), b.insertId])]);
        inserted += fresh.length;
      }
      await db.query('UPDATE import_batches SET inserted_rows=?, skipped_rows=? WHERE id=?', [inserted, skipped, b.insertId]);
    }
    total.inserted += dry ? use.length : inserted;
    total.skipped += skipped;
    total.amount += sum;
    console.log(`${fileDate ?? file}  record=${use.length}  nominal=${Number(sum) / 100}  baru=${inserted}  dilewati=${skipped}`);
  }
  if (!dry) await db.commit();
  console.log(`${dry ? 'DRY-RUN (database tidak diubah)' : 'SELESAI'}: ${total.inserted} record, ${total.skipped} dilewati, nominal Rp${Number(total.amount) / 100}`);
} catch (error) {
  if (!dry) await db.rollback();
  console.error(`GAGAL, tidak ada data yang disimpan. ${error.message}`);
  process.exitCode = 1;
} finally {
  db.release();
  await pool.end();
}