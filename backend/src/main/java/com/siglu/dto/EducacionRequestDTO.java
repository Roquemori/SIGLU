// EducacionRequestDTO
package com.siglu.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.time.LocalDate;

@Data
public class EducacionRequestDTO {
    @NotBlank @Size(max = 50)
    private String nivel;
    @Size(max = 200)
    private String institucion;
    @Size(max = 200)
    private String tituloObtenido;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
}