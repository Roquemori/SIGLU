package com.siglu.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PuestoTrabajoRequestDTO {
    @NotBlank @Size(max = 150)
    private String nombre;
    @Size(max = 30)
    private String codigo;
}