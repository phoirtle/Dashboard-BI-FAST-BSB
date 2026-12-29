import { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeftRight, Database, Download, Eye, Search } from "lucide-react";
import { Stat, Table, Select, TimeRange, Loading, DEFAULT_PERIOD, num, rupiah, useData } from "../components/ui";
import { getTransactions } from "../services/api";
import PeriodSelector from "../components/PeriodSelector";
import FilterPanel from "../components/FilterPanel";
import { applyFilters, baseFilters } from "../utils/filters";
import Detail from "./DetailTransaksi";
const banks = ["Semua Bank", "BSB", "BRI", "BCA", "Mandiri", "BNI", "BSI"];
export default function Monitoring() {
  const all = useData(getTransactions);
  const { id } = useParams(),
    go = useNavigate();
  const { period, setPeriod } = useOutletContext();
  const [draft, setDraft] = useState(() => ({ period, filters: baseFilters })),
    [f, setF] = useState(baseFilters),
    [q, setQ] = useState(""),
    [page, setPage] = useState(1),
    [size, setSize] = useState(10);
  const close = useCallback(() => go("/transaksi"), [go]);
  // Kembalikan fokus ke tombol Detail setelah modal ditutup.
  const lastId = useRef(null);
  useEffect(() => {
    if (id) lastId.current = id;
    else if (lastId.current) document.getElementById("detail-" + lastId.current)?.focus();
  }, [id]);
  if (!all) return <Loading />;
  const list = applyFilters(all, period, f).filter((t) => (t.id + t.ref).toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / size)),
    cur = Math.min(page, pages),
    start = (cur - 1) * size;
  // Maksimal 5 nomor halaman di sekitar halaman aktif.
  const first = Math.max(1, Math.min(cur - 2, pages - 4));
  const nomor = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i);
  const apply = () => { setPeriod(draft.period); setF(draft.filters); setPage(1); };
  const reset = () => {
    setDraft({ period: DEFAULT_PERIOD, filters: baseFilters });
    setPeriod(DEFAULT_PERIOD);
    setF(baseFilters);
    setQ("");
    setPage(1);
  };
  const set = (v) => setDraft({ ...draft, filters: { ...draft.filters, ...v } });
  const sel = (k, label, options) => <Select label={label} options={options} value={draft.filters[k]} onChange={(v) => set({ [k]: v })} />;
  const csv = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([
        "ID;Waktu;Asal;Tujuan;Nominal\n" +
          list
            .map((t) =>
              [t.id, t.date + " " + t.waktu, t.from, t.to, t.amount].join(";"),
            )
            .join("\n"),
      ]),
    );
    a.download = "transaksi-bifast.csv";
    a.click();
  };
  return (
    <>
      <FilterPanel draft={draft} applied={{ period, filters: f }} onApply={apply} onReset={reset}>
        <PeriodSelector value={draft.period} onChange={(v) => setDraft({ ...draft, period: v })} />
        <TimeRange from={draft.filters.dari} to={draft.filters.sampai} onChange={set} />
        {sel("shift", "Shift", ["Semua Shift", "Shift 1", "Shift 2", "Shift 3"])}
        {sel("from", "Bank Asal", banks)}
        {sel("to", "Bank Tujuan", banks)}
        {sel("arah", "Arah Transaksi", ["Semua", "Incoming", "Outgoing"])}
      </FilterPanel>
      <div className="grid md:grid-cols-2 gap-4">
        <Stat icon={ArrowLeftRight} label="Jumlah Transaksi" value={num(list.length)} />
        <Stat icon={Database} label="Total Nominal" tone="navy" value={rupiah(list.reduce((a, t) => a + t.amount, 0))} />
      </div>
      <div className="card space-y-4">
        <div className="flex flex-wrap gap-3 justify-between">
        <div className="relative w-full max-w-md">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            className="input !pl-9"
            placeholder="Cari ID Transaksi atau Nomor Referensi..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <button className="btn" onClick={csv} disabled={!list.length}>
          <Download size={16} />
          Export CSV
        </button>
        </div>
        <Table
          right={[5]}
          head={[
            "No",
            "ID Transaksi",
            "Tanggal & Waktu",
            "Bank Asal",
            "Bank Tujuan",
            "Nominal (Rp)",
            "Aksi",
          ]}
          rows={list.slice(start, start + size).map((t, i) => [
            start + i + 1,
            t.id,
            t.date.split("-").reverse().join("/") + " " + t.waktu,
            t.from,
            t.to,
            num(t.amount),
            <button
              id={"detail-" + t.id}
              aria-label={"Detail " + t.id}
              className="btn !h-8 !px-3"
              onClick={() => go("/transaksi/" + t.id)}
            >
              <Eye size={14} />
              Detail
            </button>,
          ])}
        />
        {!list.length && (
          <div className="text-center py-10">
            <p className="mb-3">Tidak ada transaksi yang cocok.</p>
            <button className="btn" onClick={reset}>Reset filter</button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-600">
          <span className="mr-auto">
            {list.length
              ? `Menampilkan ${start + 1} – ${Math.min(start + size, list.length)} dari ${num(list.length)} transaksi`
              : "0 data"}
          </span>
          <button
            aria-label="Sebelumnya"
            disabled={cur === 1}
            onClick={() => setPage(cur - 1)}
            className="px-2 disabled:opacity-30"
          >
            ‹
          </button>
          {nomor.map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`w-8 h-8 rounded-md font-bold ${cur === n ? "bg-brand text-white" : ""}`}
            >
              {n}
            </button>
          ))}
          <button
            aria-label="Berikutnya"
            disabled={cur === pages}
            onClick={() => setPage(cur + 1)}
            className="px-2 disabled:opacity-30"
          >
            ›
          </button>
          <select
            aria-label="Baris per halaman"
            className="input !w-36"
            value={size}
            onChange={(e) => {
              setSize(+e.target.value);
              setPage(1);
            }}
          >
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n} / halaman
              </option>
            ))}
          </select>
        </div>
      </div>
      {all.find((t) => t.id === id) && (
        <Detail t={all.find((t) => t.id === id)} onClose={close} />
      )}
    </>
  );
}
