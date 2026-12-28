import { useState } from "react";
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
  Sunrise,
  Moon,
  BarChart3,
  Database,
  ClipboardList,
} from "lucide-react";
import { Card, Table, num, useData } from "../components/ui";
import { getShiftLogs } from "../services/api";
const m = (v) => `Rp${(v / 1e9).toFixed(2).replace(".", ",")} M`;
export default function Shift() {
  const sh = useData(getShiftLogs);
  const [notes, setNotes] = useState(["", "", ""]);
  if (!sh) return <p>Memuat…</p>;
  const sum = (k) => sh.reduce((a, x) => a + x[k], 0);
  return (
    <>
      <div className="grid lg:grid-cols-3 gap-3">
        {sh.map((x, i) => {
          const I = [Sun, Sunrise, Moon][i];
          return (
            <div
              key={x.name}
              className="card flex items-center gap-3"
              style={{ background: ["#fff", "#eafaf7", "#f2ecfd"][i] }}
            >
              <I size={40} color={["#fbbf00", "#08ab9f", "#8b55ee"][i]} />
              <div className="mr-auto">
                <b className="text-xl">{x.name}</b>
                <p className="text-sm">{x.time} WIB</p>
              </div>
              <div className="border-l border-blue-200 pl-4">
                <b className="text-2xl">{num(x.total)}</b>
                <p className="text-sm">
                  Transaksi (
                  {((x.total / sum("total")) * 100)
                    .toFixed(1)
                    .replace(".", ",")}
                  %)
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid xl:grid-cols-[8fr_7fr] gap-3">
        <Card icon={BarChart3} title="Perbandingan Volume Transaksi per Shift">
          <R height={210}>
            <BarChart data={sh} margin={{ top: 15 }}>
              <CartesianGrid vertical={false} stroke="#dbe7f8" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} tickFormatter={num} />
              <Legend verticalAlign="top" align="right" />
              {[
                ["in", "Incoming", "#0560e8"],
                ["out", "Outgoing", "#06b5a0"],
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
        </Card>
        <Card icon={Database} title="Total Nominal Transaksi per Shift">
          <R height={210}>
            <BarChart data={sh} margin={{ top: 18 }}>
              <CartesianGrid vertical={false} stroke="#dbe7f8" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis
                fontSize={12}
                domain={[0, 25e9]}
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
        </Card>
      </div>
      <Card icon={ClipboardList} title="Rekapitulasi Transaksi per Shift">
        <Table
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
      <div className="card grid md:grid-cols-3 gap-3">
        {sh.map((x, i) => (
          <label key={x.name} className="font-bold text-sm">
            Catatan operator {x.name}
            <textarea
              className="input !h-20 py-2"
              placeholder="Tulis kejadian selama shift"
              value={notes[i]}
              onChange={(e) =>
                setNotes(notes.map((n, j) => (j === i ? e.target.value : n)))
              }
            />
          </label>
        ))}
      </div>
    </>
  );
}
