import axiosInstance from './axios';

export const rolApi = {
  getAll: async () => {
    const response = await axiosInstance.get('/roles');
    return response.data;
  }
};
