package com.siglu.controller;

import com.siglu.dto.ApiResponse;
import com.siglu.dto.ContratoDTO;
import com.siglu.dto.ContratoRequestDTO;
import com.siglu.service.ContratoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/contratos")
@RequiredArgsConstructor
public class ContratoController {

    private final ContratoService contratoService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<ApiResponse<ContratoDTO>> create(@Valid @RequestBody ContratoRequestDTO request) {
        ContratoDTO response = contratoService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Contrato creado exitosamente"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<ApiResponse<ContratoDTO>> update(@PathVariable Long id,
                                                           @Valid @RequestBody ContratoRequestDTO request) {
        ContratoDTO response = contratoService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Contrato actualizado exitosamente"));
    }

    @PatchMapping("/{id}/finalizar")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<ApiResponse<Void>> finalizarContrato(
            @PathVariable Long id,
            @RequestParam Long motivoSalidaId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaCese) {
        contratoService.finalizarContrato(id, motivoSalidaId, fechaCese);
        return ResponseEntity.ok(ApiResponse.success(null, "Contrato finalizado exitosamente"));
    }

    @GetMapping("/colaborador/{colaboradorId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<List<ContratoDTO>>> findAllByColaboradorId(@PathVariable Long colaboradorId) {
        List<ContratoDTO> response = contratoService.findAllByColaboradorId(colaboradorId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<ContratoDTO>> findById(@PathVariable Long id) {
        ContratoDTO response = contratoService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/colaborador/{colaboradorId}/activo")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CONSULTA')")
    public ResponseEntity<ApiResponse<ContratoDTO>> getContratoActivo(@PathVariable Long colaboradorId) {
        ContratoDTO response = contratoService.findContratoActivoByColaboradorId(colaboradorId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}