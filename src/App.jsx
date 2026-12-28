import {Routes,Route,Navigate} from 'react-router-dom';
import Layout from './components/Layout';import Overview from './pages/DashboardOverview';import Monitoring from './pages/MonitoringTransaksi';
import Analitik from './pages/AnalitikAntarbank';import Shift from './pages/MonitoringShift';
export default function App(){return <Routes><Route element={<Layout/>}>
<Route index element={<Overview/>}/><Route path="transaksi/:id?" element={<Monitoring/>}/>
<Route path="antarbank" element={<Analitik/>}/><Route path="shift" element={<Shift/>}/><Route path="*" element={<Navigate to="/"/>}/>
</Route></Routes>}
