// FamiliarDTO
package com.siglu.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class FamiliarDTO {
    private Long id;
    private String nombres;
    private String apellidos;
    private String parentesco;
    private LocalDate fechaNacimiento;
    private String dni;
    private Boolean activo;
}