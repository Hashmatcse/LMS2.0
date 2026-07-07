const Progress = require('../models/Progress');
const Course = require('../models/Course');

const getProgress = async (studentId, courseId) => {
  let progress = await Progress.findOne({ student: studentId, course: courseId });
  if (!progress) {
    progress = await Progress.create({ student: studentId, course: courseId });
  }
  return progress;
};

const updateProgress = async (studentId, courseId, lectureId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  const totalLectures = course.sections.reduce((sum, s) => sum + s.lectures.length, 0);

  let progress = await Progress.findOne({ student: studentId, course: courseId });
  if (!progress) {
    progress = new Progress({ student: studentId, course: courseId });
  }

  if (!progress.completedLectures.some((id) => id.toString() === lectureId)) {
    progress.completedLectures.push(lectureId);
  }
  progress.lastWatchedLecture = lectureId;
  progress.percentComplete = totalLectures > 0
    ? Math.round((progress.completedLectures.length / totalLectures) * 100)
    : 0;

  await progress.save();
  return progress;
};

module.exports = { getProgress, updateProgress };