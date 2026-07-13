const transactionService = require('../services/transaction.service');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const getHistory = asyncHandler(async (req, res) => {
  const result = await transactionService.getHistory({
    userId: req.user.id,
    type: req.query.type,
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
    sort: req.query.sort,
    page: req.query.page,
    limit: req.query.limit
  });
  return success(res, 200, 'Transaction history retrieved', result);
});

module.exports = { getHistory };
