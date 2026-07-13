const { pool } = require('../config/db');

async function createUser({ name, email, passwordHash, role }, executor = pool) {
  const [result] = await executor.execute(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES (:name, :email, :passwordHash, :role)`,
    { name, email, passwordHash, role }
  );
  return result.insertId;
}

async function findByEmail(email, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT id, name, email, password_hash, role, created_at
     FROM users
     WHERE email = :email AND deleted_at IS NULL
     LIMIT 1`,
    { email }
  );
  return rows[0] || null;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.execute(
    `SELECT id, name, email, role, created_at
     FROM users
     WHERE id = :id AND deleted_at IS NULL
     LIMIT 1`,
    { id }
  );
  return rows[0] || null;
}

async function listUsers({ limit, offset }, executor = pool) {
  const [rows] = await executor.query(
    `SELECT id, name, email, role, created_at
     FROM users
     WHERE deleted_at IS NULL
     ORDER BY id DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  const [[{ total }]] = await executor.query(
    `SELECT COUNT(*) AS total FROM users WHERE deleted_at IS NULL`
  );
  return { rows, total };
}

module.exports = { createUser, findByEmail, findById, listUsers };
