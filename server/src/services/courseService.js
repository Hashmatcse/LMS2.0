const Course = require('../models/Course');

const createCourse = async (instructorId, data) => {
  const course = await Course.create({ ...data, instructor: instructorId });
  return course;
};

const getInstructorCourses = async (instructorId) => {
  return Course.find({ instructor: instructorId }).sort({ createdAt: -1 });
};

const getCourseById = async (id) => {
  const course = await Course.findById(id).populate('instructor', 'name email');
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }
  return course;
};

const updateCourse = async (id, instructorId, updates) => {
  const course = await Course.findOne({ _id: id, instructor: instructorId });
  if (!course) {
    const error = new Error('Course not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }
  Object.assign(course, updates);
  await course.save();
  return course;
};

const deleteCourse = async (id, instructorId) => {
  const course = await Course.findOneAndDelete({ _id: id, instructor: instructorId });
  if (!course) {
    const error = new Error('Course not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }
  return course;
};

const addSection = async (courseId, instructorId, title) => {
  const course = await Course.findOne({ _id: courseId, instructor: instructorId });
  if (!course) {
    const error = new Error('Course not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }
  course.sections.push({ title, lectures: [] });
  await course.save();
  return course;
};

const addLecture = async (courseId, sectionId, instructorId, { title, videoUrl, duration }) => {
  const course = await Course.findOne({ _id: courseId, instructor: instructorId });
  if (!course) {
    const error = new Error('Course not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }
  const section = course.sections.id(sectionId);
  if (!section) {
    const error = new Error('Section not found');
    error.statusCode = 404;
    throw error;
  }
  section.lectures.push({ title, videoUrl, duration, order: section.lectures.length });
  await course.save();
  return course;
};

const publishCourse = async (id, instructorId) => {
  const course = await Course.findOne({ _id: id, instructor: instructorId });
  if (!course) {
    const error = new Error('Course not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }
  if (course.sections.length === 0) {
    const error = new Error('Add at least one section before publishing');
    error.statusCode = 400;
    throw error;
  }
  course.isPublished = true;
  await course.save();
  return course;
};

const getPublishedCourses = async ({ search, category, page = 1, limit = 12 }) => {
  const query = { isPublished: true };
  if (search) query.$text = { $search: search };
  if (category) query.category = category;

  const skip = (page - 1) * limit;
  const [courses, total] = await Promise.all([
    Course.find(query).select('-sections').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Course.countDocuments(query),
  ]);

  return { courses, total, page: Number(page), pages: Math.ceil(total / limit) };
};

module.exports = {
  createCourse,
  getInstructorCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  addSection,
  addLecture,
  publishCourse,
  getPublishedCourses,
};