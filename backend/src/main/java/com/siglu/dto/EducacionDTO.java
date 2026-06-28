// EducacionDTO
package com.siglu.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EducacionDTO {
    private Long id;
    private String nivel;
    private String institucion;
    private String tituloObtenido;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
}