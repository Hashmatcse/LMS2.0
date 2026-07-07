const enrollmentService = require('../services/enrollmentService');

const getInstructorStats = async (req, res, next) => {
  try {
    const stats = await enrollmentService.getInstructorStats(req.user._id);
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

const enroll = async (req, res, next) => {
  try {
    const enrollment = await enrollmentService.enrollStudent(req.user._id, req.body.courseId);
    res.status(201).json({ success: true, data: enrollment });
  } catch (error) {
    next(error);
  }
};

const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await enrollmentService.getStudentEnrollments(req.user._id);
    res.status(200).json({ success: true, data: enrollments });
  } catch (error) {
    next(error);
  }
};

const checkEnrollment = async (req, res, next) => {
  try {
    const enrolled = await enrollmentService.isEnrolled(req.user._id, req.params.courseId);
    res.status(200).json({ success: true, data: { enrolled } });
  } catch (error) {
    next(error);
  }
};

module.exports = { enroll, getMyEnrollments, checkEnrollment, getInstructorStats };