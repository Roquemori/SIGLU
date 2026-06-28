package com.siglu.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "capacitacion")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Capacitacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "colaborador_id", nullable = false)
    private Colaborador colaborador;

    @Column(nullable = false, length = 200)
    private String cursoNombre;

    @Column(length = 200)
    private String institucion;

    private Short horas;

    private LocalDate fechaInicio;
    private LocalDate fechaFin;

    @Column(columnDefinition = "text")
    private String certificadoArchivo;

    // auditoría
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private Long createdBy;
    private Long updatedBy;
}