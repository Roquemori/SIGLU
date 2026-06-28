package com.siglu.controller;

import com.siglu.dto.PuestoTrabajoDTO;
import com.siglu.dto.PuestoTrabajoRequestDTO;
import com.siglu.service.PuestoTrabajoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/puestos")
@RequiredArgsConstructor
public class PuestoTrabajoController {

    private final PuestoTrabajoService puestoTrabajoService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")   // ← CORREGIDO
    public ResponseEntity<List<PuestoTrabajoDTO>> list() {
        return ResponseEntity.ok(puestoTrabajoService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PuestoTrabajoDTO> get(@PathVariable Long id) {
        return ResponseEntity.ok(puestoTrabajoService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PuestoTrabajoDTO> create(@Valid @RequestBody PuestoTrabajoRequestDTO dto) {
        return new ResponseEntity<>(puestoTrabajoService.create(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PuestoTrabajoDTO> update(@PathVariable Long id,
                                                   @Valid @RequestBody PuestoTrabajoRequestDTO dto) {
        return ResponseEntity.ok(puestoTrabajoService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        puestoTrabajoService.delete(id);
        return ResponseEntity.noContent().build();
    }
}