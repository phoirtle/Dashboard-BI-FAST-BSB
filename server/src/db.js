import mysql from 'mysql2/promise';
import { config } from './config.js';
export const pool = mysql.createPool({ ...config.db, charset: 'utf8mb4', dateStrings: true, connectionLimit: 8,
  // Login MySQL 8 tanpa TLS hanya diizinkan ke server lokal.
  allowPublicKeyRetrieval: ['127.0.0.1', 'localhost'].includes(config.db.host) });