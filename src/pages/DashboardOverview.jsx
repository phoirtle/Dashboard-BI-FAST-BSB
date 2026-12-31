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
  CartesianGrid,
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
import { useOutletContext } from "react-router-dom";
import { Stat, Card, Table, Loading, Empty, num, rupiah } from "../components/ui";
import { periodLabel } from "../utils/period";
import { summarize, trend, bucketOf } from "../utils/stats";
import { useApi } from "../services/api";
import { toQuery, baseFilters } from "../utils/filters";
import { bankName } from "../utils/banks";

export default function Overview() {
  const { period } = useOutletContext();
  const rows = useApi("/api/summary?" + toQuery(period, baseFilters, { bucket: bucketOf[period.mode] }));
  if (!rows) return <Loading />;
  const s = summarize(rows),
    sh = s.shifts,
    b = s.banks.filter((x) => x.out).sort((x, y) => y.out - x.out).slice(0, 5);
  const unitTren = { Harian: "Jam", Bulanan: "Tanggal", Tahunan: "Bulan" }[period.mode];
  return (
    <>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat
          icon={ArrowLeftRight}
          label="Total Transaksi"
          value={num(s.total)}
          unit="transaksi"
        />
        <Stat
          icon={Database}
          label="Total Nominal"
          value={rupiah(s.nominal)}
          tone="navy"
        />
        <Stat
          icon={ArrowDown}
          label="Incoming"
          value={num(s.in)}
          unit="transaksi"
          tone="blue"
        />
        <Stat
          icon={ArrowUpRight}
          label="Outgoing"
          value={num(s.out)}
          unit="transaksi"
          tone="teal"
        />
      </div>
      <div className="grid xl:grid-cols-[3fr_2fr] gap-4">
        <Card icon={BarChart3} title={"Tren Transaksi per " + unitTren} note={periodLabel(period)}>
          {!rows.length ? <Empty /> : (
          <>
          <R height={320}>
            <AreaChart data={trend(rows, period)}>
              <CartesianGrid vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="label" fontSize={11} tickLine={false} />
              <YAxis fontSize={11} width={44} tickFormatter={num} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v) => [num(v), "Transaksi"]}
                labelFormatter={(l) => period.mode === "Harian" ? l + ".00" : unitTren + " " + l}
              />
              <Area
                type="monotone"
                dataKey="v"
                stroke="#175CD3"
                strokeWidth={2.5}
                fill="#175CD31F"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </R>
          </>
          )}
        </Card>
        <Card icon={P} title="Distribusi Transaksi per Shift">
          {!rows.length ? <Empty /> : (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="relative w-44 h-44">
              <R>
                <PieChart>
                  <Pie
                    data={sh}
                    dataKey="total"
                    isAnimationActive={false}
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
                <b className="text-2xl">{num(s.total)}</b><span className="text-xs text-slate-500">Transaksi</span>
              </div>
            </div>
            <ul className="w-full space-y-2">
              {sh.map((x) => (
                <li key={x.name} className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <i
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ background: x.color }}
                  />
                  <span className="mr-auto">{x.name}<span className="block text-xs text-slate-500">{x.time}</span></span>
                  <b>{num(x.total)}</b><span className="w-14 text-right text-slate-500">
                  {((x.total / (s.total || 1)) * 100).toFixed(1).replace(".", ",")}%</span>
                </li>
              ))}
            </ul>
          </div>
          )}
        </Card>
      </div>
      <div className="grid xl:grid-cols-[2fr_3fr] gap-4">
        <Card icon={Award} title="Top Bank Tujuan" note="Transaksi keluar dari BSB">
          {!b.length && <Empty />}
          {b.map((x) => (
            <div
              key={x.bank}
              className="flex items-center gap-3 py-2 font-medium"
            >
              <span className="w-24 truncate">{bankName(x.bank)}</span>
              <div className="flex-1 h-2.5 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal"
                  style={{ width: (x.out / b[0].out) * 100 + "%" }}
                />
              </div>
              <b className="w-16 text-right">{num(x.out)}</b>
            </div>
          ))}
        </Card>
        <Card icon={ArrowLeftRight} title="Rekapitulasi Rute Transaksi (Top 5)">
          <Table
            right={[3, 4]}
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
              bankName(x.bank),
              num(x.out),
              num(x.outNom),
            ])}
          />
        </Card>
      </div>
    </>
  );
}