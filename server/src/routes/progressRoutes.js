const express = require('express');
const { getProgress, updateProgress } = require('../controllers/progressController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:courseId', protect, authorize('student'), getProgress);
router.patch('/:courseId', protect, authorize('student'), updateProgress);

module.exports = router;