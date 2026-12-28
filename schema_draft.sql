CREATE TABLE banks (code VARCHAR(10) PRIMARY KEY, name VARCHAR(100) NOT NULL);
CREATE TABLE transactions (
  id VARCHAR(20) PRIMARY KEY, ref_no VARCHAR(30) UNIQUE NOT NULL,
  created_at DATETIME NOT NULL, bank_from VARCHAR(10) NOT NULL, bank_to VARCHAR(10) NOT NULL,
  amount DECIMAL(18,2) NOT NULL, response_code CHAR(2), status ENUM('Sukses','Pending','Gagal') NOT NULL,
  INDEX (created_at), FOREIGN KEY (bank_from) REFERENCES banks(code), FOREIGN KEY (bank_to) REFERENCES banks(code)
);
