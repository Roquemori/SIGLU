// CapacitacionRequestDTO
package com.siglu.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.time.LocalDate;

@Data
public class CapacitacionRequestDTO {
    @NotBlank @Size(max = 200)
    private String cursoNombre;
    @Size(max = 200)
    private String institucion;
    @Positive
    private Short horas;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
    private String certificadoArchivo;
}