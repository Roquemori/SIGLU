package com.siglu.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UsuarioRequest(
    @NotBlank(message = "El nombre de usuario es obligatorio")
    @Size(min = 3, max = 50, message = "El nombre de usuario debe tener entre 3 y 50 caracteres")
    String nombreUsuario,
    
    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo debe ser válido")
    String correo,
    
    @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres")
    String password,
    
    @NotNull(message = "El rol es obligatorio")
    Long rolId,
    
    Boolean activo
) {}
