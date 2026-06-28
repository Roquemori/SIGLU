package com.siglu.dto;

import java.time.LocalDate;

public record ReporteRequest(
    String area,
    Boolean estado,
    Long tipoContratoId,
    LocalDate fechaInicio,
    LocalDate fechaFin
) {}
