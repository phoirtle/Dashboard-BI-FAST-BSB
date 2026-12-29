import { useOutletContext } from "react-router-dom";
import {
  ResponsiveContainer as R,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
} from "recharts";
import {
  Sun,
  Sunset,
  Moon,
  BarChart3,
  Database,
  ClipboardList,
} from "lucide-react";
import { Card, Table, Loading, Empty, num, useData } from "../components/ui";
import { getTransactions } from "../services/api";
import { inPeriod, periodLabel } from "../utils/period";
import { summarize } from "../utils/stats";
const m = (v) => `Rp${(v / 1e9).toFixed(2).replace(".", ",")} M`;
export default function Shift() {
  const all = useData(getTransactions);
  const { period } = useOutletContext();
  if (!all) return <Loading />;
  const rows = inPeriod(all, period),
    sh = summarize(rows).shifts;
  const sum = (k) => sh.reduce((a, x) => a + x[k], 0);
  return (
    <>
      <div className="grid lg:grid-cols-3 gap-4">
        {sh.map((x, i) => {
          const I = [Sun, Sunset, Moon][i];
          return (
            <div
              key={x.name}
              className="card flex items-center gap-4"
            >
              <span className="rounded-xl p-3" style={{ color: x.color, background: x.color + "14" }}><I size={24} /></span>
              <div className="mr-auto">
                <b className="text-base font-semibold">{x.name}</b>
                <p className="text-xs text-slate-500">{x.time} WIB</p>
              </div>
              <div className="text-right">
                <b className="text-[28px]">{num(x.total)}</b>
                <p className="text-xs text-slate-500">
                  Transaksi (
                  {((x.total / (sum("total") || 1)) * 100)
                    .toFixed(1)
                    .replace(".", ",")}
                  %)
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid xl:grid-cols-[8fr_7fr] gap-4">
        <Card icon={BarChart3} title="Perbandingan Volume Transaksi per Shift" note={periodLabel(period)}>
          {!rows.length ? <Empty /> : (
          <R height={210}>
            <BarChart data={sh} margin={{ top: 15 }}>
              <CartesianGrid vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} tickFormatter={num} />
              <Legend verticalAlign="top" align="right" />
              {[
                ["in", "Incoming", "#175CD3"],
                ["out", "Outgoing", "#0D9488"],
              ].map(([k, n, c]) => (
                <Bar
                  key={k}
                  dataKey={k}
                  name={n}
                  fill={c}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey={k}
                    position="top"
                    formatter={num}
                    fontSize={12}
                  />
                </Bar>
              ))}
            </BarChart>
          </R>
          )}
        </Card>
        <Card icon={Database} title="Total Nominal Transaksi per Shift" note={periodLabel(period)}>
          {!rows.length ? <Empty /> : (
          <R height={210}>
            <BarChart data={sh} margin={{ top: 18 }}>
              <CartesianGrid vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" fontSize={12} />
              <Legend verticalAlign="top" align="right" payload={[{ value: "Nominal (miliar Rp)", type: "square", color: "#64748B" }]} />
              <YAxis
                fontSize={12}
                
                tickFormatter={(v) =>
                  (v / 1e9).toFixed(1).replace(".", ",") + " M"
                }
              />
              <Bar
                dataKey="nominal"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              >
                {sh.map((x) => (
                  <Cell key={x.name} fill={x.color} />
                ))}
                <LabelList
                  dataKey="nominal"
                  position="top"
                  formatter={m}
                  fontSize={13}
                />
              </Bar>
            </BarChart>
          </R>
          )}
        </Card>
      </div>
      <Card icon={ClipboardList} title="Rekapitulasi Transaksi per Shift">
        <Table
          right={[1, 2, 3, 4]}
          head={[
            "Shift",
            "Incoming",
            "Outgoing",
            "Total Transaksi",
            "Total Nominal (Rp)",
          ]}
          rows={sh.map((x) => [
            `${x.name} (${x.time} WIB)`,
            num(x.in),
            num(x.out),
            <b>{num(x.total)}</b>,
            num(x.nominal),
          ])}
          total={[
            "Total",
            num(sum("in")),
            num(sum("out")),
            num(sum("total")),
            num(sum("nominal")),
          ]}
        />
      </Card>
    </>
  );
}
