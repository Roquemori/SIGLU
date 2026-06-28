package com.siglu.service;

import com.siglu.dto.PuestoTrabajoDTO;
import com.siglu.dto.PuestoTrabajoRequestDTO;
import com.siglu.entity.PuestoTrabajo;
import com.siglu.exception.ResourceAlreadyExistsException;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.PuestoTrabajoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PuestoTrabajoService {

    private final PuestoTrabajoRepository repository;

    public List<PuestoTrabajoDTO> findAll() {
        return repository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public PuestoTrabajoDTO findById(Long id) {
        PuestoTrabajo entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Puesto no encontrado"));
        return toDTO(entity);
    }

    @Transactional
    public PuestoTrabajoDTO create(PuestoTrabajoRequestDTO dto) {
        if (repository.existsByNombre(dto.getNombre())) {
            throw new ResourceAlreadyExistsException("Puesto ya existe: " + dto.getNombre());
        }
        PuestoTrabajo entity = new PuestoTrabajo();
        entity.setNombre(dto.getNombre());
        entity.setCodigo(dto.getCodigo());
        return toDTO(repository.save(entity));
    }

    @Transactional
    public PuestoTrabajoDTO update(Long id, PuestoTrabajoRequestDTO dto) {
        PuestoTrabajo entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Puesto no encontrado"));
        if (!entity.getNombre().equals(dto.getNombre()) && repository.existsByNombre(dto.getNombre())) {
            throw new ResourceAlreadyExistsException("Otro puesto ya tiene ese nombre");
        }
        entity.setNombre(dto.getNombre());
        entity.setCodigo(dto.getCodigo());
        return toDTO(repository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Puesto no encontrado");
        repository.deleteById(id);
    }

    private PuestoTrabajoDTO toDTO(PuestoTrabajo e) {
        PuestoTrabajoDTO dto = new PuestoTrabajoDTO();
        dto.setId(e.getId());
        dto.setNombre(e.getNombre());
        dto.setCodigo(e.getCodigo());
        dto.setCreatedAt(e.getCreatedAt());
        dto.setUpdatedAt(e.getUpdatedAt());
        return dto;
    }
}