package com.siglu.controller;

import com.siglu.dto.AlertaResponse;
import com.siglu.dto.ApiResponse;
import com.siglu.dto.DashboardResponse;
import com.siglu.service.DashboardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * GET /api/dashboard/indicadores
     * Retorna KPIs: totales, conteos por área, tipo contrato, documentos por sección.
     */
    @GetMapping("/indicadores")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<DashboardResponse>> obtenerIndicadores() {
        DashboardResponse response = dashboardService.obtenerIndicadores();
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * GET /api/dashboard/alertas
     * Retorna alertas: sin documentos, sin contrato, contratos próximos a vencer.
     */
    @GetMapping("/alertas")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<ApiResponse<List<AlertaResponse>>> obtenerAlertas() {
        List<AlertaResponse> alertas = dashboardService.obtenerAlertas();
        return ResponseEntity.ok(ApiResponse.success(alertas));
    }
}