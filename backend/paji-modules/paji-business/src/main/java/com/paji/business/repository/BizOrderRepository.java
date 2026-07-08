package com.paji.business.repository;

import com.paji.business.domain.BizOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BizOrderRepository extends JpaRepository<BizOrder, Long> {
    List<BizOrder> findByUserIdOrderByCreateTimeDesc(Long userId);
    Optional<BizOrder> findByOrderNo(String orderNo);
    List<BizOrder> findAllByOrderByCreateTimeDesc();
}
