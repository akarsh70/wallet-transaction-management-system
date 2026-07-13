const { Router } = require('express');
const authRoutes = require('./auth.routes');
const walletRoutes = require('./wallet.routes');
const transactionRoutes = require('./transaction.routes');
const adminRoutes = require('./admin.routes');

const router = Router();

router.get('/health', (req, res) => res.status(200).json({ success: true, message: 'OK' }));

router.use('/auth', authRoutes);
router.use('/wallet', walletRoutes);
router.use('/transactions', transactionRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
