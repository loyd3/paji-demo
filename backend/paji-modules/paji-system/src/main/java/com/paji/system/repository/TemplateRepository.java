package com.paji.system.repository;

import com.paji.system.domain.BizTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TemplateRepository extends JpaRepository<BizTemplate, Long> {
    List<BizTemplate> findAllByOrderBySortOrderAsc();
}
