package com.siglu.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AreaRequestDTO {
    @NotBlank @Size(max = 200)
    private String nombre;
    @Size(max = 50)
    private String codigo;
    private Long padreId;
}