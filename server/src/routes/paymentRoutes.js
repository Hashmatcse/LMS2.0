const express = require('express');
const { createCheckout } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/checkout', protect, authorize('student'), createCheckout);

module.exports = router;