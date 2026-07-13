const { Router } = require('express');
const adminController = require('../controllers/admin.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate, authorizeAdmin } = require('../middleware/auth.middleware');
const uploadCsv = require('../middleware/upload.middleware');
const {
  paginationQuerySchema,
  adminTransactionQuerySchema
} = require('../validators/transaction.validator');

const router = Router();

router.use(authenticate, authorizeAdmin);

router.get('/users', validate(paginationQuerySchema, 'query'), adminController.getUsers);
router.get('/wallets', validate(paginationQuerySchema, 'query'), adminController.getWallets);
router.get(
  '/transactions',
  validate(adminTransactionQuerySchema, 'query'),
  adminController.getTransactions
);
router.post('/transactions/bulk-upload', uploadCsv, adminController.bulkUploadTransactions);

module.exports = router;
