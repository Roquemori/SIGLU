import axiosInstance from './axios';

export const reporteApi = {

  /* ── Generar reporte paginado (POST con body) ── */
  generar: async (filtros, page = 0, size = 10) => {
    const params = new URLSearchParams({ page, size });
    const response = await axiosInstance.post(`/reportes/colaboradores?${params}`, filtros);
    return response.data;
  },

  /* ── Exportar Excel ── */
  exportarExcel: async (filtros) => {
    const params = new URLSearchParams();
    if (filtros.area)           params.append('area',           filtros.area);
    if (filtros.estado !== '')  params.append('estado',         filtros.estado);
    if (filtros.tipoContratoId) params.append('tipoContratoId', filtros.tipoContratoId);
    if (filtros.fechaInicio)    params.append('fechaInicio',    filtros.fechaInicio);
    if (filtros.fechaFin)       params.append('fechaFin',       filtros.fechaFin);

    const response = await axiosInstance.get(`/reportes/exportar/excel?${params}`, {
      responseType: 'blob',
    });

    const url  = URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href  = url;
    link.setAttribute('download', 'reporte_legajos.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  /* ── Exportar PDF ── */
  exportarPdf: async (filtros) => {
    const params = new URLSearchParams();
    if (filtros.area)           params.append('area',           filtros.area);
    if (filtros.estado !== '')  params.append('estado',         filtros.estado);
    if (filtros.tipoContratoId) params.append('tipoContratoId', filtros.tipoContratoId);
    if (filtros.fechaInicio)    params.append('fechaInicio',    filtros.fechaInicio);
    if (filtros.fechaFin)       params.append('fechaFin',       filtros.fechaFin);

    const response = await axiosInstance.get(`/reportes/exportar/pdf?${params}`, {
      responseType: 'blob',
    });

    const url  = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href  = url;
    link.setAttribute('download', 'reporte_legajos.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};