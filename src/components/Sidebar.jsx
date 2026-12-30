import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, BarChart3, Clock, User, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import logoBsb from '../assets/logo-bsb.png';

export const menu = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, title: 'Dashboard Transaksi BI-FAST', desc: 'Ringkasan transaksi BI-FAST Bank Sumsel Babel' },
  { to: '/transaksi', label: 'Monitoring Transaksi', icon: ClipboardList, title: 'Monitoring Transaksi', desc: 'Pencarian dan penelusuran transaksi BI-FAST' },
  { to: '/antarbank', label: 'Analisis Antarbank', icon: BarChart3, title: 'Analisis Antarbank', desc: 'Distribusi dan arus transaksi antarbank' },
  { to: '/shift', label: 'Monitoring Shift', icon: Clock, title: 'Monitoring Shift', desc: 'Transaksi berdasarkan shift operasional' },
];

// Ornamen abstrak terinspirasi jembatan dan aliran sungai di Palembang.
function Motif() {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 150" className="hidden md:block absolute bottom-16 left-0 w-full opacity-[.13] pointer-events-none" fill="none" stroke="#fff" strokeWidth="1.5">
      {[55, 165].map((x) => <path key={x} d={`M${x} 110V20h20v90M${x} 20l20 22-20 22 20 22M${x + 20} 20l-20 22 20 22-20 22`} />)}
      <path d="M0 104h240M0 110h240M0 104Q35 92 55 40M75 40Q120 120 165 40M185 40Q205 92 240 104" />
      <path d="M0 128q30-8 60 0t60 0 60 0 60 0M0 142q30-8 60 0t60 0 60 0 60 0" />
    </svg>
  );
}

export default function Sidebar() {
  const [tutup, setTutup] = useState(false);
  // Teks selalu dirender di posisi tetap; saat ditutup hanya dipudarkan dan terpotong lebar sidebar.
  const teks = `whitespace-nowrap transition-opacity duration-200 ${tutup ? 'md:opacity-0' : 'md:delay-100'}`;
  return (
    <aside className={`relative ${tutup ? 'md:w-[76px]' : 'md:w-64'} md:h-full md:overflow-y-auto md:overflow-x-hidden overscroll-y-none shrink-0 bg-navy text-white flex flex-col overflow-hidden transition-[width] duration-300 ease-in-out motion-reduce:transition-none`}>
      {/* Tinggi 88px sama dengan header halaman agar garis bawahnya sejajar. */}
      <div className="relative h-[88px] shrink-0 border-b border-white/10">
        <button type="button" disabled={!tutup} onClick={() => setTutup(false)} aria-label="Buka sidebar" title={tutup ? 'Buka sidebar' : undefined}
          className="group absolute left-3 top-[18px] flex h-[52px] w-[52px] items-center justify-center rounded-lg enabled:hover:bg-white/10">
          <img src={logoBsb} alt="Logo Bank Sumsel Babel" className={`h-11 w-auto object-contain ${tutup ? 'group-hover:opacity-0 group-focus-visible:opacity-0' : ''}`} />
          {tutup && <PanelLeftOpen size={24} className="absolute opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />}
        </button>
        <div className={`absolute left-[68px] top-1/2 -translate-y-1/2 leading-tight ${teks}`}>
          <p className="font-bold text-[13px]">Bank Sumsel Babel</p>
          <p className="text-xs text-blue-200">BI-FAST Monitoring</p>
        </div>
        <button type="button" onClick={() => setTutup(true)} aria-label="Tutup sidebar" title="Tutup sidebar"
          className={`hidden md:block absolute left-[212px] top-7 rounded-lg p-1.5 text-blue-100 hover:bg-white/10 ${tutup ? 'md:invisible' : ''}`}>
          <PanelLeftClose size={20} />
        </button>
      </div>

      <nav className="relative z-10 flex md:flex-col gap-1.5 p-3 overflow-x-auto md:overflow-x-hidden">
        {menu.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} title={tutup ? label : undefined} className={({ isActive }) =>
            `flex items-center shrink-0 overflow-hidden rounded-lg h-[52px] pr-3 md:pr-0 font-medium transition-colors ${isActive ? 'bg-brand text-white' : 'text-blue-50 hover:bg-white/10'}`}>
            <span className="flex w-[52px] shrink-0 justify-center"><Icon size={24} strokeWidth={2} /></span>
            <span className={teks}>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className={`transition-opacity duration-200 ${tutup ? 'opacity-0' : ''}`}><Motif /></div>
      <div className="relative hidden md:flex items-center shrink-0 mt-auto mx-3 py-3 border-t border-white/10">
        <span className="flex w-[52px] shrink-0 justify-center"><User size={40} className="rounded-full bg-white/10 p-2" /></span>
        <div className={`leading-tight ${teks}`}><p className="font-semibold">Operator</p><p className="text-xs text-blue-200">Divisi Operasional</p></div>
      </div>
    </aside>
  );
}
