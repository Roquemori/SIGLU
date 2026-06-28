package com.siglu.repository;

import com.siglu.entity.Contrato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ContratoRepository extends JpaRepository<Contrato, Long> {

    Optional<Contrato> findByColaboradorIdAndEstadoTrue(Long colaboradorId);

    List<Contrato> findByColaboradorIdOrderByFechaInicioDesc(Long colaboradorId);

    List<Contrato> findByColaboradorId(Long colaboradorId);

    Optional<Contrato> findTopByColaboradorIdOrderByFechaInicioDesc(Long colaboradorId);

    @Query("SELECT c FROM Contrato c WHERE c.colaborador.id = :colaboradorId AND c.estado = true")
    Optional<Contrato> findContratoActivoByColaboradorId(@Param("colaboradorId") Long colaboradorId);

    boolean existsByColaboradorIdAndEstadoTrue(Long colaboradorId);

    // ── Dashboard: total de contratos activos ──
    long countByEstadoTrue();

    // ── Dashboard: contratos activos agrupados por tipo ──
    @Query("SELECT tc.nombre, COUNT(c.id) " +
           "FROM Contrato c " +
           "JOIN c.tipoContrato tc " +
           "WHERE c.estado = true " +
           "GROUP BY tc.nombre " +
           "ORDER BY COUNT(c.id) DESC")
    List<Object[]> countByTipoContrato();

    // ── Dashboard alertas: contratos activos próximos a vencer ──
    @Query("SELECT col.id, col.dni, col.nombres, col.apellidoPaterno, " +
           "a.nombre, c.fechaFin " +
           "FROM Contrato c " +
           "JOIN c.colaborador col " +
           "LEFT JOIN c.area a " +
           "WHERE c.estado = true " +
           "AND c.fechaFin IS NOT NULL " +
           "AND c.fechaFin BETWEEN :desde AND :hasta " +
           "ORDER BY c.fechaFin ASC")
    List<Object[]> findContratosEntreFechas(
            @Param("desde") LocalDate desde,
            @Param("hasta") LocalDate hasta);
}