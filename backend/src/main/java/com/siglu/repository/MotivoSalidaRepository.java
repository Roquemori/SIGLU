package com.siglu.repository;

import com.siglu.entity.MotivoSalida;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MotivoSalidaRepository extends JpaRepository<MotivoSalida, Long> {
}