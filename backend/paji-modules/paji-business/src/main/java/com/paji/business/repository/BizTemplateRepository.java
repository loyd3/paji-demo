package com.paji.business.repository;

import com.paji.business.domain.BizTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BizTemplateRepository extends JpaRepository<BizTemplate, Long> {
    List<BizTemplate> findByStatusOrderBySortOrderAsc(String status);
}
