package com.paji.system.repository;

import com.paji.system.domain.BizDesign;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DesignRepository extends JpaRepository<BizDesign, Long> {
    List<BizDesign> findAllByOrderByCreateTimeDesc();
}
