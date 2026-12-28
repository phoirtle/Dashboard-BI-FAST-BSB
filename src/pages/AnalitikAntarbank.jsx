import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  ResponsiveContainer as R,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  ArrowLeftRight,
  Database,
  BarChart3,
  Award,
  ClipboardList,
} from "lucide-react";
import {
  Stat,
  Card,
  Table,
  Select,
  num,
  miliar,
  useData,
} from "../components/ui";
import { getBankAnalytics, getSummary, getShiftLogs } from "../services/api";
const init = { jam: "Semua Jam", shift: "Semua Shift", arah: "Semua" };
export default function Analitik() {
  const b = useData(getBankAnalytics),
    s = useData(getSummary),
    sh = useData(getShiftLogs);
  const { date, setDate } = useOutletContext();
  const [draft, setDraft] = useState(init),
    [f, setF] = useState(init);
  if (!b || !s || !sh) return <p>Memuat…</p>;
  // simulasi filter: skala data mengikuti porsi jam / shift
  const hs = s.hourly.reduce((a, h) => a + h.v, 0);
  const k =
    (f.shift === "Semua Shift"
      ? 1
      : sh.find((x) => x.name === f.shift).total / s.total) *
    (f.jam === "Semua Jam"
      ? 1
      : s.hourly.slice(8, 17).reduce((a, h) => a + h.v, 0) / hs);
  const inc = f.arah !== "Outgoing",
    out = f.arah !== "Incoming";
  const dirs = [
    inc && ["Incoming (ke BSB)", s.incoming * k, 26.88e9 * k],
    out && ["Outgoing (dari BSB)", s.outgoing * k, 21.72e9 * k],
  ].filter(Boolean);
  const tot = dirs.reduce((a, d) => a + d[1], 0),
    nom = dirs.reduce((a, d) => a + d[2], 0);
  const sel = (key, label, o) => (
    <Select
      label={label}
      options={o}
      value={draft[key]}
      onChange={(v) => setDraft({ ...draft, [key]: v })}
    />
  );
  const colors = ["#4b9bf5", "#3b82f6", "#3fd0bd", "#7ba7ee", "#c4a5f5"];
  return (
    <>
      <div className="card grid sm:grid-cols-3 xl:grid-cols-5 gap-3 items-end">
        <label className="text-sm font-bold">
          Tanggal
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        {sel("jam", "Rentang Jam", ["Semua Jam", "08:00 – 17:00"])}
        {sel("shift", "Shift", [
          "Semua Shift",
          "Shift 1",
          "Shift 2",
          "Shift 3",
        ])}
        {sel("arah", "Arah Transaksi", ["Semua", "Incoming", "Outgoing"])}
        <button className="btn-fill" onClick={() => setF(draft)}>
          Terapkan
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Stat icon={ArrowLeftRight} label="Total Transaksi" value={num(tot)} />
        <Stat
          icon={Database}
          label="Total Nominal"
          value={miliar(nom)}
          bg="bg-teal"
        />
      </div>
      <div className="grid xl:grid-cols-[8fr_7fr] gap-3">
        <Card
          icon={BarChart3}
          title="Perbandingan Incoming & Outgoing per Bank"
        >
          <R height={200}>
            <BarChart
              data={b.map((x) => ({
                bank: x.bank,
                Incoming: Math.round(x.in * k),
                Outgoing: Math.round(x.out * k),
              }))}
            >
              <CartesianGrid vertical={false} stroke="#dbe7f8" />
              <XAxis dataKey="bank" fontSize={12} />
              <YAxis fontSize={12} tickFormatter={num} />
              <Tooltip formatter={num} />
              <Legend verticalAlign="top" align="right" />
              {inc && <Bar dataKey="Incoming" fill="#0560e8" />}
              {out && <Bar dataKey="Outgoing" fill="#06b5a0" />}
            </BarChart>
          </R>
        </Card>
        <Card icon={ArrowLeftRight} title="Arus Transaksi Keluar dari BSB">
          <svg viewBox="0 0 400 210" className="w-full">
            {b.map((x, i) => {
              const y = 25 + i * 40;
              return (
                <g key={x.bank}>
                  <path
                    d={`M95 ${80 + i * 13} C170 ${80 + i * 13} 160 ${y} 235 ${y}`}
                    fill="none"
                    stroke={colors[i]}
                    strokeWidth="14"
                    opacity=".65"
                  />
                  <rect
                    x="235"
                    y={y - 15}
                    width="160"
                    height="30"
                    rx="6"
                    fill="#e8f1fd"
                  />
                  <text x="248" y={y + 5} fontWeight="700" fill="#081a4b">
                    {x.bank}
                  </text>
                  <text
                    x="382"
                    y={y + 5}
                    textAnchor="end"
                    fontWeight="700"
                    fill="#081a4b"
                  >
                    {num(x.flow * k)}
                  </text>
                </g>
              );
            })}
            <rect x="5" y="65" width="95" height="82" rx="8" fill="#0b2f6b" />
            <g fill="#fff" textAnchor="middle" fontWeight="700">
              <text x="52" y="90">
                BSB
              </text>
              <text x="52" y="112" fontSize="18">
                {num(s.outgoing * k)}
              </text>
              <text x="52" y="132" fontSize="12">
                Transaksi
              </text>
            </g>
          </svg>
        </Card>
      </div>
      <div className="grid xl:grid-cols-2 gap-3">
        <Card icon={Award} title="Ranking Bank Berdasarkan Total Transaksi">
          <Table
            head={["#", "Bank", "Jumlah Transaksi", "Total Nominal (Rp)"]}
            rows={b.map((x, i) => [
              i + 1,
              x.bank,
              num(x.total * k),
              num(x.nom * k),
            ])}
          />
        </Card>
        <Card icon={ClipboardList} title="Rekapitulasi Transaksi Antarbank">
          <Table
            head={["Arah Transaksi", "Jumlah Transaksi", "Total Nominal (Rp)"]}
            rows={dirs.map((d) => [d[0], num(d[1]), num(d[2])])}
            total={["Total", num(tot), num(nom)]}
          />
        </Card>
      </div>
    </>
  );
}
