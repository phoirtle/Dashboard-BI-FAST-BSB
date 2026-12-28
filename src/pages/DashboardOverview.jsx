import {
  ResponsiveContainer as R,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ArrowLeftRight,
  Database,
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  PieChart as P,
  Award,
} from "lucide-react";
import { Stat, Card, Table, num, miliar, useData } from "../components/ui";
import { getSummary, getShiftLogs, getBankAnalytics } from "../services/api";
import Sidebar from '../components/Sidebar';

export default function Overview() {
  const s = useData(getSummary),
    sh = useData(getShiftLogs),
    b = useData(getBankAnalytics);
  if (!s || !sh || !b) return <p>Memuat…</p>;
  return (
    <>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Stat
          icon={ArrowLeftRight}
          label="Total Transaksi"
          value={num(s.total)}
          unit="transaksi"
        />
        <Stat
          icon={Database}
          label="Total Nominal"
          value={miliar(s.nominal)}
          bg="bg-teal"
        />
        <Stat
          icon={ArrowDown}
          label="Incoming"
          value={num(s.incoming)}
          unit="transaksi"
          bg="bg-blue-400"
        />
        <Stat
          icon={ArrowUpRight}
          label="Outgoing"
          value={num(s.outgoing)}
          unit="transaksi"
          bg="bg-violet"
        />
      </div>
      <div className="grid xl:grid-cols-[4fr_3fr] gap-3">
        <Card icon={BarChart3} title="Tren Transaksi per Jam">
          <R height={180}>
            <AreaChart data={s.hourly}>
              <XAxis dataKey="jam" interval={0} fontSize={11} />
              <YAxis fontSize={11} width={40} tickFormatter={num} />
              <Tooltip
                formatter={(v) => [num(v), "Transaksi"]}
                labelFormatter={(l) => l + ":00"}
              />
              <Area
                type="monotone"
                dataKey="v"
                stroke="#0560e8"
                strokeWidth={2.5}
                fill="#0560e833"
                dot={{ r: 3, fill: "#fff" }}
              />
            </AreaChart>
          </R>
        </Card>
        <Card icon={P} title="Distribusi Transaksi per Shift">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="relative w-44 h-44">
              <R>
                <PieChart>
                  <Pie
                    data={sh}
                    dataKey="total"
                    innerRadius={55}
                    outerRadius={85}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {sh.map((x) => (
                      <Cell key={x.name} fill={x.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={num} />
                </PieChart>
              </R>
              <div className="absolute inset-0 grid place-content-center text-center pointer-events-none">
                <b className="text-2xl">{num(s.total)}</b>Transaksi
              </div>
            </div>
            <ul className="text-sm space-y-3">
              {sh.map((x) => (
                <li key={x.name}>
                  <i
                    className="inline-block w-3 h-3 mr-2"
                    style={{ background: x.color }}
                  />
                  {x.name} ({x.time}) <b className="ml-2">{num(x.total)}</b> (
                  {((x.total / s.total) * 100).toFixed(1).replace(".", ",")}%)
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
      <div className="grid xl:grid-cols-[5fr_7fr] gap-3">
        <Card icon={Award} title="Top Bank Tujuan">
          {b.map((x, i) => (
            <div
              key={x.bank}
              className="flex items-center gap-3 py-1.5 font-bold"
            >
              <span className="w-16">{x.bank}</span>
              <div className="flex-1 h-3.5 rounded bg-blue-100">
                <div
                  className="h-full rounded bg-brand"
                  style={{ width: x.flow / 64 + "%", opacity: 1 - i * 0.13 }}
                />
              </div>
              {num(x.flow)}
            </div>
          ))}
        </Card>
        <Card icon={ArrowLeftRight} title="Rekapitulasi Rute Transaksi (Top 5)">
          <Table
            head={[
              "No",
              "Bank Asal",
              "Bank Tujuan",
              "Jumlah Transaksi",
              "Total Nominal (Rp)",
            ]}
            rows={b.map((x, i) => [
              i + 1,
              "BSB",
              x.bank,
              num(x.flow),
              num(x.flowNom),
            ])}
          />
        </Card>
      </div>
    </>
  );
}
