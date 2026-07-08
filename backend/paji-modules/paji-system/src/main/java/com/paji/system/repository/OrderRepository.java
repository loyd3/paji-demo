package com.paji.system.repository;

import com.paji.system.domain.BizOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<BizOrder, Long> {
    List<BizOrder> findAllByOrderByCreateTimeDesc();
}
