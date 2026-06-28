import api from './axios';

export const getCapacitaciones = (colaboradorId) => api.get(`/colaboradores/${colaboradorId}/capacitaciones`);
export const createCapacitacion = (colaboradorId, data) => api.post(`/colaboradores/${colaboradorId}/capacitaciones`, data);
export const updateCapacitacion = (colaboradorId, id, data) => api.put(`/colaboradores/${colaboradorId}/capacitaciones/${id}`, data);
export const deleteCapacitacion = (colaboradorId, id) => api.delete(`/colaboradores/${colaboradorId}/capacitaciones/${id}`);