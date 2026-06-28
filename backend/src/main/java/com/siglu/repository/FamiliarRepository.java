package com.siglu.repository;

import com.siglu.entity.Familiar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FamiliarRepository extends JpaRepository<Familiar, Long> {
    List<Familiar> findByColaboradorId(Long colaboradorId);
}