const fs = require('fs/promises');
const userRepository = require('../repositories/user.repository');
const walletRepository = require('../repositories/wallet.repository');
const transactionRepository = require('../repositories/transaction.repository');
const { importTransactionsFromFile } = require('../imports/transactionImport');
const { toUserResponse } = require('../models/user.model');
const { toWalletResponse } = require('../models/wallet.model');
const { toTransactionResponse } = require('../models/transaction.model');
const { buildMeta } = require('./transaction.service');
const ApiError = require('../utils/ApiError');

async function listUsers({ page, limit }) {
  const offset = (page - 1) * limit;
  const { rows, total } = await userRepository.listUsers({ limit, offset });
  return { users: rows.map(toUserResponse), meta: buildMeta(total, page, limit) };
}

async function listWallets({ page, limit }) {
  const offset = (page - 1) * limit;
  const { rows, total } = await walletRepository.listWallets({ limit, offset });
  return { wallets: rows.map(toWalletResponse), meta: buildMeta(total, page, limit) };
}

async function listTransactions({ type, dateFrom, dateTo, sort, page, limit }) {
  const offset = (page - 1) * limit;
  const { rows, total } = await transactionRepository.listAll({
    type,
    dateFrom,
    dateTo,
    sort,
    limit,
    offset
  });
  return { transactions: rows.map(toTransactionResponse), meta: buildMeta(total, page, limit) };
}

async function bulkUploadTransactions(file) {
  if (!file) {
    throw new ApiError(400, 'CSV file is required');
  }
  try {
    return await importTransactionsFromFile(file.path);
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}

module.exports = { listUsers, listWallets, listTransactions, bulkUploadTransactions };
