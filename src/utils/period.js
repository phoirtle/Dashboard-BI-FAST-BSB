// Semua tanggal berupa string 'YYYY-MM-DD' (WIB), tanpa konversi zona waktu.
export const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
export const pad = (n) => String(n).padStart(2, '0');
export const iso = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.toISOString().slice(0, 10); };
// [awal, akhir): awal inklusif, akhir eksklusif.
export function range({ mode, date }) {
  const [y, m, d] = date.split('-').map(Number);
  if (mode === 'Tahunan') return [iso(y, 1, 1), iso(y + 1, 1, 1)];
  if (mode === 'Bulanan') return [iso(y, m, 1), iso(y, m + 1, 1)];
  return [date, iso(y, m, d + 1)];
}
export const inPeriod = (rows, period) => { const [a, b] = range(period); return rows.filter((t) => t.date >= a && t.date < b); };
export function periodLabel({ mode, date }) {
  const [y, m, d] = date.split('-').map(Number);
  if (mode === 'Tahunan') return String(y);
  return (mode === 'Harian' ? d + ' ' : '') + BULAN[m - 1] + ' ' + y;
}