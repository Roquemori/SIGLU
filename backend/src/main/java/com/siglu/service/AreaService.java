package com.siglu.service;

import com.siglu.dto.AreaDTO;
import com.siglu.dto.AreaRequestDTO;
import com.siglu.entity.Area;
import com.siglu.exception.ResourceAlreadyExistsException;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.AreaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AreaService {

    private final AreaRepository areaRepository;

    public List<AreaDTO> findAll() {
        return areaRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public AreaDTO findById(Long id) {
        Area area = areaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Área no encontrada con id: " + id));
        return toDTO(area);
    }

    @Transactional
    public AreaDTO create(AreaRequestDTO dto) {
        if (areaRepository.existsByNombre(dto.getNombre())) {
            throw new ResourceAlreadyExistsException("Ya existe un área con el nombre: " + dto.getNombre());
        }
        Area area = new Area();
        area.setNombre(dto.getNombre());
        area.setCodigo(dto.getCodigo());
        if (dto.getPadreId() != null) {
            Area padre = areaRepository.findById(dto.getPadreId())
                    .orElseThrow(() -> new ResourceNotFoundException("Área padre no encontrada"));
            area.setPadre(padre);
        }
        return toDTO(areaRepository.save(area));
    }

    @Transactional
    public AreaDTO update(Long id, AreaRequestDTO dto) {
        Area area = areaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Área no encontrada"));
        if (!area.getNombre().equals(dto.getNombre()) && areaRepository.existsByNombre(dto.getNombre())) {
            throw new ResourceAlreadyExistsException("Ya existe otra área con el nombre: " + dto.getNombre());
        }
        area.setNombre(dto.getNombre());
        area.setCodigo(dto.getCodigo());
        if (dto.getPadreId() != null) {
            Area padre = areaRepository.findById(dto.getPadreId())
                    .orElseThrow(() -> new ResourceNotFoundException("Área padre no encontrada"));
            area.setPadre(padre);
        } else {
            area.setPadre(null);
        }
        return toDTO(areaRepository.save(area));
    }

    @Transactional
    public void delete(Long id) {
        if (!areaRepository.existsById(id)) {
            throw new ResourceNotFoundException("Área no encontrada");
        }
        areaRepository.deleteById(id);
    }

    private AreaDTO toDTO(Area area) {
        AreaDTO dto = new AreaDTO();
        dto.setId(area.getId());
        dto.setNombre(area.getNombre());
        dto.setCodigo(area.getCodigo());
        if (area.getPadre() != null) {
            dto.setPadreId(area.getPadre().getId());
            dto.setPadreNombre(area.getPadre().getNombre());
        }
        dto.setCreatedAt(area.getCreatedAt());
        dto.setUpdatedAt(area.getUpdatedAt());
        return dto;
    }
}