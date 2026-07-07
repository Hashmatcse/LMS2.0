import axiosInstance from './axiosInstance';

export const createCheckoutApi = (courseId) => axiosInstance.post('/payments/checkout', { courseId });