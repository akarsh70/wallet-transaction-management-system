const walletService = require('../services/wallet.service');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const getWallet = asyncHandler(async (req, res) => {
  const wallet = await walletService.getWallet(req.user.id);
  return success(res, 200, 'Wallet retrieved', { wallet });
});

const deposit = asyncHandler(async (req, res) => {
  const result = await walletService.deposit({
    userId: req.user.id,
    amount: req.body.amount,
    reference: req.body.reference
  });
  return success(res, 201, 'Deposit successful', result);
});

const withdraw = asyncHandler(async (req, res) => {
  const result = await walletService.withdraw({
    userId: req.user.id,
    amount: req.body.amount,
    reference: req.body.reference
  });
  return success(res, 201, 'Withdrawal successful', result);
});

const transfer = asyncHandler(async (req, res) => {
  const result = await walletService.transfer({
    senderUserId: req.user.id,
    recipientUserId: req.body.recipientUserId,
    amount: req.body.amount,
    reference: req.body.reference
  });
  return success(res, 201, 'Transfer successful', result);
});

module.exports = { getWallet, deposit, withdraw, transfer };
