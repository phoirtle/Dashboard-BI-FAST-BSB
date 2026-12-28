import {useState} from 'react';import {NavLink,Outlet,useLocation} from 'react-router-dom';
import {Home,ClipboardList,BarChart3,Clock,Bell,User,LogOut,Waves,Database} from 'lucide-react';
const menu=[['/','Dashboard',Home,'Dashboard Transaksi BI-FAST','Ringkasan dan monitoring transaksi BI-FAST Bank Sumsel Babel'],
['/transaksi','Monitoring Transaksi',ClipboardList,'Monitoring Transaksi BI-FAST','Pencarian dan penelusuran transaksi BI-FAST Bank Sumsel Babel'],
['/antarbank','Analisis Antarbank',BarChart3,'Analisis Antarbank BI-FAST','Analisis distribusi dan arus transaksi antarbank'],
['/shift','Monitoring Shift',Clock,'Monitoring Shift BI-FAST','Analisis transaksi berdasarkan shift operasional']];
import logoBsb from '../assets/logo-bsb.png';

export default function Layout(){
const {pathname}=useLocation();const [date,setDate]=useState('2026-12-22');const [note,setNote]=useState(false);
const page=menu.find(m=>m[0]!=='/'&&pathname.startsWith(m[0]))||menu[0];
return <div className="min-h-screen md:min-h-0 md:h-[calc(100vh/0.8)] md:flex md:overflow-hidden">
<aside className="md:w-56 md:h-full md:overflow-y-auto shrink-0 bg-gradient-to-b from-navy via-[#052a70] to-[#04317f] text-white p-3 flex flex-col">
<div className="flex items-center justify-center gap-2.5 py-2">
  <img 
    src={logoBsb} 
    alt="Bank Sumsel Babel" 
    className="h-9 w-auto object-contain shrink-0" 
  />
  <span className="font-extrabold leading-none whitespace-nowrap text-s">
    BANK SUMSEL BABEL
  </span>
</div>
<p className="text-center font-bold py-3 border-b border-white/20">BI-FAST Monitoring</p>
<nav className="flex md:flex-col gap-1 mt-3 overflow-x-auto">{menu.map(([to,l,I])=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold whitespace-nowrap ${isActive?'bg-brand':'hover:bg-white/10'}`}><I size={20}/>{l}</NavLink>)}</nav>
<div className="hidden md:flex items-center gap-2 mt-auto pt-3 border-t border-white/20 text-sm"><User className="bg-blue-200 text-navy rounded-full p-1" size={34}/><div className="flex-1"><b>Operator</b><br/>Divisi Operasional</div><LogOut size={20}/></div>
</aside>
<main className="flex-1 min-w-0 md:h-full md:overflow-y-auto overscroll-none p-4 md:px-5 space-y-3">
<header className="md:sticky -top-4 z-10 bg-[#eef4fd] -mt-4 -mx-4 px-4 py-3 md:-mx-5 md:px-5 flex flex-wrap items-center gap-3"><div className="mr-auto"><h1 className="text-3xl font-extrabold">{page[3]}</h1><p className="font-semibold">{page[4]}</p></div>
<span className="flex items-center gap-2 text-xs bg-blue-100 rounded-full px-3 py-2"><Database size={15}/>Data dummy, database belum terhubung</span>
<input type="date" className="input !w-44" value={date} onChange={e=>setDate(e.target.value)}/>
<div className="relative"><button aria-label="Notifikasi" onClick={()=>setNote(!note)} className="bg-white rounded-full p-2 shadow"><Bell size={20}/></button>{note&&<p className="card absolute right-0 top-11 w-48 text-sm z-10">Belum ada notifikasi.</p>}</div>
<User className="bg-brand text-white rounded-full p-2" size={38}/></header>
{date==='2026-12-22'?<Outlet context={{date,setDate}}/>:<div className="card text-center py-16">Tidak ada data dummy untuk tanggal ini. <button className="btn ml-3" onClick={()=>setDate('2026-12-22')}>Kembali ke 22 Desember 2026</button></div>}
</main></div>}
