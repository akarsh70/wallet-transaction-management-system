const { pool } = require('../config/db');

async function createWallet({ userId, currency }, executor = pool) {
  const [result] = await executor.execute(
    `INSERT INTO wallets (user_id, balance, currency)
     VALUES (:userId, 0, :currency)`,
    { userId, currency }
  );
  return result.insertId;
}

async function findByUserId(userId, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT id, user_id, balance, currency, created_at, updated_at
     FROM wallets
     WHERE user_id = :userId AND deleted_at IS NULL
     LIMIT 1`,
    { userId }
  );
  return rows[0] || null;
}

async function findByIdForUpdate(walletId, connection) {
  const [rows] = await connection.execute(
    `SELECT id, user_id, balance, currency
     FROM wallets
     WHERE id = :walletId AND deleted_at IS NULL
     FOR UPDATE`,
    { walletId }
  );
  return rows[0] || null;
}

async function lockWalletsByUserIds(userIds, connection) {
  const placeholders = userIds.map(() => '?').join(', ');
  const [rows] = await connection.query(
    `SELECT id, user_id, balance, currency
     FROM wallets
     WHERE user_id IN (${placeholders}) AND deleted_at IS NULL
     ORDER BY id
     FOR UPDATE`,
    userIds
  );
  return rows;
}

async function updateBalance(walletId, newBalance, connection) {
  await connection.execute(
    `UPDATE wallets SET balance = :newBalance WHERE id = :walletId`,
    { newBalance, walletId }
  );
}

async function listWallets({ limit, offset }, executor = pool) {
  const [rows] = await executor.query(
    `SELECT id, user_id, balance, currency, created_at, updated_at
     FROM wallets
     WHERE deleted_at IS NULL
     ORDER BY id DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  const [[{ total }]] = await executor.query(
    `SELECT COUNT(*) AS total FROM wallets WHERE deleted_at IS NULL`
  );
  return { rows, total };
}

module.exports = {
  createWallet,
  findByUserId,
  findByIdForUpdate,
  lockWalletsByUserIds,
  updateBalance,
  listWallets
};
