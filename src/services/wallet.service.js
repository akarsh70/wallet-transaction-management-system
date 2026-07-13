const { withTransaction } = require('../config/db');
const walletRepository = require('../repositories/wallet.repository');
const transactionRepository = require('../repositories/transaction.repository');
const ledgerRepository = require('../repositories/ledger.repository');
const { toWalletResponse } = require('../models/wallet.model');
const ApiError = require('../utils/ApiError');

function round(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function handleDuplicate(error) {
  if (error && error.code === 'ER_DUP_ENTRY') {
    throw new ApiError(409, 'Duplicate transaction reference');
  }
  throw error;
}

async function getWallet(userId) {
  const wallet = await walletRepository.findByUserId(userId);
  if (!wallet) {
    throw new ApiError(404, 'Wallet not found');
  }
  return toWalletResponse(wallet);
}

async function deposit({ userId, amount, reference }) {
  try {
    return await withTransaction(async (connection) => {
      const wallet = await walletRepository.findByUserId(userId, connection);
      if (!wallet) {
        throw new ApiError(404, 'Wallet not found');
      }

      const lockedWallet = await walletRepository.findByIdForUpdate(wallet.id, connection);
      const newBalance = round(Number(lockedWallet.balance) + amount);
      await walletRepository.updateBalance(lockedWallet.id, newBalance, connection);

      const transactionId = await transactionRepository.insertTransaction(
        {
          reference,
          walletId: lockedWallet.id,
          counterpartyWalletId: null,
          type: 'deposit',
          amount,
          status: 'completed'
        },
        connection
      );

      await ledgerRepository.insertEntry(
        {
          transactionId,
          walletId: lockedWallet.id,
          entryType: 'credit',
          amount,
          balanceAfter: newBalance
        },
        connection
      );

      return { balance: newBalance, transactionId, reference };
    });
  } catch (error) {
    return handleDuplicate(error);
  }
}

async function withdraw({ userId, amount, reference }) {
  try {
    return await withTransaction(async (connection) => {
      const wallet = await walletRepository.findByUserId(userId, connection);
      if (!wallet) {
        throw new ApiError(404, 'Wallet not found');
      }

      const lockedWallet = await walletRepository.findByIdForUpdate(wallet.id, connection);
      if (Number(lockedWallet.balance) < amount) {
        throw new ApiError(422, 'Insufficient balance');
      }

      const newBalance = round(Number(lockedWallet.balance) - amount);
      await walletRepository.updateBalance(lockedWallet.id, newBalance, connection);

      const transactionId = await transactionRepository.insertTransaction(
        {
          reference,
          walletId: lockedWallet.id,
          counterpartyWalletId: null,
          type: 'withdraw',
          amount,
          status: 'completed'
        },
        connection
      );

      await ledgerRepository.insertEntry(
        {
          transactionId,
          walletId: lockedWallet.id,
          entryType: 'debit',
          amount,
          balanceAfter: newBalance
        },
        connection
      );

      return { balance: newBalance, transactionId, reference };
    });
  } catch (error) {
    return handleDuplicate(error);
  }
}

async function transfer({ senderUserId, recipientUserId, amount, reference }) {
  if (senderUserId === recipientUserId) {
    throw new ApiError(400, 'Cannot transfer to the same account');
  }

  try {
    return await withTransaction(async (connection) => {
      const senderWallet = await walletRepository.findByUserId(senderUserId, connection);
      const recipientWallet = await walletRepository.findByUserId(recipientUserId, connection);
      if (!senderWallet) {
        throw new ApiError(404, 'Sender wallet not found');
      }
      if (!recipientWallet) {
        throw new ApiError(404, 'Recipient wallet not found');
      }

      const lockedWallets = await walletRepository.lockWalletsByUserIds(
        [senderUserId, recipientUserId],
        connection
      );
      const sender = lockedWallets.find((row) => row.user_id === senderUserId);
      const recipient = lockedWallets.find((row) => row.user_id === recipientUserId);

      if (Number(sender.balance) < amount) {
        throw new ApiError(422, 'Insufficient balance');
      }

      const senderBalance = round(Number(sender.balance) - amount);
      const recipientBalance = round(Number(recipient.balance) + amount);

      await walletRepository.updateBalance(sender.id, senderBalance, connection);
      await walletRepository.updateBalance(recipient.id, recipientBalance, connection);

      const debitTransactionId = await transactionRepository.insertTransaction(
        {
          reference,
          walletId: sender.id,
          counterpartyWalletId: recipient.id,
          type: 'transfer_out',
          amount,
          status: 'completed'
        },
        connection
      );
      await ledgerRepository.insertEntry(
        {
          transactionId: debitTransactionId,
          walletId: sender.id,
          entryType: 'debit',
          amount,
          balanceAfter: senderBalance
        },
        connection
      );

      const creditTransactionId = await transactionRepository.insertTransaction(
        {
          reference: `${reference}:in`,
          walletId: recipient.id,
          counterpartyWalletId: sender.id,
          type: 'transfer_in',
          amount,
          status: 'completed'
        },
        connection
      );
      await ledgerRepository.insertEntry(
        {
          transactionId: creditTransactionId,
          walletId: recipient.id,
          entryType: 'credit',
          amount,
          balanceAfter: recipientBalance
        },
        connection
      );

      return {
        reference,
        senderBalance,
        debitTransactionId,
        creditTransactionId
      };
    });
  } catch (error) {
    return handleDuplicate(error);
  }
}

module.exports = { getWallet, deposit, withdraw, transfer };
