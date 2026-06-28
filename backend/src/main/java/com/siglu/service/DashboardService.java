package com.siglu.service;

import com.siglu.dto.AlertaResponse;
import com.siglu.dto.DashboardResponse;
import java.util.stream.Stream;
import com.siglu.repository.ColaboradorRepository;
import com.siglu.repository.ContratoRepository;
import com.siglu.repository.DocumentoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ColaboradorRepository colaboradorRepository;
    private final ContratoRepository    contratoRepository;
    private final DocumentoRepository   documentoRepository;

    @Transactional(readOnly = true)
    public DashboardResponse obtenerIndicadores() {

        long totalLegajos     = colaboradorRepository.count();
        long legajosActivos   = colaboradorRepository.countByActivoTrue();
        long legajosInactivos = totalLegajos - legajosActivos;
        long totalDocumentos  = documentoRepository.count();
        long contratosActivos = contratoRepository.countByEstadoTrue();

        /* Conteo por área (JOIN con contrato activo) */
        List<DashboardResponse.AreaConteo> porArea = colaboradorRepository
                .countByArea()
                .stream()
                .map(r -> new DashboardResponse.AreaConteo(
                        (String) r[0],
                        ((Number) r[1]).longValue()))
                .toList();

        /* Conteo por tipo de contrato */
        List<DashboardResponse.TipoContratoConteo> porTipoContrato = contratoRepository
                .countByTipoContrato()
                .stream()
                .map(r -> new DashboardResponse.TipoContratoConteo(
                        (String) r[0],
                        ((Number) r[1]).longValue()))
                .toList();

        /* Conteo de documentos por sección */
        List<DashboardResponse.DocumentoSeccionConteo> porSeccion = documentoRepository
                .countBySeccion()
                .stream()
                .map(r -> new DashboardResponse.DocumentoSeccionConteo(
                        (String) r[0],
                        ((Number) r[1]).longValue()))
                .toList();

        return new DashboardResponse(
                totalLegajos, legajosActivos, legajosInactivos,
                totalDocumentos, contratosActivos,
                porArea, porTipoContrato, porSeccion
        );
    }

    @Transactional(readOnly = true)
    public List<AlertaResponse> obtenerAlertas() {
        LocalDate hoy = LocalDate.now();
        LocalDate en30Dias = hoy.plusDays(30);

        /* Colaboradores activos sin ningún documento */
        List<AlertaResponse> sinDocumentos = colaboradorRepository
                .findActivosSinDocumentos()
                .stream()
                .map(r -> new AlertaResponse(
                        ((Number) r[0]).longValue(),
                        (String) r[1],
                        (String) r[2] + " " + (String) r[3],
                        r[4] != null ? (String) r[4] : "Sin área",
                        "SIN_DOCUMENTOS",
                        "No tiene documentos registrados en el legajo"))
                .toList();

        /* Colaboradores activos sin contrato vigente */
        List<AlertaResponse> sinContrato = colaboradorRepository
                .findActivosSinContratoActivo()
                .stream()
                .map(r -> new AlertaResponse(
                        ((Number) r[0]).longValue(),
                        (String) r[1],
                        (String) r[2] + " " + (String) r[3],
                        null,
                        "SIN_CONTRATO",
                        "Servidor activo sin contrato vigente"))
                .toList();

        /* Contratos próximos a vencer (≤ 30 días) */
        List<AlertaResponse> porVencer = contratoRepository
                .findContratosEntreFechas(hoy, en30Dias)
                .stream()
                .map(r -> new AlertaResponse(
                        ((Number) r[0]).longValue(),
                        (String) r[1],
                        (String) r[2] + " " + (String) r[3],
                        r[4] != null ? (String) r[4] : "Sin área",
                        "CONTRATO_VENCIDO",
                        "Contrato vence el " + r[5]))
                .toList();

        return Stream.of(sinContrato, sinDocumentos, porVencer)
                .flatMap(List::stream)
                .toList();
    }
}