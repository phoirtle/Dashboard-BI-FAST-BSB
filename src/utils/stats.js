// Mengolah hasil GET /api/summary: { b: bucket, h: jam, d: 'in'|'out', bank, n: jumlah, amt: nominal }.
import { SHIFTS, shiftOf } from './shifts';
import { BULAN, pad } from './period';
const blank = () => ({ total: 0, in: 0, out: 0, nominal: 0, inNom: 0, outNom: 0 });
function add(a, c) {
  a.total += c.n; a[c.d] += c.n; a.nominal += c.amt; a[c.d + 'Nom'] += c.amt;
}
export function summarize(cells) {
  const all = blank();
  const shifts = SHIFTS.map((s) => ({ ...s, ...blank() }));
  const banks = new Map();
  cells.forEach((c) => {
    add(all, c);
    add(shifts[shiftOf(c.h)], c);
    if (!banks.has(c.bank)) banks.set(c.bank, { bank: c.bank, ...blank() });
    add(banks.get(c.bank), c);
  });
  return { ...all, shifts, banks: [...banks.values()] };
}
export function trend(cells, { mode, date }) {
  const [y, m] = date.split('-').map(Number);
  const start = mode === 'Harian' ? 0 : 1;
  const labels = mode === 'Harian' ? Array.from({ length: 24 }, (_, i) => pad(i))
    : mode === 'Bulanan' ? Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => pad(i + 1))
    : BULAN.map((b) => b.slice(0, 3));
  const out = labels.map((label) => ({ label, v: 0 }));
  cells.forEach((c) => { out[c.b - start].v += c.n; });
  return out;
}
export const bucketOf = { Harian: 'jam', Bulanan: 'tanggal', Tahunan: 'bulan' };