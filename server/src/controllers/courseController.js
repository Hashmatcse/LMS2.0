const courseService = require('../services/courseService');
const cloudinary = require('../config/cloudinary');
const { uploadBufferToCloudinary } = require('../config/cloudinary');

const createCourse = async (req, res, next) => {
  try {
    const course = await courseService.createCourse(req.user._id, req.body);
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const getMyCourses = async (req, res, next) => {
  try {
    const courses = await courseService.getInstructorCourses(req.user._id);
    res.status(200).json({ success: true, data: courses });
  } catch (error) {
    next(error);
  }
};

const getCourse = async (req, res, next) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.user._id, req.body);
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    await courseService.deleteCourse(req.params.id, req.user._id);
    res.status(200).json({ success: true, message: 'Course deleted' });
  } catch (error) {
    next(error);
  }
};

const uploadThumbnail = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'lms/thumbnails',
      resource_type: 'image',
    });
    const course = await courseService.updateCourse(req.params.id, req.user._id, {
      thumbnail: result.secure_url,
    });
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const addSection = async (req, res, next) => {
  try {
    const course = await courseService.addSection(req.params.id, req.user._id, req.body.title);
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const addLecture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No video uploaded' });
    }
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'lms/videos',
      resource_type: 'video',
    });
    const course = await courseService.addLecture(
      req.params.id,
      req.params.sectionId,
      req.user._id,
      { title: req.body.title, videoUrl: result.secure_url, duration: result.duration || 0 }
    );
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const publishCourse = async (req, res, next) => {
  try {
    const course = await courseService.publishCourse(req.params.id, req.user._id);
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const getAllCourses = async (req, res, next) => {
  try {
    const { search, category, page, limit } = req.query;
    const result = await courseService.getPublishedCourses({ search, category, page, limit });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};