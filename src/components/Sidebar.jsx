import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  FileText,
  BarChart3,
  Clock,
} from 'lucide-react';
import logoBsb from '../assets/logo-bsb.png';

const menus = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/monitoring-transaksi', label: 'Monitoring Transaksi', icon: Activity },
  { to: '/detail-transaksi', label: 'Detail Transaksi', icon: FileText },
  { to: '/analitik-antarbank', label: 'Analitik Antarbank', icon: BarChart3 },
  { to: '/monitoring-shift', label: 'Monitoring Shift', icon: Clock },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 h-screen w-64 shrink-0 flex flex-col ...">      {/* Logo */}
      <div className="flex items-center justify-center gap-2.5 py-5 px-4 border-b border-blue-50">
        <img
          src={logoBsb}
          alt="Bank Sumsel Babel"
          className="h-9 w-auto object-contain shrink-0"
        />
        <span className="font-extrabold italic leading-tight whitespace-nowrap text-sm">
          BANK<br />SUMSEL BABEL
        </span>
      </div>

      {/* Menu Navigasi */}
      <nav className="flex-1 p-3 space-y-1">
        {menus.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}