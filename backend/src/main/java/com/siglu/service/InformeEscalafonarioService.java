package com.siglu.service;

import com.siglu.dto.InformeEscalafonarioResponse;
import com.siglu.entity.*;
import com.siglu.exception.ResourceNotFoundException;
import com.siglu.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InformeEscalafonarioService {

    private final ColaboradorRepository   colaboradorRepository;
    private final ContratoRepository      contratoRepository;
    private final DocumentoRepository     documentoRepository;
    private final EducacionRepository     educacionRepository;
    private final CapacitacionRepository  capacitacionRepository;

    @Transactional(readOnly = true)
    public InformeEscalafonarioResponse generarInforme(Long colaboradorId) {

        Colaborador col = colaboradorRepository.findById(colaboradorId)
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador no encontrado: " + colaboradorId));

        // ── Contratos ordenados por fecha ──
        List<Contrato> contratos = contratoRepository
                .findByColaboradorIdOrderByFechaInicioDesc(colaboradorId);

        Contrato contratoActivo = contratos.stream()
                .filter(c -> Boolean.TRUE.equals(c.getEstado()))
                .findFirst()
                .orElse(null);

        Contrato primerContrato = contratos.isEmpty() ? null : contratos.get(contratos.size() - 1);

        // ── Tiempo de servicios acumulados ──
        String tiempoServiciosAcumulados = calcularTiempoServicios(primerContrato);

        // ── Resumen de contratos ──
        List<InformeEscalafonarioResponse.ContratoResumen> contratosResumen = contratos.stream()
                .map(c -> new InformeEscalafonarioResponse.ContratoResumen(
                        c.getId(),
                        c.getTipoContrato() != null ? c.getTipoContrato().getNombre() : null,
                        c.getPuestoTrabajo() != null ? c.getPuestoTrabajo().getNombre() : null,
                        c.getArea() != null ? c.getArea().getNombre() : null,
                        c.getRegimenLaboral(),
                        c.getRegimenPensionario(),
                        c.getFechaInicio(),
                        c.getFechaFin(),
                        c.getFechaCese(),
                        c.getMotivoSalida() != null ? c.getMotivoSalida().getNombre() : null,
                        c.getEstado()
                )).toList();

        // ── Educación ──
        List<InformeEscalafonarioResponse.EducacionResumen> estudios =
                educacionRepository.findByColaboradorId(colaboradorId).stream()
                        .map(e -> new InformeEscalafonarioResponse.EducacionResumen(
                                e.getNivel(), e.getInstitucion(),
                                e.getTituloObtenido(), e.getFechaInicio(), e.getFechaFin()))
                        .toList();

        // ── Capacitación ──
        List<InformeEscalafonarioResponse.CapacitacionResumen> capacitaciones =
                capacitacionRepository.findByColaboradorId(colaboradorId).stream()
                        .map(c -> new InformeEscalafonarioResponse.CapacitacionResumen(
                                c.getCursoNombre(), c.getInstitucion(),
                                c.getHoras() != null ? c.getHoras().intValue() : null,
                                c.getFechaInicio()))
                        .collect(java.util.stream.Collectors.toList());

        // ── Documentos agrupados por sección ──
        List<InformeEscalafonarioResponse.DocumentoSeccion> documentosPorSeccion =
                buildDocumentosPorSeccion(colaboradorId);

        // ── Término de carrera ──
        Contrato ultimoContrato = contratos.isEmpty() ? null : contratos.get(0);
        LocalDate fechaCese   = (ultimoContrato != null && !Boolean.TRUE.equals(ultimoContrato.getEstado()))
                ? ultimoContrato.getFechaCese() : null;
        String motivoCese     = (ultimoContrato != null && ultimoContrato.getMotivoSalida() != null
                && !Boolean.TRUE.equals(ultimoContrato.getEstado()))
                ? ultimoContrato.getMotivoSalida().getNombre() : null;

        return new InformeEscalafonarioResponse(
                col.getDni(),
                col.getApellidoPaterno(),
                col.getApellidoMaterno(),
                col.getNombres(),
                contratoActivo != null && contratoActivo.getPuestoTrabajo() != null
                        ? contratoActivo.getPuestoTrabajo().getNombre() : null,
                contratoActivo != null && contratoActivo.getArea() != null
                        ? contratoActivo.getArea().getNombre() : null,
                contratoActivo != null && contratoActivo.getTipoContrato() != null
                        ? contratoActivo.getTipoContrato().getNombre() : null,
                contratoActivo != null ? contratoActivo.getRegimenLaboral() : null,
                contratoActivo != null ? contratoActivo.getRegimenPensionario() : null,
                col.getFechaNacimiento(),
                col.getSexo(),
                col.getEstadoCivil(),
                col.getCorreoPersonal(),
                col.getTelefono(),
                primerContrato != null ? primerContrato.getFechaInicio() : null,
                primerContrato != null ? primerContrato.getFechaInicio() : null,
                contratoActivo != null ? contratoActivo.getFechaInicio() : null,
                tiempoServiciosAcumulados,
                contratosResumen,
                estudios,
                capacitaciones,
                documentosPorSeccion,
                fechaCese,
                motivoCese,
                col.getActivo()
        );
    }

    /* ── Documentos agrupados por sección (I → XV) ── */
    private List<InformeEscalafonarioResponse.DocumentoSeccion> buildDocumentosPorSeccion(Long colaboradorId) {
        List<Documento> docs = documentoRepository.findByColaboradorIdAndActivoTrue(colaboradorId);

        // Orden canónico de secciones según la Directiva N°236-MINSA
        List<String> ordenSecciones = List.of(
                "I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV");

        Map<String, List<Documento>> porSeccion = docs.stream()
                .collect(Collectors.groupingBy(
                        d -> d.getTipoDocumento().getSeccion(),
                        LinkedHashMap::new,
                        Collectors.toList()));

        return ordenSecciones.stream()
                .filter(porSeccion::containsKey)
                .map(seccion -> new InformeEscalafonarioResponse.DocumentoSeccion(
                        seccion,
                        porSeccion.get(seccion).stream()
                                .sorted(Comparator.comparing(d -> d.getTipoDocumento().getOrden()))
                                .map(d -> new InformeEscalafonarioResponse.DocumentoItem(
                                        d.getId(),
                                        d.getTipoDocumento().getNombre(),
                                        d.getNombreArchivo(),
                                        d.getMimeType(),
                                        d.getTamanoBytes(),
                                        d.getUsuarioSubida() != null
                                                ? d.getUsuarioSubida().getNombreUsuario() : null,
                                        d.getCreatedAt() != null
                                                ? d.getCreatedAt().toLocalDate() : null))
                                .toList()
                )).toList();
    }

    /* ── Calcula AA/MM/DD desde primer contrato hasta hoy ── */
    private String calcularTiempoServicios(Contrato primerContrato) {
        if (primerContrato == null) return "00/00/00";
        LocalDate desde = primerContrato.getFechaInicio();
        LocalDate hasta = LocalDate.now();
        Period periodo  = Period.between(desde, hasta);
        return String.format("%02d/%02d/%02d",
                periodo.getYears(), periodo.getMonths(), periodo.getDays());
    }
}