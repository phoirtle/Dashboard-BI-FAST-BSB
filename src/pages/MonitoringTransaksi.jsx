import { useState, useCallback } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeftRight, Database, Download, Eye, Search } from "lucide-react";
import { Stat, Table, Select, TimeRange, num, miliar, useData } from "../components/ui";
import { getTransactions, getSummary } from "../services/api";
import Detail from "./DetailTransaksi";
const init = {
  dari: "",
  sampai: "",
  shift: "Semua Shift",
  from: "Semua Bank",
  to: "Semua Bank",
  arah: "Semua",
  status: "Semua",
};
const banks = ["Semua Bank", "BSB", "BRI", "BCA", "Mandiri", "BNI", "BSI"];
const inRange = (w, a, b) => {
  const start = a || "00:00", end = b || "23:59";
  return start <= end ? w >= start && w <= end : w >= start || w <= end;
};
const match = (f, t) => {
  const h = +t.waktu.slice(0, 2),
    s = h >= 7 && h < 15 ? 1 : h >= 15 && h < 23 ? 2 : 3;
  return (
    inRange(t.waktu.slice(0, 5), f.dari, f.sampai) &&
    (f.shift === "Semua Shift" || f.shift === "Shift " + s) &&
    (f.from === "Semua Bank" || f.from === t.from) &&
    (f.to === "Semua Bank" || f.to === t.to) &&
    (f.arah === "Semua" ||
      f.arah === (t.from === "BSB" ? "Outgoing" : "Incoming")) &&
    (f.status === "Semua" || f.status === t.status)
  );
};
export default function Monitoring() {
  const all = useData(getTransactions),
    sum = useData(getSummary);
  const { id } = useParams(),
    go = useNavigate();
  const { date, setDate } = useOutletContext();
  const [draft, setDraft] = useState(init),
    [f, setF] = useState(init),
    [q, setQ] = useState(""),
    [page, setPage] = useState(1),
    [size, setSize] = useState(10);
  const close = useCallback(() => go("/transaksi"), [go]);
  if (!all || !sum) return <p>Memuat…</p>;
  const list = all.filter(
    (t) =>
      match(f, t) && (t.id + t.ref).toLowerCase().includes(q.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(list.length / size)),
    cur = Math.min(page, pages),
    start = (cur - 1) * size;
  const pristine = !q && JSON.stringify(f) === JSON.stringify(init);
  const sel = (k, label, options) => (
    <Select
      label={label}
      options={options}
      value={draft[k]}
      onChange={(v) => setDraft({ ...draft, [k]: v })}
    />
  );
  const csv = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([
        "ID;Waktu;Asal;Tujuan;Nominal;Status\n" +
          list
            .map((t) =>
              [t.id, t.waktu, t.from, t.to, t.amount, t.status].join(";"),
            )
            .join("\n"),
      ]),
    );
    a.download = "transaksi-bifast.csv";
    a.click();
  };
  return (
    <>
      <div className="card grid sm:grid-cols-2 xl:grid-cols-4 gap-3 items-end">
        <label className="text-sm font-bold">
          Tanggal
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <TimeRange from={draft.dari} to={draft.sampai} onChange={(v) => setDraft({ ...draft, ...v })} />
        {sel("shift", "Shift", [
          "Semua Shift",
          "Shift 1",
          "Shift 2",
          "Shift 3",
        ])}
        {sel("status", "Status", ["Semua", "Sukses", "Pending", "Gagal"])}
        {sel("from", "Bank Asal", banks)}
        {sel("to", "Bank Tujuan", banks)}
        {sel("arah", "Arah Transaksi", ["Semua", "Incoming", "Outgoing"])}
        <div className="flex gap-2 justify-end">
          <button
            className="btn"
            onClick={() => {
              setDraft(init);
              setF(init);
              setQ("");
              setPage(1);
            }}
          >
            Reset
          </button>
          <button
            className="btn-fill"
            onClick={() => {
              setF(draft);
              setPage(1);
            }}
          >
            Terapkan
          </button>
        </div>
      </div>
      <div className="grid md:grid-cols-[1fr_1fr_auto] gap-3 items-center">
        <Stat
          icon={ArrowLeftRight}
          label="Jumlah Transaksi"
          value={num(pristine ? sum.total : list.length)}
        />
        <Stat
          icon={Database}
          label="Total Nominal"
          bg="bg-teal"
          value={
            pristine
              ? miliar(sum.nominal)
              : "Rp" + num(list.reduce((a, t) => a + t.amount, 0))
          }
        />
        <button className="btn" onClick={csv}>
          <Download size={18} />
          Export CSV
        </button>
      </div>
      <div className="card space-y-2">
        <div className="relative max-w-lg">
          <Search size={16} className="absolute left-3 top-2.5" />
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
        <Table
          head={[
            "No",
            "ID Transaksi",
            "Waktu Transaksi",
            "Bank Asal",
            "Bank Tujuan",
            "Nominal (Rp)",
            "Status",
            "Aksi",
          ]}
          rows={list.slice(start, start + size).map((t, i) => [
            start + i + 1,
            t.id,
            t.waktu,
            t.from,
            t.to,
            num(t.amount),
            <span
              className={
                {
                  Sukses: "text-teal",
                  Pending: "text-amber-600",
                  Gagal: "text-red-600",
                }[t.status] + " font-bold"
              }
            >
              {t.status}
            </span>,
            <button
              className="btn !h-6 !px-3 !rounded-full"
              onClick={() => go("/transaksi/" + t.id)}
            >
              <Eye size={14} />
              Detail
            </button>,
          ])}
        />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-auto">
            {list.length
              ? `Menampilkan ${start + 1} – ${Math.min(start + size, list.length)} dari ${list.length} data contoh`
              : "Tidak ada transaksi. Ubah filter atau tekan Reset."}
          </span>
          <button
            aria-label="Sebelumnya"
            disabled={cur === 1}
            onClick={() => setPage(cur - 1)}
            className="px-2 disabled:opacity-30"
          >
            ‹
          </button>
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-8 h-8 rounded-md font-bold ${cur === i + 1 ? "bg-brand text-white" : ""}`}
            >
              {i + 1}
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
            className="input !w-32"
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
