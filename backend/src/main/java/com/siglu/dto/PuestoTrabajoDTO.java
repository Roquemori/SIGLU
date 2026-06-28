package com.siglu.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PuestoTrabajoDTO {
    private Long id;
    private String nombre;
    private String codigo;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}