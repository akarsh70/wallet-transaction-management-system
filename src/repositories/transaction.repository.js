const { pool } = require('../config/db');

async function insertTransaction(
  { reference, walletId, counterpartyWalletId, type, amount, status },
  connection
) {
  const [result] = await connection.execute(
    `INSERT INTO transactions
       (reference, wallet_id, counterparty_wallet_id, type, amount, status)
     VALUES (:reference, :walletId, :counterpartyWalletId, :type, :amount, :status)`,
    { reference, walletId, counterpartyWalletId, type, amount, status }
  );
  return result.insertId;
}

async function existsByReference(reference, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT id FROM transactions WHERE reference = :reference LIMIT 1`,
    { reference }
  );
  return Boolean(rows[0]);
}

async function bulkInsert(rows, connection) {
  const values = rows.map((row) => [
    row.reference,
    row.walletId,
    row.counterpartyWalletId,
    row.type,
    row.amount,
    row.status
  ]);
  const [result] = await connection.query(
    `INSERT IGNORE INTO transactions
       (reference, wallet_id, counterparty_wallet_id, type, amount, status)
     VALUES ?`,
    [values]
  );
  return result.affectedRows;
}

async function findByWallet({ walletId, type, dateFrom, dateTo, sort, limit, offset }, executor = pool) {
  const filters = ['wallet_id = ?', 'deleted_at IS NULL'];
  const params = [walletId];

  if (type) {
    filters.push('type = ?');
    params.push(type);
  }
  if (dateFrom) {
    filters.push('created_at >= ?');
    params.push(dateFrom);
  }
  if (dateTo) {
    filters.push('created_at <= ?');
    params.push(dateTo);
  }

  const whereClause = filters.join(' AND ');
  const order = sort === 'asc' ? 'ASC' : 'DESC';

  const [rows] = await executor.query(
    `SELECT id, reference, wallet_id, counterparty_wallet_id, type, amount, status, created_at
     FROM transactions
     WHERE ${whereClause}
     ORDER BY created_at ${order}, id ${order}
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await executor.query(
    `SELECT COUNT(*) AS total FROM transactions WHERE ${whereClause}`,
    params
  );
  return { rows, total };
}

async function listAll({ type, dateFrom, dateTo, sort, limit, offset }, executor = pool) {
  const filters = ['deleted_at IS NULL'];
  const params = [];

  if (type) {
    filters.push('type = ?');
    params.push(type);
  }
  if (dateFrom) {
    filters.push('created_at >= ?');
    params.push(dateFrom);
  }
  if (dateTo) {
    filters.push('created_at <= ?');
    params.push(dateTo);
  }

  const whereClause = filters.join(' AND ');
  const order = sort === 'asc' ? 'ASC' : 'DESC';

  const [rows] = await executor.query(
    `SELECT id, reference, wallet_id, counterparty_wallet_id, type, amount, status, created_at
     FROM transactions
     WHERE ${whereClause}
     ORDER BY created_at ${order}, id ${order}
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await executor.query(
    `SELECT COUNT(*) AS total FROM transactions WHERE ${whereClause}`,
    params
  );
  return { rows, total };
}

module.exports = {
  insertTransaction,
  existsByReference,
  bulkInsert,
  findByWallet,
  listAll
};
