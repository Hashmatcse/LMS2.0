const express = require('express');
const {
  createCourse,
  getMyCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  uploadThumbnail,
  addSection,
  addLecture,
  publishCourse,
  getAllCourses,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadThumbnail: thumbnailUpload, uploadVideo } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public
router.get('/', getAllCourses);
router.get('/:id', getCourse);

// Instructor only
router.post('/', protect, authorize('instructor'), createCourse);
router.get('/instructor/my-courses', protect, authorize('instructor'), getMyCourses);
router.put('/:id', protect, authorize('instructor'), updateCourse);
router.delete('/:id', protect, authorize('instructor'), deleteCourse);
router.post('/:id/thumbnail', protect, authorize('instructor'), thumbnailUpload.single('thumbnail'), uploadThumbnail);
router.post('/:id/sections', protect, authorize('instructor'), addSection);
router.post(
  '/:id/sections/:sectionId/lectures',
  protect,
  authorize('instructor'),
  uploadVideo.single('video'),
  addLecture
);
router.patch('/:id/publish', protect, authorize('instructor'), publishCourse);

module.exports = router;