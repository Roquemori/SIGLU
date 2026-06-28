package com.siglu.service;

import com.siglu.dto.EducacionDTO;
import com.siglu.dto.EducacionRequestDTO;
import com.siglu.entity.Colaborador;
import com.siglu.entity.Educacion;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.ColaboradorRepository;
import com.siglu.repository.EducacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EducacionService {

    private final EducacionRepository educacionRepository;
    private final ColaboradorRepository colaboradorRepository;

    public List<EducacionDTO> listByColaborador(Long colaboradorId) {
        return educacionRepository.findByColaboradorId(colaboradorId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public EducacionDTO create(Long colaboradorId, EducacionRequestDTO dto) {
        Colaborador colaborador = colaboradorRepository.findById(colaboradorId)
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador no encontrado"));
        Educacion entity = new Educacion();
        entity.setColaborador(colaborador);
        entity.setNivel(dto.getNivel());
        entity.setInstitucion(dto.getInstitucion());
        entity.setTituloObtenido(dto.getTituloObtenido());
        entity.setFechaInicio(dto.getFechaInicio());
        entity.setFechaFin(dto.getFechaFin());
        return toDTO(educacionRepository.save(entity));
    }

    @Transactional
    public EducacionDTO update(Long colaboradorId, Long id, EducacionRequestDTO dto) {
        Educacion entity = educacionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Educación no encontrada"));
        if (!entity.getColaborador().getId().equals(colaboradorId)) {
            throw new IllegalArgumentException("La educación no pertenece a ese colaborador");
        }
        entity.setNivel(dto.getNivel());
        entity.setInstitucion(dto.getInstitucion());
        entity.setTituloObtenido(dto.getTituloObtenido());
        entity.setFechaInicio(dto.getFechaInicio());
        entity.setFechaFin(dto.getFechaFin());
        return toDTO(educacionRepository.save(entity));
    }

    @Transactional
    public void delete(Long colaboradorId, Long id) {
        Educacion entity = educacionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Educación no encontrada"));
        if (!entity.getColaborador().getId().equals(colaboradorId)) {
            throw new IllegalArgumentException("La educación no pertenece a ese colaborador");
        }
        educacionRepository.delete(entity);
    }

    private EducacionDTO toDTO(Educacion e) {
        EducacionDTO dto = new EducacionDTO();
        dto.setId(e.getId());
        dto.setNivel(e.getNivel());
        dto.setInstitucion(e.getInstitucion());
        dto.setTituloObtenido(e.getTituloObtenido());
        dto.setFechaInicio(e.getFechaInicio());
        dto.setFechaFin(e.getFechaFin());
        return dto;
    }
}