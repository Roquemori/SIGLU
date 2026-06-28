package com.siglu.controller;

import com.siglu.dto.FamiliarDTO;
import com.siglu.dto.FamiliarRequestDTO;
import com.siglu.service.FamiliarService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/colaboradores/{colaboradorId}/familiares")
@RequiredArgsConstructor
public class FamiliarController {

    private final FamiliarService familiarService;

    @GetMapping
    public ResponseEntity<List<FamiliarDTO>> list(@PathVariable Long colaboradorId) {
        return ResponseEntity.ok(familiarService.listByColaborador(colaboradorId));
    }

    @PostMapping
    public ResponseEntity<FamiliarDTO> create(@PathVariable Long colaboradorId,
                                              @Valid @RequestBody FamiliarRequestDTO dto) {
        return new ResponseEntity<>(familiarService.create(colaboradorId, dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FamiliarDTO> update(@PathVariable Long colaboradorId,
                                              @PathVariable Long id,
                                              @Valid @RequestBody FamiliarRequestDTO dto) {
        return ResponseEntity.ok(familiarService.update(colaboradorId, id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long colaboradorId, @PathVariable Long id) {
        familiarService.delete(colaboradorId, id);
        return ResponseEntity.noContent().build();
    }
}