package com.siglu.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContratoDTO {
    private Long id;
    private Long colaboradorId;
    private String colaboradorNombre;
    private Long tipoContratoId;
    private String tipoContratoNombre;
    private Long puestoTrabajoId;
    private String puestoTrabajoNombre;
    private Long areaId;
    private String areaNombre;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
    private BigDecimal sueldoBase;
    private String regimenLaboral;
    private String regimenPensionario;
    private Boolean estado;
    private Long motivoSalidaId;
    private String motivoSalidaNombre;
    private LocalDate fechaCese;
}