import axiosInstance from './axios';

export const usuarioApi = {
  getAll: async (page = 0, size = 10, search = '') => {
    const params = new URLSearchParams({ page, size });
    if (search) params.append('search', search);
    const response = await axiosInstance.get(`/usuarios?${params}`);
    return response.data;
  },
  
  getById: async (id) => {
    const response = await axiosInstance.get(`/usuarios/${id}`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await axiosInstance.post('/usuarios', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await axiosInstance.put(`/usuarios/${id}`, data);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await axiosInstance.delete(`/usuarios/${id}`);
    return response.data;
  },
  
  activate: async (id) => {
    const response = await axiosInstance.patch(`/usuarios/${id}/activar`);
    return response.data;
  }
};
