const walletRepository = require('../repositories/wallet.repository');
const transactionRepository = require('../repositories/transaction.repository');
const { toTransactionResponse } = require('../models/transaction.model');
const ApiError = require('../utils/ApiError');

function buildMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 0
  };
}

async function getHistory({ userId, type, dateFrom, dateTo, sort, page, limit }) {
  const wallet = await walletRepository.findByUserId(userId);
  if (!wallet) {
    throw new ApiError(404, 'Wallet not found');
  }

  const offset = (page - 1) * limit;
  const { rows, total } = await transactionRepository.findByWallet({
    walletId: wallet.id,
    type,
    dateFrom,
    dateTo,
    sort,
    limit,
    offset
  });

  return {
    transactions: rows.map(toTransactionResponse),
    meta: buildMeta(total, page, limit)
  };
}

module.exports = { getHistory, buildMeta };
