function toWalletResponse(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    balance: row.balance,
    currency: row.currency,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

module.exports = { toWalletResponse };
