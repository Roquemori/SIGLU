package com.siglu.controller;

import com.siglu.dto.CapacitacionDTO;
import com.siglu.dto.CapacitacionRequestDTO;
import com.siglu.service.CapacitacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/colaboradores/{colaboradorId}/capacitaciones")
@RequiredArgsConstructor
public class CapacitacionController {

    private final CapacitacionService capacitacionService;

    @GetMapping
    public ResponseEntity<List<CapacitacionDTO>> list(@PathVariable Long colaboradorId) {
        return ResponseEntity.ok(capacitacionService.listByColaborador(colaboradorId));
    }

    @PostMapping
    public ResponseEntity<CapacitacionDTO> create(@PathVariable Long colaboradorId,
                                                  @Valid @RequestBody CapacitacionRequestDTO dto) {
        return new ResponseEntity<>(capacitacionService.create(colaboradorId, dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CapacitacionDTO> update(@PathVariable Long colaboradorId,
                                                  @PathVariable Long id,
                                                  @Valid @RequestBody CapacitacionRequestDTO dto) {
        return ResponseEntity.ok(capacitacionService.update(colaboradorId, id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long colaboradorId,
                                       @PathVariable Long id) {
        capacitacionService.delete(colaboradorId, id);
        return ResponseEntity.noContent().build();
    }
}