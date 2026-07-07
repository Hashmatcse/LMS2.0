import axiosInstance from './axiosInstance';

export const createCourseApi = (data) => axiosInstance.post('/courses', data);
export const getMyCoursesApi = () => axiosInstance.get('/courses/instructor/my-courses');
export const getCourseApi = (id) => axiosInstance.get(`/courses/${id}`);
export const updateCourseApi = (id, data) => axiosInstance.put(`/courses/${id}`, data);
export const deleteCourseApi = (id) => axiosInstance.delete(`/courses/${id}`);
export const uploadThumbnailApi = (id, formData) =>
  axiosInstance.post(`/courses/${id}/thumbnail`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const addSectionApi = (id, title) => axiosInstance.post(`/courses/${id}/sections`, { title });
export const addLectureApi = (courseId, sectionId, formData) =>
  axiosInstance.post(`/courses/${courseId}/sections/${sectionId}/lectures`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const publishCourseApi = (id) => axiosInstance.patch(`/courses/${id}/publish`);
export const getAllCoursesApi = (params) => axiosInstance.get('/courses', { params });