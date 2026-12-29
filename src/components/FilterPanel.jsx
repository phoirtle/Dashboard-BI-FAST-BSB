// Panel filter bersama: draft vs aktif, validasi, Reset dan Terapkan.
import { AlertCircle } from 'lucide-react';
import { normalJam, timeError } from '../utils/filters';
export default function FilterPanel({ children, draft, applied, onApply, onReset }) {
  const key = (v) => JSON.stringify([v.period.mode, v.period.date, ...['dari', 'sampai'].map((k) => normalJam(v.filters[k])), v.filters.shift, v.filters.arah, v.filters.from, v.filters.to]);
  const dirty = key(draft) !== key(applied);
  const error = timeError(draft.filters);
  return (
    <form className="card !p-4" onSubmit={(e) => { e.preventDefault(); if (!error) onApply(); }}>
      <div className="flex flex-wrap items-end gap-3">
        {children}
        <div className="flex gap-2 ml-auto">
          <button type="button" className="btn" onClick={onReset}>Reset</button>
          <button type="submit" className="btn-fill">Terapkan</button>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
      {!error && dirty && <p role="status" className="mt-3 flex items-center gap-1.5 text-xs text-amber-700"><AlertCircle size={14} />Perubahan filter belum diterapkan.</p>}
    </form>
  );
}