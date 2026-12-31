import { useEffect, useState } from 'react';

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('API ' + res.status);
  return res.json();
}

// url null = tidak mengambil data. keep = data lama tetap tampil selama memuat yang baru
// (hanya aman untuk daftar; grafik butuh data yang sesuai dengan periodenya).
export function useApi(url, keep = false) {
  const [state, set] = useState({});
  useEffect(() => {
    if (!url) return;
    let active = true;
    get(url).then((data) => active && set({ url, data })).catch((error) => active && set({ url, error }));
    return () => { active = false; };
  }, [url]);
  if (state.error && state.url === url) throw state.error;
  return url && (keep || state.url === url) ? state.data : undefined;
}
export const getPeriods = () => get('/api/periods');