package com.siglu.repository;

import com.siglu.dto.ReporteResponse;
import com.siglu.entity.Colaborador;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public interface ReporteRepository extends JpaRepository<Colaborador, Long> {

    @Query("SELECT new com.siglu.dto.ReporteResponse(" +
           "c.id, c.dni, c.nombres, c.apellidoPaterno, c.apellidoMaterno, " +
           "COALESCE(a.nombre, 'Sin área'), " +
           "COALESCE(tc.nombre, 'Sin contrato'), " +
           "COALESCE(pt.nombre, 'Sin puesto'), " +
           "ct.fechaInicio, ct.fechaFin, c.activo) " +
           "FROM Colaborador c " +
           // LEFT JOIN solo con contrato activo para evitar duplicados
           "LEFT JOIN Contrato ct ON ct.colaborador.id = c.id AND ct.estado = true " +
           "LEFT JOIN ct.area a " +
           "LEFT JOIN ct.tipoContrato tc " +
           "LEFT JOIN ct.puestoTrabajo pt " +
           "WHERE (:area IS NULL OR a.nombre = :area) " +
           "AND (:estado IS NULL OR c.activo = :estado) " +
           "AND (:tipoContratoId IS NULL OR tc.id = :tipoContratoId) " +
           "AND (:fechaInicio IS NULL OR ct.fechaInicio >= :fechaInicio) " +
           "AND (:fechaFin IS NULL OR ct.fechaInicio <= :fechaFin) " +
           "ORDER BY c.apellidoPaterno ASC, c.nombres ASC")
    Page<ReporteResponse> generarReporte(
        @Param("area")           String area,
        @Param("estado")         Boolean estado,
        @Param("tipoContratoId") Long tipoContratoId,
        @Param("fechaInicio")    LocalDate fechaInicio,
        @Param("fechaFin")       LocalDate fechaFin,
        Pageable pageable
    );
}
