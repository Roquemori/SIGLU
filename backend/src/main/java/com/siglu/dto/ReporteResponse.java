package com.siglu.dto;

import java.time.LocalDate;

public record ReporteResponse(
    Long id,
    String dni,
    String nombres,
    String apellidoPaterno,
    String apellidoMaterno,
    String area,
    String tipoContrato,
    String puesto,
    LocalDate fechaInicio,
    LocalDate fechaFin,
    Boolean estado
) {}
