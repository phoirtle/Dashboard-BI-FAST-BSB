import { Component, useEffect, useState } from 'react';
import { getPeriods } from '../services/api';
import { Outlet, useLocation } from 'react-router-dom';
import { Bell, Database, CalendarDays } from 'lucide-react';
import PeriodSelector from './PeriodSelector';
import { periodLabel } from '../utils/period';
import Sidebar, { menu } from './Sidebar';
import { DEFAULT_PERIOD } from './ui';

class ErrorState extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    return this.state.error
      ? <div role="alert" className="card text-center py-16">Data gagal dimuat. <button className="btn ml-3" onClick={() => location.reload()}>Muat ulang</button></div>
      : this.props.children;
  }
}

export default function Layout() {
  const { pathname } = useLocation();
  const [period, setPeriod] = useState(DEFAULT_PERIOD);
  const [meta, setMeta] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    getPeriods().then((m) => {
      DEFAULT_PERIOD.date = m.latest || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
      setPeriod({ ...DEFAULT_PERIOD });
      setMeta(m);
    }).catch(() => setFailed(true));
  }, []);
  const [note, setNote] = useState(false);
  const page = menu.find((m) => m.to !== '/' && pathname.startsWith(m.to)) || menu[0];
  // Halaman ber-filter memilih periode di panel filternya.
  const ownDate = ['/transaksi', '/antarbank'].includes(page.to);
  return (
    <div className="min-h-screen min-h-[100dvh] md:h-screen md:h-[100dvh] md:min-h-0 md:flex md:overflow-hidden">
      <Sidebar />
      <main className="flex-1 min-w-0 md:overflow-y-auto overscroll-y-none md:[scrollbar-gutter:stable]">        
        <header className="md:sticky top-0 z-10 bg-[#F4F7FC]/95 border-b border-slate-200 px-4 lg:px-6 py-3 flex flex-wrap lg:flex-nowrap items-center gap-3 lg:h-[84px]">
          <div className="mr-auto min-w-0">
            <h1 className="text-[22px] leading-tight font-bold text-navy truncate">{page.title}</h1>
            <p className="text-[13px] text-slate-500 truncate">{page.desc}</p>
          </div>
          <div className="w-[328px] shrink-0 flex justify-end">
            {!meta ? null : ownDate
              ? <span className="w-full h-10 flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-100 text-sm font-medium text-slate-600"><CalendarDays size={16} />{periodLabel(period)}</span>
              : <PeriodSelector compact value={period} onChange={setPeriod} />}
          </div>
          <div className="relative shrink-0">
            <button aria-label="Notifikasi" aria-expanded={note} onClick={() => setNote(!note)} className="btn !px-2.5"><Bell size={18} /></button>
            {note && <p className="card absolute right-0 top-12 w-52 !p-3 z-10">Belum ada notifikasi.</p>}
          </div>
        </header>
        <div className="p-4 lg:px-6 space-y-4 max-w-[1600px] mx-auto">
          <ErrorState key={page.to}>
            {failed ? <div role="alert" className="card text-center py-16">API atau database tidak dapat dihubungi. <button className="btn ml-3" onClick={() => location.reload()}>Muat ulang</button></div>
              : meta ? <Outlet context={{ period, setPeriod, meta }} />
              : <p role="status" className="card text-center text-slate-500 py-16">Memuat data…</p>}
          </ErrorState>
        </div>
      </main>
    </div>
  );
}