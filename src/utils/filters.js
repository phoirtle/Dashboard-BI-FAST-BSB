import { shiftOf } from '../data/mockData';
import { inPeriod } from './period';
import { isOut } from './stats';
export const baseFilters = { dari: '', sampai: '', shift: 'Semua Shift', arah: 'Semua', from: 'Semua Bank', to: 'Semua Bank' };
const jamValid = /^([01]\d|2[0-3]):[0-5]\d$/;
// Terima 8.00, 08.00, atau 08:00.
export const normalJam = (v) => v.trim().replace('.', ':').replace(/^(\d):/, '0$1:');
export function timeError({ dari, sampai }) {
  if (!dari && !sampai) return '';
  if (!dari || !sampai) return 'Isi Jam Awal dan Jam Akhir, atau kosongkan keduanya.';
  return [dari, sampai].every((v) => jamValid.test(normalJam(v))) ? '' : 'Gunakan format 24 jam, misalnya 08.00.';
}
export function applyFilters(rows, period, f) {
  const a = f.dari && normalJam(f.dari), b = f.sampai && normalJam(f.sampai);
  return inPeriod(rows, period).filter((t) => {
    const w = t.waktu.slice(0, 5); // menit akhir ikut seluruhnya
    if (a && !(a <= b ? w >= a && w <= b : w >= a || w <= b)) return false;
    if (f.shift !== 'Semua Shift' && f.shift !== 'Shift ' + (shiftOf(+w.slice(0, 2)) + 1)) return false;
    if (f.from !== 'Semua Bank' && f.from !== t.from) return false;
    if (f.to !== 'Semua Bank' && f.to !== t.to) return false;
    return f.arah === 'Semua' || f.arah === (isOut(t) ? 'Outgoing' : 'Incoming');
  });
}