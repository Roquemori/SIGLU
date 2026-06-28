package com.siglu.service;

import com.siglu.dto.ContratoDTO;
import com.siglu.dto.ContratoRequestDTO;
import com.siglu.entity.*;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ContratoService {

    private final ContratoRepository contratoRepository;
    private final ColaboradorRepository colaboradorRepository;
    private final TipoContratoRepository tipoContratoRepository;
    private final PuestoTrabajoRepository puestoTrabajoRepository;
    private final AreaRepository areaRepository;
    private final MotivoSalidaRepository motivoSalidaRepository;

    @Transactional
    public ContratoDTO create(ContratoRequestDTO request) {
        log.debug("Creando contrato: {}", request);
        
        // Verificar si el colaborador ya tiene un contrato activo
        if (contratoRepository.existsByColaboradorIdAndEstadoTrue(request.getColaboradorId())) {
            throw new IllegalStateException("El colaborador ya tiene un contrato activo. Debe finalizarlo primero.");
        }
        
        Colaborador colaborador = colaboradorRepository.findById(request.getColaboradorId())
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador no encontrado"));
        
        TipoContrato tipoContrato = tipoContratoRepository.findById(request.getTipoContratoId())
                .orElseThrow(() -> new ResourceNotFoundException("Tipo de contrato no encontrado"));
        
        PuestoTrabajo puestoTrabajo = puestoTrabajoRepository.findById(request.getPuestoTrabajoId())
                .orElseThrow(() -> new ResourceNotFoundException("Puesto de trabajo no encontrado"));
        
        Area area = areaRepository.findById(request.getAreaId())
                .orElseThrow(() -> new ResourceNotFoundException("Área no encontrada"));
        
        Contrato contrato = new Contrato();
        contrato.setColaborador(colaborador);
        contrato.setTipoContrato(tipoContrato);
        contrato.setPuestoTrabajo(puestoTrabajo);
        contrato.setArea(area);
        contrato.setFechaInicio(request.getFechaInicio());
        contrato.setFechaFin(request.getFechaFin());
        contrato.setSueldoBase(request.getSueldoBase());
        contrato.setRegimenLaboral(request.getRegimenLaboral());
        contrato.setRegimenPensionario(request.getRegimenPensionario());
        contrato.setEstado(true);
        
        Contrato saved = contratoRepository.save(contrato);
        log.debug("Contrato guardado con ID: {}", saved.getId());
        
        return convertToDTO(saved);
    }

    @Transactional
    public ContratoDTO update(Long id, ContratoRequestDTO request) {
        log.debug("Actualizando contrato: {}", id);
        
        Contrato contrato = contratoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato no encontrado con ID: " + id));
        
        // Solo permitir actualizar contratos activos
        if (!contrato.getEstado()) {
            throw new IllegalStateException("No se puede actualizar un contrato finalizado");
        }
        
        if (request.getTipoContratoId() != null) {
            TipoContrato tipoContrato = tipoContratoRepository.findById(request.getTipoContratoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Tipo de contrato no encontrado"));
            contrato.setTipoContrato(tipoContrato);
        }
        
        if (request.getPuestoTrabajoId() != null) {
            PuestoTrabajo puestoTrabajo = puestoTrabajoRepository.findById(request.getPuestoTrabajoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Puesto de trabajo no encontrado"));
            contrato.setPuestoTrabajo(puestoTrabajo);
        }
        
        if (request.getAreaId() != null) {
            Area area = areaRepository.findById(request.getAreaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Área no encontrada"));
            contrato.setArea(area);
        }
        
        if (request.getFechaInicio() != null) {
            contrato.setFechaInicio(request.getFechaInicio());
        }
        if (request.getFechaFin() != null) {
            contrato.setFechaFin(request.getFechaFin());
        }
        if (request.getSueldoBase() != null) {
            contrato.setSueldoBase(request.getSueldoBase());
        }
        if (request.getRegimenLaboral() != null) {
            contrato.setRegimenLaboral(request.getRegimenLaboral());
        }
        if (request.getRegimenPensionario() != null) {
            contrato.setRegimenPensionario(request.getRegimenPensionario());
        }
        
        Contrato updated = contratoRepository.save(contrato);
        log.debug("Contrato actualizado ID: {}", updated.getId());
        
        return convertToDTO(updated);
    }

    @Transactional
    public void finalizarContrato(Long id, Long motivoSalidaId, LocalDate fechaCese) {
        log.debug("Finalizando contrato: {}", id);
        
        Contrato contrato = contratoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato no encontrado con ID: " + id));
        
        if (!contrato.getEstado()) {
            throw new IllegalStateException("El contrato ya está finalizado");
        }
        
        MotivoSalida motivoSalida = motivoSalidaRepository.findById(motivoSalidaId)
                .orElseThrow(() -> new ResourceNotFoundException("Motivo de salida no encontrado"));
        
        contrato.setEstado(false);
        contrato.setMotivoSalida(motivoSalida);
        contrato.setFechaCese(fechaCese != null ? fechaCese : LocalDate.now());
        
        contratoRepository.save(contrato);
        log.debug("Contrato finalizado ID: {}", id);
    }

    @Transactional(readOnly = true)
    public List<ContratoDTO> findAllByColaboradorId(Long colaboradorId) {
        return contratoRepository.findByColaboradorIdOrderByFechaInicioDesc(colaboradorId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ContratoDTO findById(Long id) {
        Contrato contrato = contratoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato no encontrado con ID: " + id));
        return convertToDTO(contrato);
    }

    @Transactional(readOnly = true)
    public ContratoDTO findContratoActivoByColaboradorId(Long colaboradorId) {
        return contratoRepository.findByColaboradorIdAndEstadoTrue(colaboradorId)
                .map(this::convertToDTO)
                .orElse(null);
    }

    private ContratoDTO convertToDTO(Contrato contrato) {
        if (contrato == null) return null;
        
        ContratoDTO dto = new ContratoDTO();
        dto.setId(contrato.getId());
        dto.setColaboradorId(contrato.getColaborador().getId());
        
        String colaboradorNombre = contrato.getColaborador().getNombres() + " " + 
                                    contrato.getColaborador().getApellidoPaterno();
        if (contrato.getColaborador().getApellidoMaterno() != null) {
            colaboradorNombre += " " + contrato.getColaborador().getApellidoMaterno();
        }
        dto.setColaboradorNombre(colaboradorNombre);
        
        if (contrato.getTipoContrato() != null) {
            dto.setTipoContratoId(contrato.getTipoContrato().getId());
            dto.setTipoContratoNombre(contrato.getTipoContrato().getNombre());
        }
        
        if (contrato.getPuestoTrabajo() != null) {
            dto.setPuestoTrabajoId(contrato.getPuestoTrabajo().getId());
            dto.setPuestoTrabajoNombre(contrato.getPuestoTrabajo().getNombre());
        }
        
        if (contrato.getArea() != null) {
            dto.setAreaId(contrato.getArea().getId());
            dto.setAreaNombre(contrato.getArea().getNombre());
        }
        
        dto.setFechaInicio(contrato.getFechaInicio());
        dto.setFechaFin(contrato.getFechaFin());
        dto.setSueldoBase(contrato.getSueldoBase());
        dto.setRegimenLaboral(contrato.getRegimenLaboral());
        dto.setRegimenPensionario(contrato.getRegimenPensionario());
        dto.setEstado(contrato.getEstado());
        
        if (contrato.getMotivoSalida() != null) {
            dto.setMotivoSalidaId(contrato.getMotivoSalida().getId());
            dto.setMotivoSalidaNombre(contrato.getMotivoSalida().getNombre());
        }
        
        dto.setFechaCese(contrato.getFechaCese());
        return dto;
    }
}
