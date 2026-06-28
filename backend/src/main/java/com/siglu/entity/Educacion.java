package com.siglu.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "educacion")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Educacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "colaborador_id", nullable = false)
    private Colaborador colaborador;

    @Column(nullable = false, length = 50)
    private String nivel;      // ej: "SECUNDARIA", "SUPERIOR", "TÉCNICO"

    @Column(length = 200)
    private String institucion;

    @Column(length = 200)
    private String tituloObtenido;

    private LocalDate fechaInicio;
    private LocalDate fechaFin;

    // auditoría
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private Long createdBy;
    private Long updatedBy;
}
