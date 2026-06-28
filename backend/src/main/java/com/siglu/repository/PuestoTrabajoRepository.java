package com.siglu.repository;

import com.siglu.entity.PuestoTrabajo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PuestoTrabajoRepository extends JpaRepository<PuestoTrabajo, Long> {
    Optional<PuestoTrabajo> findByNombre(String nombre);
    boolean existsByNombre(String nombre);
}