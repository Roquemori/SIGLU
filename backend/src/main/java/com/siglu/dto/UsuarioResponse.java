package com.siglu.dto;

import java.time.LocalDateTime;

public record UsuarioResponse(
    Long id,
    String nombreUsuario,
    String correo,
    String rol,
    Boolean activo,
    LocalDateTime ultimoAcceso,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
