const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Course = require('../models/Course');

const getInstructorStats = async (instructorId) => {
  const courses = await Course.find({ instructor: instructorId }).select('_id title thumbnail price isPublished');
  const courseIds = courses.map((c) => c._id);

  const stats = await Enrollment.aggregate([
    { $match: { course: { $in: courseIds } } },
    {
      $group: {
        _id: '$course',
        totalStudents: { $sum: 1 },
        totalRevenue: { $sum: '$amountPaid' },
      },
    },
  ]);

  // Merge stats into course list (courses with 0 enrollments won't appear in `stats`)
  const statsMap = {};
  stats.forEach((s) => {
    statsMap[s._id.toString()] = { totalStudents: s.totalStudents, totalRevenue: s.totalRevenue };
  });

  const coursesWithStats = courses.map((course) => ({
    _id: course._id,
    title: course.title,
    thumbnail: course.thumbnail,
    price: course.price,
    isPublished: course.isPublished,
    totalStudents: statsMap[course._id.toString()]?.totalStudents || 0,
    totalRevenue: statsMap[course._id.toString()]?.totalRevenue || 0,
  }));

  const overallRevenue = coursesWithStats.reduce((sum, c) => sum + c.totalRevenue, 0);
  const overallStudents = coursesWithStats.reduce((sum, c) => sum + c.totalStudents, 0);

  return { courses: coursesWithStats, overallRevenue, overallStudents };
};

const enrollStudent = async (studentId, courseId, { paymentId = 'manual', amountPaid = 0 } = {}) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  const existing = await Enrollment.findOne({ student: studentId, course: courseId });
  if (existing) {
    const error = new Error('Already enrolled in this course');
    error.statusCode = 400;
    throw error;
  }

  const enrollment = await Enrollment.create({
    student: studentId,
    course: courseId,
    paymentId,
    amountPaid,
  });

  // Initialize progress tracking for this student+course
  await Progress.create({ student: studentId, course: courseId });

  return enrollment;
};

const getStudentEnrollments = async (studentId) => {
  return Enrollment.find({ student: studentId })
    .populate('course', 'title thumbnail price instructor')
    .sort({ createdAt: -1 });
};

const isEnrolled = async (studentId, courseId) => {
  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  return !!enrollment;
};

module.exports = { enrollStudent, getStudentEnrollments, isEnrolled, getInstructorStats };