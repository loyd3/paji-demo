package com.paji.business.service;

import com.paji.business.domain.BizOrder;
import com.paji.business.repository.BizOrderRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final Map<String, Map<String, BigDecimal>> BASE_PRICES = Map.of(
            "badge", Map.of("32", bd(6), "58", bd(8), "75", bd(12)),
            "standee", Map.of("32", bd(12), "58", bd(18), "75", bd(25))
    );

    private static final Map<String, BigDecimal> FINISH_EXTRA = Map.of(
            "matte", bd(0),
            "glitter", bd(2),
            "holographic", bd(3)
    );

    private final BizOrderRepository orderRepository;

    public OrderService(BizOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public BizOrder createOrder(Long userId, Map<String, Object> body) {
        String productType = (String) body.get("productType");
        String sizeId = (String) body.get("sizeId");
        String finishId = (String) body.getOrDefault("finishId", "matte");
        int quantity = ((Number) body.getOrDefault("quantity", 1)).intValue();

        BigDecimal unit = BASE_PRICES.getOrDefault(productType, BASE_PRICES.get("badge"))
                .getOrDefault(sizeId, bd(8))
                .add(FINISH_EXTRA.getOrDefault(finishId, bd(0)));

        double discount = quantity >= 50 ? 0.85 : quantity >= 20 ? 0.9 : quantity >= 10 ? 0.95 : 1.0;
        BigDecimal total = unit.multiply(bd(quantity)).multiply(bd(discount)).setScale(2, RoundingMode.HALF_UP);

        BizOrder order = new BizOrder();
        order.setOrderNo(generateOrderNo());
        order.setUserId(userId);
        order.setProductType(productType);
        order.setSizeId(sizeId);
        order.setFinishId(finishId);
        order.setQuantity(quantity);
        order.setUnitPrice(unit);
        order.setTotalPrice(total);
        order.setPreviewImage((String) body.get("previewImage"));
        if (body.get("designId") != null) {
            order.setDesignId(((Number) body.get("designId")).longValue());
        }
        order.setStatus("0");
        return orderRepository.save(order);
    }

    private static BigDecimal bd(double v) {
        return BigDecimal.valueOf(v);
    }

    private String generateOrderNo() {
        String time = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "PJ" + time + rand;
    }
}
