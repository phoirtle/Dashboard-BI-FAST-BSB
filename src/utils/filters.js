import { range } from './period';
export const baseFilters = { dari: '', sampai: '', shift: 'Semua Shift', arah: 'Semua', from: 'Semua Bank', to: 'Semua Bank' };
const jamValid = /^([01]\d|2[0-3]):[0-5]\d$/;
// Terima 8.00, 08.00, atau 08:00.
export const normalJam = (v) => v.trim().replace('.', ':').replace(/^(\d):/, '0$1:');
export function timeError({ dari, sampai }) {
  if (!dari && !sampai) return '';
  if (!dari || !sampai) return 'Isi Jam Awal dan Jam Akhir, atau kosongkan keduanya.';
  return [dari, sampai].every((v) => jamValid.test(normalJam(v))) ? '' : 'Gunakan format 24 jam, misalnya 08.00.';
}
// Parameter query yang sama untuk ringkasan, daftar, dan CSV.
export function toQuery(period, f = baseFilters, extra = {}) {
  const [start, end] = range(period);
  const p = { start, end, ...extra };
  if (f.dari) Object.assign(p, { dari: normalJam(f.dari), sampai: normalJam(f.sampai) });
  if (f.shift !== 'Semua Shift') p.shift = f.shift.slice(-1);
  if (f.arah !== 'Semua') p.arah = f.arah === 'Outgoing' ? 'out' : 'in';
  if (f.from !== 'Semua Bank') p.from = f.from;
  if (f.to !== 'Semua Bank') p.to = f.to;
  return new URLSearchParams(p).toString();
}