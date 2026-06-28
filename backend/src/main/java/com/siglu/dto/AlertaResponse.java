package com.siglu.dto;

public record AlertaResponse(
    Long colaboradorId,
    String dni,
    String nombreCompleto,
    String area,
    String tipoAlerta,       // "SIN_DOCUMENTOS" | "CONTRATO_VENCIDO" | "SIN_CONTRATO"
    String descripcion
) {}