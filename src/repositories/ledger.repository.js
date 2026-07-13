async function insertEntry(
  { transactionId, walletId, entryType, amount, balanceAfter },
  connection
) {
  await connection.execute(
    `INSERT INTO ledger_entries
       (transaction_id, wallet_id, entry_type, amount, balance_after)
     VALUES (:transactionId, :walletId, :entryType, :amount, :balanceAfter)`,
    { transactionId, walletId, entryType, amount, balanceAfter }
  );
}

module.exports = { insertEntry };
