package com.siglu.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AreaDTO {
    private Long id;
    private String nombre;
    private String codigo;
    private Long padreId;
    private String padreNombre;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}