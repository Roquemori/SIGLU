import api from './axios';

export const getFamiliares = (colaboradorId) => api.get(`/colaboradores/${colaboradorId}/familiares`);
export const createFamiliar = (colaboradorId, data) => api.post(`/colaboradores/${colaboradorId}/familiares`, data);
export const updateFamiliar = (colaboradorId, id, data) => api.put(`/colaboradores/${colaboradorId}/familiares/${id}`, data);
export const deleteFamiliar = (colaboradorId, id) => api.delete(`/colaboradores/${colaboradorId}/familiares/${id}`);