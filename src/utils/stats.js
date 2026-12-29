import { SHIFTS, BANKS, shiftOf } from '../data/mockData';
import { BULAN, pad } from './period';
export const isOut = (t) => t.from === 'BSB';
const blank = () => ({ total: 0, in: 0, out: 0, nominal: 0, inNom: 0, outNom: 0 });
function add(a, t) {
  const k = isOut(t) ? 'out' : 'in';
  a.total++; a[k]++; a.nominal += t.amount; a[k + 'Nom'] += t.amount;
}
export function summarize(rows) {
  const all = blank();
  const shifts = SHIFTS.map((s) => ({ ...s, ...blank() }));
  const banks = BANKS.map((bank) => ({ bank, ...blank() }));
  rows.forEach((t) => {
    add(all, t);
    add(shifts[shiftOf(+t.waktu.slice(0, 2))], t);
    const b = banks[BANKS.indexOf(isOut(t) ? t.to : t.from)];
    if (b) add(b, t);
  });
  return { ...all, shifts, banks };
}
export function trend(rows, { mode, date }) {
  const [y, m] = date.split('-').map(Number);
  const labels = mode === 'Harian' ? Array.from({ length: 24 }, (_, i) => pad(i))
    : mode === 'Bulanan' ? Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => pad(i + 1))
    : BULAN.map((b) => b.slice(0, 3));
  const out = labels.map((label) => ({ label, v: 0 }));
  rows.forEach((t) => {
    const i = mode === 'Harian' ? +t.waktu.slice(0, 2) : mode === 'Bulanan' ? +t.date.slice(8) - 1 : +t.date.slice(5, 7) - 1;
    out[i].v++;
  });
  return out;
}
