package com.paji.business.repository;

import com.paji.business.domain.BizDesign;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BizDesignRepository extends JpaRepository<BizDesign, Long> {
    List<BizDesign> findByUserIdOrderByCreateTimeDesc(Long userId);
}
