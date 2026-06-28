package com.siglu.service;

import com.siglu.dto.FamiliarDTO;
import com.siglu.dto.FamiliarRequestDTO;
import com.siglu.entity.Colaborador;
import com.siglu.entity.Familiar;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.ColaboradorRepository;
import com.siglu.repository.FamiliarRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FamiliarService {

    private final FamiliarRepository familiarRepository;
    private final ColaboradorRepository colaboradorRepository;

    public List<FamiliarDTO> listByColaborador(Long colaboradorId) {
        return familiarRepository.findByColaboradorId(colaboradorId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public FamiliarDTO create(Long colaboradorId, FamiliarRequestDTO dto) {
        Colaborador colaborador = colaboradorRepository.findById(colaboradorId)
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador no encontrado"));
        Familiar entity = new Familiar();
        entity.setColaborador(colaborador);
        entity.setNombres(dto.getNombres());
        entity.setApellidos(dto.getApellidos());
        entity.setParentesco(dto.getParentesco());
        entity.setFechaNacimiento(dto.getFechaNacimiento());
        entity.setDni(dto.getDni());
        entity.setActivo(true);
        return toDTO(familiarRepository.save(entity));
    }

    @Transactional
    public FamiliarDTO update(Long colaboradorId, Long id, FamiliarRequestDTO dto) {
        Familiar entity = familiarRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Familiar no encontrado"));
        if (!entity.getColaborador().getId().equals(colaboradorId)) {
            throw new IllegalArgumentException("El familiar no pertenece a ese colaborador");
        }
        entity.setNombres(dto.getNombres());
        entity.setApellidos(dto.getApellidos());
        entity.setParentesco(dto.getParentesco());
        entity.setFechaNacimiento(dto.getFechaNacimiento());
        entity.setDni(dto.getDni());
        return toDTO(familiarRepository.save(entity));
    }

    @Transactional
    public void delete(Long colaboradorId, Long id) {
        Familiar entity = familiarRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Familiar no encontrado"));
        if (!entity.getColaborador().getId().equals(colaboradorId)) {
            throw new IllegalArgumentException("El familiar no pertenece a ese colaborador");
        }
        familiarRepository.delete(entity);
    }

    private FamiliarDTO toDTO(Familiar f) {
        FamiliarDTO dto = new FamiliarDTO();
        dto.setId(f.getId());
        dto.setNombres(f.getNombres());
        dto.setApellidos(f.getApellidos());
        dto.setParentesco(f.getParentesco());
        dto.setFechaNacimiento(f.getFechaNacimiento());
        dto.setDni(f.getDni());
        dto.setActivo(f.getActivo());
        return dto;
    }
}