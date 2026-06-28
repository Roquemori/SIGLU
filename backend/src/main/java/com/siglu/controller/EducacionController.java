package com.siglu.controller;

import com.siglu.dto.EducacionDTO;
import com.siglu.dto.EducacionRequestDTO;
import com.siglu.service.EducacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/colaboradores/{colaboradorId}/educaciones")
@RequiredArgsConstructor
public class EducacionController {

    private final EducacionService educacionService;

    @GetMapping
    public ResponseEntity<List<EducacionDTO>> list(@PathVariable Long colaboradorId) {
        return ResponseEntity.ok(educacionService.listByColaborador(colaboradorId));
    }

    @PostMapping
    public ResponseEntity<EducacionDTO> create(@PathVariable Long colaboradorId,
                                               @Valid @RequestBody EducacionRequestDTO dto) {
        return new ResponseEntity<>(educacionService.create(colaboradorId, dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EducacionDTO> update(@PathVariable Long colaboradorId,
                                               @PathVariable Long id,
                                               @Valid @RequestBody EducacionRequestDTO dto) {
        return ResponseEntity.ok(educacionService.update(colaboradorId, id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long colaboradorId,
                                       @PathVariable Long id) {
        educacionService.delete(colaboradorId, id);
        return ResponseEntity.noContent().build();
    }
}