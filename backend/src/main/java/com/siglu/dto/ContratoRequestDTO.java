package com.siglu.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContratoRequestDTO {
    
    @NotNull(message = "El colaborador es obligatorio")
    private Long colaboradorId;
    
    @NotNull(message = "El tipo de contrato es obligatorio")
    private Long tipoContratoId;
    
    @NotNull(message = "El puesto de trabajo es obligatorio")
    private Long puestoTrabajoId;
    
    @NotNull(message = "El área es obligatoria")
    private Long areaId;
    
    @NotNull(message = "La fecha de inicio es obligatoria")
    private LocalDate fechaInicio;
    
    private LocalDate fechaFin;
    
    @Positive(message = "El sueldo base debe ser positivo")
    private BigDecimal sueldoBase;
    
    private String regimenLaboral;
    private String regimenPensionario;
    private Long motivoSalidaId;
    private LocalDate fechaCese;
}
