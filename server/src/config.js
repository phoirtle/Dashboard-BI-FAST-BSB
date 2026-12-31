const e = process.env;
export const config = {
  port: +(e.PORT || 3000),
  bsb: e.BSB_BANK_CODE || 'BSSPIDSP',
  status: e.TX_STATUS ?? 'Successful',
  db: { host: e.DB_HOST || '127.0.0.1', port: +(e.DB_PORT || 3306), user: e.DB_USER, password: e.DB_PASSWORD, database: e.DB_NAME || 'bifast' },
};