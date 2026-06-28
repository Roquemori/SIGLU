// CapacitacionDTO
package com.siglu.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class CapacitacionDTO {
    private Long id;
    private String cursoNombre;
    private String institucion;
    private Short horas;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
    private String certificadoArchivo;
}
