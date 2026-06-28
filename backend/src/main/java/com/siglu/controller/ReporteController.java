package com.siglu.controller;

import com.siglu.dto.ApiResponse;
import com.siglu.dto.PageResponse;
import com.siglu.dto.ReporteRequest;
import com.siglu.dto.ReporteResponse;
import com.siglu.service.ReporteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@Slf4j
@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService reporteService;

    /**
     * POST /api/reportes/colaboradores — usado por reporteApi.js (frontend actual)
     */
    @PostMapping("/colaboradores")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<PageResponse<ReporteResponse>>> generarReportePost(
            @RequestBody ReporteRequest request,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("apellidoPaterno").ascending());
        return ResponseEntity.ok(ApiResponse.success(
                reporteService.generarReporte(request, pageable)));
    }

    /**
     * GET /api/reportes/colaboradores — alternativa con query params
     */
    @GetMapping("/colaboradores")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<PageResponse<ReporteResponse>>> generarReporteGet(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) Boolean estado,
            @RequestParam(required = false) Long tipoContratoId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        ReporteRequest request = new ReporteRequest(area, estado, tipoContratoId, fechaInicio, fechaFin);
        Pageable pageable = PageRequest.of(page, size, Sort.by("apellidoPaterno").ascending());
        return ResponseEntity.ok(ApiResponse.success(
                reporteService.generarReporte(request, pageable)));
    }

    /**
     * GET /api/reportes/exportar/excel
     */
    @GetMapping("/exportar/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<byte[]> exportarExcel(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) Boolean estado,
            @RequestParam(required = false) Long tipoContratoId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {

        ReporteRequest request = new ReporteRequest(area, estado, tipoContratoId, fechaInicio, fechaFin);
        byte[] excel = reporteService.exportarExcel(request);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"reporte_legajos.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(excel);
    }

    /**
     * GET /api/reportes/exportar/pdf
     */
    @GetMapping("/exportar/pdf")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<byte[]> exportarPdf(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) Boolean estado,
            @RequestParam(required = false) Long tipoContratoId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {

        ReporteRequest request = new ReporteRequest(area, estado, tipoContratoId, fechaInicio, fechaFin);
        byte[] pdf = reporteService.exportarPdf(request);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"reporte_legajos.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}