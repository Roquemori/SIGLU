import api from './axios';

export const getEducaciones = (colaboradorId) => api.get(`/colaboradores/${colaboradorId}/educaciones`);
export const createEducacion = (colaboradorId, data) => api.post(`/colaboradores/${colaboradorId}/educaciones`, data);
export const updateEducacion = (colaboradorId, id, data) => api.put(`/colaboradores/${colaboradorId}/educaciones/${id}`, data);
export const deleteEducacion = (colaboradorId, id) => api.delete(`/colaboradores/${colaboradorId}/educaciones/${id}`);