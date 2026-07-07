import axiosInstance from './axiosInstance';

export const getProgressApi = (courseId) => axiosInstance.get(`/progress/${courseId}`);
export const updateProgressApi = (courseId, lectureId) =>
  axiosInstance.patch(`/progress/${courseId}`, { lectureId });