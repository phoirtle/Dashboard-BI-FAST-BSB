import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, BarChart3, Clock, User } from 'lucide-react';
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
  return (
    <aside className="relative md:w-60 md:h-full md:overflow-y-auto overscroll-y-none shrink-0 bg-navy text-white p-4 flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
        <img src={logoBsb} alt="Logo Bank Sumsel Babel" className="h-11 w-auto object-contain shrink-0" />
        <div className="leading-tight">
          <p className="font-bold text-[13px]">Bank Sumsel Babel</p>
          <p className="text-xs text-blue-200">BI-FAST Monitoring</p>
        </div>
      </div>

      <nav className="relative z-10 flex md:flex-col gap-1 mt-4 overflow-x-auto">
        {menu.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 h-11 font-medium whitespace-nowrap transition-colors ${isActive ? 'bg-brand text-white' : 'text-blue-100 hover:bg-white/10'}`}>
            <Icon size={18} />{label}
          </NavLink>
        ))}
      </nav>
      <Motif />
      <div className="relative hidden md:flex items-center gap-3 mt-auto pt-4 border-t border-white/10">
        <User size={36} className="rounded-full bg-white/10 p-2" />
        <div className="leading-tight"><p className="font-semibold">Operator</p><p className="text-xs text-blue-200">Divisi Operasional</p></div>
      </div>
    </aside>
  );
}