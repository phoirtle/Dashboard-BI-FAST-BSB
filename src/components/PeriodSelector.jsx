import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { BULAN, iso, periodLabel } from '../utils/period';

export default function PeriodSelector({ value, onChange, compact }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(value.date);
  const box = useRef(null);
  const [y, m] = view.split('-').map(Number);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const monthly = value.mode === 'Bulanan';
  const pick = (date) => { onChange({ ...value, date }); setOpen(false); };
  const move = (n) => setView(monthly ? iso(y + n, m, 1) : iso(y, m + n, 1));
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7; // mulai Senin
  const cell = (active) => `h-9 rounded-lg text-[13px] font-medium ${active ? 'bg-brand text-white' : 'text-ink hover:bg-blue-50'}`;
  return (
    <div className="field">
      {!compact && 'Periode'}
      <div className="flex gap-2">
        <select aria-label="Jenis periode" className="input !w-28 shrink-0" value={value.mode} onChange={(e) => { setOpen(false); onChange({ ...value, mode: e.target.value }); }}>
          {['Tahunan', 'Bulanan', 'Harian'].map((o) => <option key={o}>{o}</option>)}
        </select>
        {value.mode === 'Tahunan' ? (
          <select aria-label="Tahun" className="input !w-44" value={value.date.slice(0, 4)}
            onChange={(e) => onChange({ ...value, date: e.target.value + value.date.slice(4).replace('02-29', '02-28') })}>
            {Array.from({ length: 7 }, (_, i) => 2022 + i).map((t) => <option key={t}>{t}</option>)}
          </select>
        ) : (
          <div ref={box} className="relative">
            <button type="button" aria-label="Pilih periode" aria-expanded={open} className="input !w-52 flex items-center justify-between gap-2 whitespace-nowrap"              onClick={() => { setView(value.date); setOpen(!open); }}>
              {periodLabel(value)}<CalendarDays size={16} />
            </button>
            {open && (
              <div role="dialog" aria-label="Kalender" className="absolute left-0 sm:left-auto sm:right-0 top-11 z-20 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg font-normal">
                <div className="flex items-center justify-between mb-2">
                  <button type="button" aria-label="Sebelumnya" className="btn !h-8 !px-2" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
                  <b className="text-sm text-ink">{monthly ? y : BULAN[m - 1] + ' ' + y}</b>
                  <button type="button" aria-label="Berikutnya" className="btn !h-8 !px-2" onClick={() => move(1)}><ChevronRight size={16} /></button>
                </div>
                {monthly ? (
                  <div className="grid grid-cols-3 gap-1">
                    {BULAN.map((b, i) => <button type="button" key={b} className={cell(value.date.slice(0, 7) === iso(y, i + 1, 1).slice(0, 7))} onClick={() => pick(iso(y, i + 1, 1))}>{b.slice(0, 3)}</button>)}
                  </div>
                ) : (
                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].map((h) => <span key={h} className="text-[11px] text-slate-500">{h}</span>)}
                    {Array.from({ length: offset }, (_, i) => <span key={'x' + i} />)}
                    {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => {
                      const d = iso(y, m, i + 1);
                      return <button type="button" key={d} aria-label={periodLabel({ mode: 'Harian', date: d })} className={cell(d === value.date)} onClick={() => pick(d)}>{i + 1}</button>;
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
