package com.siglu.controller;

import com.siglu.dto.ApiResponse;
import com.siglu.dto.InformeEscalafonarioResponse;
import com.siglu.service.InformeEscalafonarioService;
import com.siglu.service.InformeEscalafonaroPdfService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/informe-escalafonario")
@RequiredArgsConstructor
public class InformeEscalafonarioController {

    private final InformeEscalafonarioService    informeService;
    private final InformeEscalafonaroPdfService  pdfService;

    /**
     * GET /api/informe-escalafonario/{colaboradorId}
     * Retorna el informe completo en JSON (para renderizar en el frontend)
     */
    @GetMapping("/{colaboradorId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<InformeEscalafonarioResponse>> obtenerInforme(
            @PathVariable Long colaboradorId) {
        InformeEscalafonarioResponse informe = informeService.generarInforme(colaboradorId);
        return ResponseEntity.ok(ApiResponse.success(informe));
    }

    /**
     * GET /api/informe-escalafonario/{colaboradorId}/pdf
     * Genera y descarga el Informe Escalafonario en PDF
     */
    @GetMapping("/{colaboradorId}/pdf")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<byte[]> descargarPdf(@PathVariable Long colaboradorId) {
        InformeEscalafonarioResponse informe = informeService.generarInforme(colaboradorId);
        byte[] pdf = pdfService.generarPdf(informe);
        String filename = String.format("informe_escalafonario_%s.pdf", informe.dni());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
