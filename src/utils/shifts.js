export const SHIFTS = [
  { name: 'Shift 1', time: '07.00 – 15.00', color: '#175CD3' },
  { name: 'Shift 2', time: '15.00 – 23.00', color: '#0D9488' },
  { name: 'Shift 3', time: '23.00 – 07.00', color: '#7C6BC4' },
];
export const shiftOf = (h) => (h >= 7 && h < 15 ? 0 : h >= 15 && h < 23 ? 1 : 2);