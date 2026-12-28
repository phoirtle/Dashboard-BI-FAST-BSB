import { useEffect } from "react";
import { X, FileText, Landmark, ArrowRight, Database } from "lucide-react";
import { num } from "../components/ui";
const full = {
  BSB: "Bank Sumsel Babel",
  BRI: "Bank Rakyat Indonesia",
  BCA: "Bank Central Asia",
  BNI: "Bank Negara Indonesia",
  Mandiri: "Bank Mandiri",
};
export default function Detail({ t, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  const info = [
    ["Tanggal Transaksi", "22 Desember 2026"],
    ["Waktu Transaksi", t.waktu + " WIB"],
    ["Arah Transaksi", t.from === "BSB" ? "Outgoing" : "Incoming"],
    ["Metode Transaksi", "BI-FAST"],
    ["Nomor Referensi", t.ref],
    ["Kode Respon", t.code],
    ["Status", t.status],
  ];
  return (
    <div
      className="fixed inset-0 z-20 bg-navy/40 grid place-items-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-xl w-full max-w-md p-5 space-y-3 max-h-full overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <FileText className="text-brand" />
          <h2 className="text-xl font-extrabold mr-auto">Detail Transaksi</h2>
          <button autoFocus aria-label="Tutup" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 bg-blue-50 rounded-lg p-3 text-sm">
          <div>
            ID Transaksi<p className="text-lg font-extrabold">{t.id}</p>
          </div>
          <div className="bg-blue-100 rounded-md p-2 flex gap-2 items-center">
            <Database className="text-brand" />
            <div>
              Nominal Transaksi
              <p className="text-lg font-extrabold">Rp{num(t.amount)}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 text-center font-bold text-sm">
          {[t.from, t.to].map((c, i) => (
            <div key={i} className="contents">
              {i > 0 && <ArrowRight className="text-brand shrink-0" />}
              <div
                className={`flex-1 rounded-lg p-3 ${i ? "bg-teal/15" : "bg-blue-100"}`}
              >
                <Landmark
                  className={`mx-auto ${i ? "text-teal" : "text-brand"}`}
                  size={32}
                />
                {full[c]}
                <br />({c})
              </div>
            </div>
          ))}
        </div>
        <div className="border border-blue-100 rounded-lg p-3 text-sm">
          <h3 className="font-bold text-base">Informasi Transaksi</h3>
          {info.map(([k, v]) => (
            <p key={k} className="flex border-b border-blue-50 py-1">
              <span className="w-40">{k}</span>
              <span>: {v}</span>
            </p>
          ))}
        </div>
        <div className="text-right">
          <button className="btn" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
