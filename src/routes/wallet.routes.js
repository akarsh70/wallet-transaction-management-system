const { Router } = require('express');
const walletController = require('../controllers/wallet.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { transferRateLimiter } = require('../middleware/rateLimit.middleware');
const { depositSchema, withdrawSchema, transferSchema } = require('../validators/wallet.validator');

const router = Router();

router.use(authenticate);

router.get('/', walletController.getWallet);
router.post('/deposit', validate(depositSchema), walletController.deposit);
router.post('/withdraw', validate(withdrawSchema), walletController.withdraw);
router.post('/transfer', transferRateLimiter, validate(transferSchema), walletController.transfer);

module.exports = router;
