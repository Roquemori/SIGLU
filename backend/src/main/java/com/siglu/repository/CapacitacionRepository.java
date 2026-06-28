package com.siglu.repository;

import com.siglu.entity.Capacitacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CapacitacionRepository extends JpaRepository<Capacitacion, Long> {
    List<Capacitacion> findByColaboradorId(Long colaboradorId);
}