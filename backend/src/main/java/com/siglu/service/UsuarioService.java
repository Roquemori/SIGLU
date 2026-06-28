package com.siglu.service;

import com.siglu.dto.UsuarioRequest;
import com.siglu.dto.UsuarioResponse;
import com.siglu.dto.PageResponse;
import com.siglu.entity.Rol;
import com.siglu.entity.Usuario;
import com.siglu.exception.ResourceAlreadyExistsException;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.RolRepository;
import com.siglu.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioResponse create(UsuarioRequest request) {
        if (usuarioRepository.existsByNombreUsuario(request.nombreUsuario())) {
            throw new ResourceAlreadyExistsException("El nombre de usuario ya existe");
        }
        if (usuarioRepository.existsByCorreo(request.correo())) {
            throw new ResourceAlreadyExistsException("El correo ya está registrado");
        }

        Rol rol = rolRepository.findById(request.rolId())
                .orElseThrow(() -> new ResourceNotFoundException("Rol no encontrado"));

        Usuario usuario = new Usuario();
        usuario.setNombreUsuario(request.nombreUsuario());
        usuario.setCorreo(request.correo());
        usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        usuario.setRol(rol);
        usuario.setActivo(request.activo() != null ? request.activo() : true);

        Usuario saved = usuarioRepository.save(usuario);
        log.info("Usuario creado: {}", saved.getNombreUsuario());

        return mapToResponse(saved);
    }

    @Transactional
    public UsuarioResponse update(Long id, UsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Rol rol = rolRepository.findById(request.rolId())
                .orElseThrow(() -> new ResourceNotFoundException("Rol no encontrado"));

        usuario.setNombreUsuario(request.nombreUsuario());
        usuario.setCorreo(request.correo());
        usuario.setRol(rol);
        if (request.activo() != null) {
            usuario.setActivo(request.activo());
        }
        if (request.password() != null && !request.password().isEmpty()) {
            usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        Usuario updated = usuarioRepository.save(usuario);
        log.info("Usuario actualizado: {}", updated.getNombreUsuario());

        return mapToResponse(updated);
    }

    @Transactional
    public void delete(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        usuario.setActivo(false);
        usuarioRepository.save(usuario);
        log.info("Usuario desactivado: {}", usuario.getNombreUsuario());
    }

    @Transactional
    public void activate(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        usuario.setActivo(true);
        usuarioRepository.save(usuario);
        log.info("Usuario activado: {}", usuario.getNombreUsuario());
    }

    @Transactional(readOnly = true)
    public PageResponse<UsuarioResponse> findAll(Pageable pageable) {
        Page<Usuario> page = usuarioRepository.findAll(pageable);
        return mapToPageResponse(page);
    }

    @Transactional(readOnly = true)
    public PageResponse<UsuarioResponse> search(String searchTerm, Pageable pageable) {
        Page<Usuario> page = usuarioRepository.search(searchTerm, pageable);
        return mapToPageResponse(page);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse findById(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return mapToResponse(usuario);
    }

    private UsuarioResponse mapToResponse(Usuario usuario) {
        return new UsuarioResponse(
            usuario.getId(),
            usuario.getNombreUsuario(),
            usuario.getCorreo(),
            usuario.getRol().getNombre(),
            usuario.getActivo(),
            usuario.getUltimoAcceso(),
            usuario.getCreatedAt(),
            usuario.getUpdatedAt()
        );
    }

    private PageResponse<UsuarioResponse> mapToPageResponse(Page<Usuario> page) {
        return new PageResponse<>(
            page.getContent().stream().map(this::mapToResponse).toList(),
            page.getNumber(),
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages(),
            page.isLast()
        );
    }
}
