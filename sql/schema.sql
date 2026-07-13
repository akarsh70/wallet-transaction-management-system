CREATE DATABASE IF NOT EXISTS wallet_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wallet_system;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  deleted_at DATETIME NULL DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_deleted_at (deleted_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wallets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  balance DECIMAL(20, 2) NOT NULL DEFAULT 0.00,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  deleted_at DATETIME NULL DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_wallets_user_id (user_id),
  CONSTRAINT chk_wallets_balance_non_negative CHECK (balance >= 0),
  CONSTRAINT fk_wallets_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference VARCHAR(100) NOT NULL,
  wallet_id BIGINT UNSIGNED NOT NULL,
  counterparty_wallet_id BIGINT UNSIGNED NULL DEFAULT NULL,
  type ENUM('deposit', 'withdraw', 'transfer_in', 'transfer_out') NOT NULL,
  amount DECIMAL(20, 2) NOT NULL,
  status ENUM('pending', 'completed', 'failed') NOT NULL DEFAULT 'completed',
  deleted_at DATETIME NULL DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_transactions_reference (reference),
  KEY idx_transactions_wallet_created (wallet_id, created_at),
  KEY idx_transactions_type (type),
  CONSTRAINT chk_transactions_amount_positive CHECK (amount > 0),
  CONSTRAINT fk_transactions_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id),
  CONSTRAINT fk_transactions_counterparty FOREIGN KEY (counterparty_wallet_id) REFERENCES wallets (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ledger_entries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  transaction_id BIGINT UNSIGNED NOT NULL,
  wallet_id BIGINT UNSIGNED NOT NULL,
  entry_type ENUM('debit', 'credit') NOT NULL,
  amount DECIMAL(20, 2) NOT NULL,
  balance_after DECIMAL(20, 2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ledger_wallet (wallet_id),
  KEY idx_ledger_transaction (transaction_id),
  CONSTRAINT fk_ledger_transaction FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  CONSTRAINT fk_ledger_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id)
) ENGINE=InnoDB;

INSERT INTO users (name, email, password_hash, role)
VALUES ('System Admin', 'admin@wallet.local', '$2b$12$7R1yXx7cCgiZJDzuNUTdteijDiPQVbbbTL1aMcuhQnwefjPQBPhXO', 'admin')
ON DUPLICATE KEY UPDATE email = email;

INSERT INTO wallets (user_id, currency)
SELECT id, 'INR' FROM users WHERE email = 'admin@wallet.local'
ON DUPLICATE KEY UPDATE user_id = user_id;
