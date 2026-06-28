// frontend/src/api/contratoApi.js
import api from './axios';

export const contratoApi = {
    // Crear contrato
    create: (data) => api.post('/contratos', data),
    
    // Actualizar contrato
    update: (id, data) => api.put(`/contratos/${id}`, data),
    
    // Finalizar contrato
    finalizar: (id, motivoSalidaId, fechaCese) => 
        api.patch(`/contratos/${id}/finalizar`, null, {
            params: { motivoSalidaId, fechaCese }
        }),
    
    // Obtener todos los contratos de un colaborador
    getAllByColaborador: (colaboradorId) => 
        api.get(`/contratos/colaborador/${colaboradorId}`),
    
    // Obtener contrato activo de un colaborador
    getActivoByColaborador: (colaboradorId) => 
        api.get(`/contratos/colaborador/${colaboradorId}/activo`),
    
    // Obtener contrato por ID
    getById: (id) => api.get(`/contratos/${id}`)
};