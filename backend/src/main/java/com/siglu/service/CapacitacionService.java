package com.siglu.service;

import com.siglu.dto.CapacitacionDTO;
import com.siglu.dto.CapacitacionRequestDTO;
import com.siglu.entity.Colaborador;
import com.siglu.entity.Capacitacion;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.ColaboradorRepository;
import com.siglu.repository.CapacitacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CapacitacionService {

    private final CapacitacionRepository capacitacionRepository;
    private final ColaboradorRepository colaboradorRepository;

    public List<CapacitacionDTO> listByColaborador(Long colaboradorId) {
        return capacitacionRepository.findByColaboradorId(colaboradorId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public CapacitacionDTO create(Long colaboradorId, CapacitacionRequestDTO dto) {
        Colaborador colaborador = colaboradorRepository.findById(colaboradorId)
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador no encontrado"));
        Capacitacion entity = new Capacitacion();
        entity.setColaborador(colaborador);
        entity.setCursoNombre(dto.getCursoNombre());
        entity.setInstitucion(dto.getInstitucion());
        entity.setHoras(dto.getHoras());
        entity.setFechaInicio(dto.getFechaInicio());
        entity.setFechaFin(dto.getFechaFin());
        entity.setCertificadoArchivo(dto.getCertificadoArchivo());
        return toDTO(capacitacionRepository.save(entity));
    }

    @Transactional
    public CapacitacionDTO update(Long colaboradorId, Long id, CapacitacionRequestDTO dto) {
        Capacitacion entity = capacitacionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Capacitación no encontrada"));
        if (!entity.getColaborador().getId().equals(colaboradorId)) {
            throw new IllegalArgumentException("La capacitación no pertenece a ese colaborador");
        }
        entity.setCursoNombre(dto.getCursoNombre());
        entity.setInstitucion(dto.getInstitucion());
        entity.setHoras(dto.getHoras());
        entity.setFechaInicio(dto.getFechaInicio());
        entity.setFechaFin(dto.getFechaFin());
        entity.setCertificadoArchivo(dto.getCertificadoArchivo());
        return toDTO(capacitacionRepository.save(entity));
    }

    @Transactional
    public void delete(Long colaboradorId, Long id) {
        Capacitacion entity = capacitacionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Capacitación no encontrada"));
        if (!entity.getColaborador().getId().equals(colaboradorId)) {
            throw new IllegalArgumentException("La capacitación no pertenece a ese colaborador");
        }
        capacitacionRepository.delete(entity);
    }

    private CapacitacionDTO toDTO(Capacitacion c) {
        CapacitacionDTO dto = new CapacitacionDTO();
        dto.setId(c.getId());
        dto.setCursoNombre(c.getCursoNombre());
        dto.setInstitucion(c.getInstitucion());
        dto.setHoras(c.getHoras());
        dto.setFechaInicio(c.getFechaInicio());
        dto.setFechaFin(c.getFechaFin());
        dto.setCertificadoArchivo(c.getCertificadoArchivo());
        return dto;
    }
}