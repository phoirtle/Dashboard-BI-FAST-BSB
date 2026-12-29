// Ganti isi fungsi dengan fetch() saat backend Express + MySQL (XAMPP) siap.
import { transactions } from '../data/mockData';
// GET http://localhost:3000/api/transactions
export async function getTransactions(){return transactions}