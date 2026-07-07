import axiosInstance from './axiosInstance';

export const enrollApi = (courseId) => axiosInstance.post('/enrollments', { courseId });
export const getMyEnrollmentsApi = () => axiosInstance.get('/enrollments/my-enrollments');
export const checkEnrollmentApi = (courseId) => axiosInstance.get(`/enrollments/check/${courseId}`);
export const getInstructorStatsApi = () => axiosInstance.get('/enrollments/instructor/stats');