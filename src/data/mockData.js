// DATA DUMMY. Hanya 22 Desember 2026. Dibuat deterministik per transaksi agar semua
// halaman menghitung dari sumber yang sama (24.850 transaksi, Rp48,6 miliar).
const shifts = [
    { name: 'Shift 1', time: '07.00 – 15.00', total: 11650, in: 6300, out: 5350, nominal: 22.8e9, color: '#175CD3' },
    { name: 'Shift 2', time: '15.00 – 23.00', total: 9950, in: 5400, out: 4550, nominal: 19.4e9, color: '#0D9488' },
    { name: 'Shift 3', time: '23.00 – 07.00', total: 3250, in: 1720, out: 1530, nominal: 6.4e9, color: '#7C6BC4' }];
export const shiftOf = h => h >= 7 && h < 15 ? 0 : h >= 15 && h < 23 ? 1 : 2;
// Pola per jam (dummy), diskalakan agar jumlahnya sama persis dengan total tiap shift.
const pola = [180, 190, 220, 300, 420, 540, 720, 980, 1420, 1900, 2100, 1750, 1350, 1120, 1350, 1520, 1370, 1270, 1230, 1100, 880, 720, 540, 300];
const nilai = pola.slice();
shifts.forEach((s, k) => {
    const jam = pola.map((_, h) => h).filter(h => shiftOf(h) === k), jumlah = jam.reduce((a, h) => a + pola[h], 0);
    jam.forEach(h => nilai[h] = Math.round(pola[h] * s.total / jumlah));
    const puncak = jam.reduce((a, h) => pola[h] > pola[a] ? h : a, jam[0]);
    nilai[puncak] += s.total - jam.reduce((a, h) => a + nilai[h], 0);
});
const hourly = nilai.map((v, i) => ({ jam: String(i).padStart(2, '0'), v }));
export const SHIFTS = shifts.map(({ name, time, color }) => ({ name, time, color }));
export const BANKS = ['BRI', 'BCA', 'Mandiri', 'BNI', 'BSI'];
const bank = { // [jumlah, nominal] per arah
    BRI: { in: [3996, 8.064e9], out: [3404, 6.516e9] }, BCA: { in: [3564, 7.035e9], out: [3036, 5.685e9] },
    Mandiri: { in: [2754, 5.575e9], out: [2346, 4.505e9] }, BNI: { in: [1890, 3.861e9], out: [1610, 3.119e9] },
    BSI: { in: [1216, 2.345e9], out: [1034, 1.895e9] }
};

let seed = 2612;
const acak = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const kocok = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const dua = n => String(n).padStart(2, '0');

function buat() {
    const rows = [];
    ['in', 'out'].forEach(dir => {
        const antre = kocok(BANKS.flatMap(b => Array(bank[b][dir][0]).fill(b)));
        let n = 0;
        shifts.forEach((s, k) => {
            const jam = hourly.map((_, h) => h).filter(h => shiftOf(h) === k);
            // porsi incoming per jam; sisa pembulatan masuk ke jam terakhir
            const masuk = jam.map(h => Math.round(hourly[h].v * s.in / s.total));
            masuk[masuk.length - 1] += s.in - masuk.reduce((a, v) => a + v, 0);
            jam.forEach((h, x) => {
                const jumlah = dir === 'in' ? masuk[x] : hourly[h].v - masuk[x];
                for (let i = 0; i < jumlah; i++) {
                    const b = antre[n++];
                    rows.push({
                        k, dir, bank: b, waktu: `${dua(h)}:${dua(Math.floor(acak() * 60))}:${dua(Math.floor(acak() * 60))}`,
                        from: dir === 'in' ? b : 'BSB', to: dir === 'in' ? 'BSB' : b, bobot: .2 + acak() * 1.8
                    });
                }
            });
        });
    });
    // Nominal: tepat per bank, arah, dan shift (kelipatan Rp1.000).
    BANKS.forEach(b => ['in', 'out'].forEach(dir => {
        let sisa = bank[b][dir][1];
        shifts.forEach((s, k) => {
            const sel = rows.filter(r => r.bank === b && r.dir === dir && r.k === k);
            const target = k === 2 ? sisa : Math.round(bank[b][dir][1] * s.nominal / 48.6e9 / 1000) * 1000;
            sisa -= target;
            const w = sel.reduce((a, r) => a + r.bobot, 0);
            let pakai = 0;
            sel.forEach((r, i) => { r.amount = i === sel.length - 1 ? target - pakai : Math.round(target * r.bobot / w / 1000) * 1000; pakai += r.amount; });
        });
    }));
    return rows.sort((a, b) => a.waktu.localeCompare(b.waktu)).map((r, i) => {
        const no = String(i + 1).padStart(5, '0');
        return { id: 'BF261222' + no, ref: 'RB261222' + no + '58731', date: '2026-12-22', waktu: r.waktu, from: r.from, to: r.to, amount: r.amount, status: 'Sukses', code: '00' };
    });
}
export const transactions = buat();
