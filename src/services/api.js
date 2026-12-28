// Ganti isi fungsi dengan fetch() saat backend Express + MySQL (XAMPP) siap.
import * as db from '../data/mockData';
// GET http://localhost:3000/api/summary?date=2026-12-22
export async function getSummary(){return {...db.summary,hourly:db.hourly}}
// GET http://localhost:3000/api/transactions
export async function getTransactions(){return db.transactions}
// GET http://localhost:3000/api/banks/analytics
export async function getBankAnalytics(){return db.banks}
// GET http://localhost:3000/api/shifts
export async function getShiftLogs(){return db.shifts}
