const progressService = require('../services/progressService');

const enrollmentService = require('../services/enrollmentService');

const getProgress = async (req, res, next) => {
  try {
    const enrolled = await enrollmentService.isEnrolled(req.user._id, req.params.courseId);
    if (!enrolled) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this course' });
    }
    const progress = await progressService.getProgress(req.user._id, req.params.courseId);
    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};

const updateProgress = async (req, res, next) => {
  try {
    const progress = await progressService.updateProgress(req.user._id, req.params.courseId, req.body.lectureId);
    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProgress, updateProgress };