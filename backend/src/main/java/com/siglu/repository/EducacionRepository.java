package com.siglu.repository;

import com.siglu.entity.Educacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EducacionRepository extends JpaRepository<Educacion, Long> {
    List<Educacion> findByColaboradorId(Long colaboradorId);
}