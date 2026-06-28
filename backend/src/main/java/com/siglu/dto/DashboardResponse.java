package com.siglu.dto;

import java.util.List;

public record DashboardResponse(
    long totalLegajos,
    long legajosActivos,
    long legajosInactivos,
    long totalDocumentos,
    long contratosActivos,
    List<AreaConteo> porArea,
    List<TipoContratoConteo> porTipoContrato,
    List<DocumentoSeccionConteo> porSeccion
) {
    public record AreaConteo(String area, long cantidad) {}
    public record TipoContratoConteo(String tipoContrato, long cantidad) {}
    public record DocumentoSeccionConteo(String seccion, long cantidad) {}
}