function toTransactionResponse(row) {
  if (!row) return null;
  return {
    id: row.id,
    reference: row.reference,
    walletId: row.wallet_id,
    counterpartyWalletId: row.counterparty_wallet_id,
    type: row.type,
    amount: row.amount,
    status: row.status,
    createdAt: row.created_at
  };
}

module.exports = { toTransactionResponse };
