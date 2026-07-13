const adminService = require('../services/admin.service');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const getUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers({ page: req.query.page, limit: req.query.limit });
  return success(res, 200, 'Users retrieved', result);
});

const getWallets = asyncHandler(async (req, res) => {
  const result = await adminService.listWallets({ page: req.query.page, limit: req.query.limit });
  return success(res, 200, 'Wallets retrieved', result);
});

const getTransactions = asyncHandler(async (req, res) => {
  const result = await adminService.listTransactions({
    type: req.query.type,
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
    sort: req.query.sort,
    page: req.query.page,
    limit: req.query.limit
  });
  return success(res, 200, 'Transactions retrieved', result);
});

const bulkUploadTransactions = asyncHandler(async (req, res) => {
  const summary = await adminService.bulkUploadTransactions(req.file);
  return success(res, 201, 'Bulk transaction import completed', summary);
});

module.exports = { getUsers, getWallets, getTransactions, bulkUploadTransactions };
