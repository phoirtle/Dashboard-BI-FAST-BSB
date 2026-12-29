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
  return (
    <aside className={`relative ${tutup ? 'md:w-[76px]' : 'md:w-60'} md:h-full md:overflow-y-auto overscroll-y-none shrink-0 bg-navy text-white p-4 flex flex-col overflow-hidden transition-[width] duration-300`}>
            <div className={`flex items-center gap-3 pb-4 border-b border-white/10 ${tutup ? 'md:justify-center' : ''}`}>
        {tutup ? (
          <button type="button" onClick={() => setTutup(false)} aria-label="Buka sidebar" title="Buka sidebar" className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/10">
            <img src={logoBsb} alt="" className="h-11 w-auto object-contain transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0" />
            <PanelLeftOpen size={20} className="absolute opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
          </button>
        ) : (
          <img src={logoBsb} alt="Logo Bank Sumsel Babel" className="h-11 w-auto object-contain shrink-0" />
        )}
        <div className={`leading-tight ${tutup ? 'md:hidden' : ''}`}>
          <p className="font-bold text-[13px]">Bank Sumsel Babel</p>
          <p className="text-xs text-blue-200">BI-FAST Monitoring</p>
        </div>
        {!tutup && (
          <button type="button" onClick={() => setTutup(true)} aria-label="Tutup sidebar" title="Tutup sidebar" className="hidden md:block ml-auto shrink-0 rounded-lg p-1.5 text-blue-100 hover:bg-white/10">
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>

      <nav className="relative z-10 flex md:flex-col gap-1 mt-4 overflow-x-auto">
        {menu.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} title={tutup ? label : undefined} className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 h-11 font-medium whitespace-nowrap transition-colors ${tutup ? 'md:justify-center md:px-0' : ''} ${isActive ? 'bg-brand text-white' : 'text-blue-100 hover:bg-white/10'}`}>
            <Icon size={18} className="shrink-0" /><span className={tutup ? 'md:sr-only' : ''}>{label}</span>
          </NavLink>
        ))}
      </nav>
      {!tutup && <Motif />}
      <div className={`relative hidden md:flex items-center gap-3 mt-auto pt-4 border-t border-white/10 ${tutup ? 'justify-center' : ''}`}>
        <User size={36} className="shrink-0 rounded-full bg-white/10 p-2" />
        <div className={`leading-tight ${tutup ? 'hidden' : ''}`}><p className="font-semibold">Operator</p><p className="text-xs text-blue-200">Divisi Operasional</p></div>
      </div>
    </aside>
  );
}