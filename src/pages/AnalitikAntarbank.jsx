import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ResponsiveContainer as R, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { ArrowLeftRight, Database, BarChart3, Landmark, ClipboardList } from "lucide-react";
import { Stat, Card, Table, Select, TimeRange, Loading, Empty, DEFAULT_PERIOD, num, rupiah } from "../components/ui";
import PeriodSelector from "../components/PeriodSelector";
import FilterPanel from "../components/FilterPanel";
import { toQuery, baseFilters } from "../utils/filters";
import { periodLabel } from "../utils/period";
import { summarize } from "../utils/stats";
import { useApi } from "../services/api";
import { bankName } from "../utils/banks";

export default function Analitik() {
  const { period, setPeriod } = useOutletContext();
  const [draft, setDraft] = useState(() => ({ period, filters: baseFilters })),
    [f, setF] = useState(baseFilters);
  const rows = useApi("/api/summary?" + toQuery(period, f));
  if (!rows) return <Loading />;
  const s = summarize(rows),
    all = s.banks.sort((a, b) => b.total - a.total);
  // Sepuluh bank teratas; sisanya digabung agar total tetap cocok.
  const rest = all.slice(10).reduce((a, x) => ({ ...a, total: a.total + x.total, in: a.in + x.in, out: a.out + x.out, nominal: a.nominal + x.nominal }), { bank: "Lainnya", total: 0, in: 0, out: 0, nominal: 0 });
  const banks = [...all.slice(0, 10), ...(rest.total ? [rest] : [])].map((x) => ({ ...x, bank: bankName(x.bank) }));
  const inc = f.arah !== "Outgoing", out = f.arah !== "Incoming";
  const dirs = [
    inc && ["Incoming (ke BSB)", s.in, s.inNom],
    out && ["Outgoing (dari BSB)", s.out, s.outNom],
  ].filter(Boolean);
  const set = (v) => setDraft({ ...draft, filters: { ...draft.filters, ...v } });
  const sel = (k, label, o) => <Select label={label} options={o} value={draft.filters[k]} onChange={(v) => set({ [k]: v })} />;
  return (
    <>
      <FilterPanel draft={draft} applied={{ period, filters: f }}
        onApply={() => { setPeriod(draft.period); setF(draft.filters); }}
        onReset={() => { setDraft({ period: DEFAULT_PERIOD, filters: baseFilters }); setPeriod(DEFAULT_PERIOD); setF(baseFilters); }}>
        <PeriodSelector value={draft.period} onChange={(v) => setDraft({ ...draft, period: v })} />
        <TimeRange from={draft.filters.dari} to={draft.filters.sampai} onChange={set} />
        {sel("shift", "Shift", ["Semua Shift", "Shift 1", "Shift 2", "Shift 3"])}
        {sel("arah", "Arah Transaksi", ["Semua", "Incoming", "Outgoing"])}
      </FilterPanel>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat icon={ArrowLeftRight} label="Total Transaksi" value={num(s.total)} />
        <Stat icon={Database} label="Total Nominal" value={rupiah(s.nominal)} tone="navy" />
      </div>
      <Card icon={BarChart3} title="Perbandingan Incoming & Outgoing per Bank" note={periodLabel(period)}>
        {!rows.length ? <Empty text="Tidak ada transaksi yang cocok dengan filter ini." /> : (
          <R height={320}>
            <BarChart data={banks.map((x) => ({ bank: x.bank, Incoming: x.in, Outgoing: x.out }))}>
              <CartesianGrid vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="bank" fontSize={12} />
              <YAxis fontSize={12} tickFormatter={num} />
              <Tooltip formatter={num} />
              <Legend verticalAlign="top" align="right" />
              {inc && <Bar dataKey="Incoming" fill="#175CD3" maxBarSize={48} radius={[4, 4, 0, 0]} isAnimationActive={false} />}
              {out && <Bar dataKey="Outgoing" fill="#0D9488" maxBarSize={48} radius={[4, 4, 0, 0]} isAnimationActive={false} />}
            </BarChart>
          </R>
        )}
      </Card>
      <div className="grid xl:grid-cols-2 gap-4">
        <Card icon={Landmark} title="Distribusi Volume Transaksi per Bank">
          <Table right={[2, 3]} head={["No.", "Bank", "Jumlah Transaksi", "Total Nominal (Rp)"]}
            rows={banks.map((x, i) => [x.bank === "Lainnya" ? "" : i + 1, x.bank, num(x.total), num(x.nominal)])} />
          {!banks.length && <Empty text="Tidak ada data." />}
        </Card>
        <Card icon={ClipboardList} title="Rekapitulasi Transaksi Antarbank">
          <Table right={[1, 2]} head={["Arah Transaksi", "Jumlah Transaksi", "Total Nominal (Rp)"]}
            rows={dirs.map((d) => [d[0], num(d[1]), num(d[2])])}
            total={["Total", num(s.total), num(s.nominal)]} />
        </Card>
      </div>
    </>
  );
}