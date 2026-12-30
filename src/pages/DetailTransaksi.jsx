import { useEffect, useRef } from "react";
import { X, Landmark, ArrowRight } from "lucide-react";
import { num, formatDate } from "../components/ui";
const full = {
  BSB: "Bank Sumsel Babel",
  BRI: "Bank Rakyat Indonesia",
  BCA: "Bank Central Asia",
  BNI: "Bank Negara Indonesia",
  BSI: "Bank Syariah Indonesia",
  Mandiri: "Bank Mandiri",
};
export default function Detail({ t, onClose }) {
  const box = useRef(null);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const items = box.current.querySelectorAll("button");
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [onClose]);
  const info = [
    ["Tanggal", formatDate(t.date)],
    ["Waktu", t.waktu + " WIB"],
    ["Arah transaksi", t.from === "BSB" ? "Outgoing" : "Incoming"],
    ["Metode", "BI-FAST"],
    ["Nomor referensi", t.ref],
  ];
  return (
    <div className="fixed inset-0 z-20 !mt-0 bg-navy/45 grid place-items-center p-4" onClick={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="detail-title"
        className="bg-white rounded-[20px] shadow-xl w-full max-w-md p-6 space-y-5 max-h-[calc(100vh-2rem)] overflow-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <div className="mr-auto">
            <h2 id="detail-title" className="text-lg font-semibold">Detail Transaksi</h2>
            <p className="text-[13px] text-slate-500">{t.id}</p>
          </div>
          <button autoFocus aria-label="Tutup detail" onClick={onClose} className="btn !h-9 !px-2"><X size={18} /></button>
        </div>
        <div className="text-center">
          <p className="text-[13px] text-slate-500">Nominal transaksi</p>
          <p className="leading-normal text-[32px] font-bold text-navy">Rp{num(t.amount)}</p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-3 text-center">
          {[t.from, t.to].map((c, i) => (
            <div key={i} className="contents">
              {i > 0 && <ArrowRight aria-label="ke" className="text-slate-400 self-center" />}
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-4 flex flex-col items-center gap-1 break-words">
                <Landmark size={24} className="text-brand mb-1" />
                <p className="text-base font-semibold">{c}</p>
                <p className="text-xs text-slate-500">{full[c] || c}</p>
              </div>
            </div>
          ))}
        </div>
        <dl>
          {info.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-slate-100 py-2">
              <dt className="text-slate-500">{k}</dt>
              <dd className="font-medium text-right break-all">{v}</dd>
            </div>
          ))}
        </dl>
        <button className="btn w-full" onClick={onClose}>Tutup</button>
      </div>
    </div>
  );
}