const express = require('express');
const { enroll, getMyEnrollments, checkEnrollment ,getInstructorStats} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorize('student'), enroll);
router.get('/my-enrollments', protect, authorize('student'), getMyEnrollments);
router.get('/check/:courseId', protect, authorize('student'), checkEnrollment);
router.get('/instructor/stats', protect, authorize('instructor'), getInstructorStats);

module.exports = router;