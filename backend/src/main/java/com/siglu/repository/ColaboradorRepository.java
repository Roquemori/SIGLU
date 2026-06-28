package com.siglu.repository;

import com.siglu.entity.Colaborador;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ColaboradorRepository extends JpaRepository<Colaborador, Long> {

    Optional<Colaborador> findByDni(String dni);
    boolean existsByDni(String dni);

    @Query("SELECT c FROM Colaborador c WHERE " +
           "(:activo IS NULL OR c.activo = :activo) AND " +
           "(LOWER(c.dni) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.nombres) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.apellidoPaterno) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.apellidoMaterno) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Colaborador> searchWithFilters(
        @Param("search") String search,
        @Param("activo") Boolean activo,
        Pageable pageable);

    Page<Colaborador> findByActivoTrue(Pageable pageable);
    Page<Colaborador> findByActivoFalse(Pageable pageable);

    // ── Dashboard: total de colaboradores activos ──
    long countByActivoTrue();

    // ── Dashboard: activos agrupados por área (JOIN desde Contrato) ──
    @Query("SELECT a.nombre, COUNT(DISTINCT col.id) " +
           "FROM Contrato ct " +
           "JOIN ct.colaborador col " +
           "JOIN ct.area a " +
           "WHERE col.activo = true AND ct.estado = true " +
           "GROUP BY a.nombre " +
           "ORDER BY COUNT(DISTINCT col.id) DESC")
    List<Object[]> countByArea();

    // ── Dashboard alertas: activos sin ningún documento ──
    @Query("SELECT col.id, col.dni, col.nombres, col.apellidoPaterno, " +
           "(SELECT a2.nombre FROM Contrato ct2 JOIN ct2.area a2 " +
           " WHERE ct2.colaborador = col AND ct2.estado = true) " +
           "FROM Colaborador col " +
           "WHERE col.activo = true " +
           "AND NOT EXISTS (" +
           "  SELECT 1 FROM Documento d WHERE d.colaborador = col AND d.activo = true" +
           ")")
    List<Object[]> findActivosSinDocumentos();

    // ── Dashboard alertas: activos sin contrato vigente ──
    @Query("SELECT col.id, col.dni, col.nombres, col.apellidoPaterno " +
           "FROM Colaborador col " +
           "WHERE col.activo = true " +
           "AND NOT EXISTS (" +
           "  SELECT 1 FROM Contrato ct WHERE ct.colaborador = col AND ct.estado = true" +
           ")")
    List<Object[]> findActivosSinContratoActivo();
}
