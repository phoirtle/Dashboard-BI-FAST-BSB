// Nama singkat dan panjang per kode BIC. Kode yang belum terdaftar tampil apa adanya.
const BANKS = {
  BSSPIDSP: ['BSB', 'Bank Sumsel Babel'], BRINIDJA: ['BRI', 'Bank Rakyat Indonesia'], CENAIDJA: ['BCA', 'Bank Central Asia'],
  BMRIIDJA: ['Mandiri', 'Bank Mandiri'], BNINIDJA: ['BNI', 'Bank Negara Indonesia'], BSMDIDJA: ['BSI', 'Bank Syariah Indonesia'],
  BNIAIDJA: ['CIMB Niaga', 'Bank CIMB Niaga'], BDINIDJA: ['Danamon', 'Bank Danamon'], BTANIDJA: ['BTN', 'Bank Tabungan Negara'],
  MUABIDJA: ['Muamalat', 'Bank Muamalat'], JAGBIDJA: ['Jago', 'Bank Jago'], DANAIDJ1: ['DANA', 'DANA Indonesia'],
};
export const bankName = (code) => BANKS[code]?.[0] ?? code;
export const bankFull = (code) => BANKS[code]?.[1] ?? code;