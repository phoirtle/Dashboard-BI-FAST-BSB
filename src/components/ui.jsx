import { useEffect, useState } from "react";
export const num = (n) => Math.round(n).toLocaleString("id-ID");
export const miliar = (n) =>
  `Rp${(n / 1e9).toFixed(2).replace(".", ",")} Miliar`;
import { transactions } from "../data/mockData";
// Default: Harian pada tanggal transaksi terbaru di dataset.
export const DEFAULT_PERIOD = { mode: "Harian", date: transactions.reduce((a, t) => (t.date > a ? t.date : a), "") };
export const formatDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
export const rupiah = (n) => (n >= 1e9 ? miliar(n) : "Rp" + num(n));
export const Empty = ({ text = "Tidak ada transaksi pada periode ini." }) => <p className="text-center text-slate-500 py-16">{text}</p>;
export function useData(fn) {
  const [d, set] = useState(null),
    [error, setError] = useState(null);
  useEffect(() => {
    fn().then(set).catch(setError);
  }, [fn]);
  if (error) throw error;
  return d;
}

export const Loading = () => <p role="status" className="card text-center text-slate-500 py-16">Memuat data…</p>;
export function TimeRange({ from, to, onChange }) {
  const input = (key, label, value, hint) => (
    <label className="field">
      {label}
      <input className="input !w-28" inputMode="decimal" maxLength={5} placeholder={hint} value={value} onChange={(e) => onChange({ [key]: e.target.value })} />
    </label>
  );
  return <div className="flex gap-2">{input("dari", "Jam Awal", from, "00.00")}{input("sampai", "Jam Akhir", to, "23.59")}</div>
}
const tones = {
  blue: "bg-blue-50 text-brand",
  teal: "bg-teal/10 text-teal",
  violet: "bg-violet/10 text-violet",
  navy: "bg-slate-100 text-navy",
};
export function Stat({ icon: I, label, value, unit, tone = "blue" }) {
  return (
    <div className="card flex items-center gap-4">
      <span className={`${tones[tone]} rounded-xl p-3 shrink-0`}><I size={24} /></span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <p className="text-[26px] leading-tight font-bold whitespace-nowrap">{value}</p>
        {unit && <p className="text-xs text-slate-500">{unit}</p>}
      </div>
    </div>
  );
}
export function Card({ icon: I, title, note, children, className = "" }) {
  return (
    <section className={"card " + className}>
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <I size={18} className="text-brand" />
        {title}
      </h2>
      {note && <p className="text-xs text-slate-500 mt-1">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
export function Table({ head, rows, total, right = [] }) {
  const align = (j) => (right.includes(j) ? "text-right" : "text-left");
  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap">
        <thead className="bg-slate-50 text-xs text-slate-600">
          <tr>{head.map((h, j) => <th key={h} scope="col" className={`px-3 py-3 font-semibold border-y border-slate-200 ${align(j)}`}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-100 transition-colors hover:bg-blue-50/60">
              {r.map((c, j) => <td key={j} className={`px-3 py-2.5 ${align(j)}`}>{c}</td>)}
            </tr>
          ))}
          {total && (
            <tr className="bg-blue-50 font-bold text-navy">
              {total.map((c, j) => <td key={j} className={`px-3 py-3 ${align(j)}`}>{c}</td>)}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
export function Select({ label, value, onChange, options }) {
  return (
    <label className="field w-40">
      {label}
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
