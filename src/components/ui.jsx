import { useEffect, useState } from "react";
export const num = (n) => Math.round(n).toLocaleString("id-ID");
export const miliar = (n) =>
  `Rp${(n / 1e9).toFixed(2).replace(".", ",")} Miliar`;
export function useData(fn) {
  const [d, set] = useState(null);
  useEffect(() => {
    fn().then(set);
  }, [fn]);
  return d;
}
const JAM = [...Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0") + ":00"), "23:59"];

export function TimeRange({ from, to, onChange }) {
  const pilih = (key, value, kosong) => (
    <select aria-label={kosong} className="input !px-2" value={value} onChange={(e) => onChange({ [key]: e.target.value })}>
      <option value="">{kosong}</option>
      {JAM.map((j) => <option key={j}>{j}</option>)}
    </select>
  );
  return (
    <fieldset className="text-sm font-bold min-w-0">
      <legend>Rentang Jam</legend>
      <div className="flex items-center gap-1">
        {pilih("dari", from, "Jam awal")}
        <span>–</span>
        {pilih("sampai", to, "Jam akhir")}
      </div>
    </fieldset>
  );
}
export function Stat({ icon: I, label, value, unit, bg = "bg-brand" }) {
  return (
    <div className="card flex items-center gap-4">
      <span className={`${bg} text-white rounded-xl p-3`}>
        <I size={30} />
      </span>
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-3xl font-extrabold">{value}</p>
        {unit && <p className="text-sm">{unit}</p>}
      </div>
    </div>
  );
}
export function Card({ icon: I, title, children, className = "" }) {
  return (
    <section className={"card " + className}>
      <h2 className="flex items-center gap-3 text-lg font-bold mb-3">
        <I className="text-brand" />
        {title}
      </h2>
      {children}
    </section>
  );
}
export function Table({ head, rows, total }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-center whitespace-nowrap">
        <thead className="bg-[#103a7c] text-white">
          <tr>
            {head.map((h) => (
              <th key={h} className="p-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-blue-100">
              {r.map((c, j) => (
                <td key={j} className="px-2 py-1.5">
                  {c}
                </td>
              ))}
            </tr>
          ))}
          {total && (
            <tr className="bg-blue-100 font-extrabold text-base">
              {total.map((c, j) => (
                <td key={j} className="p-2">
                  {c}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
export function Select({ label, value, onChange, options }) {
  return (
    <label className="text-sm font-bold">
      {label}
      <select
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
