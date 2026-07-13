const { Router } = require('express');
const transactionController = require('../controllers/transaction.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { historyQuerySchema } = require('../validators/transaction.validator');

const router = Router();

router.use(authenticate);

router.get('/', validate(historyQuerySchema, 'query'), transactionController.getHistory);

module.exports = router;
