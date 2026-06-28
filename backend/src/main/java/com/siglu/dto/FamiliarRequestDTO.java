// FamiliarRequestDTO
package com.siglu.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.time.LocalDate;

@Data
public class FamiliarRequestDTO {
    @NotBlank @Size(max = 100)
    private String nombres;
    @Size(max = 100)
    private String apellidos;
    @NotBlank @Size(max = 50)
    private String parentesco;
    private LocalDate fechaNacimiento;
    @Pattern(regexp = "\\d{8}", message = "DNI debe tener 8 dígitos")
    private String dni;
}