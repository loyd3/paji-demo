package com.paji.business.controller;

import com.paji.business.domain.BizDesign;
import com.paji.business.domain.BizOrder;
import com.paji.business.domain.BizTemplate;
import com.paji.business.repository.BizDesignRepository;
import com.paji.business.repository.BizOrderRepository;
import com.paji.business.repository.BizTemplateRepository;
import com.paji.business.service.OrderService;
import com.paji.common.core.constant.SecurityConstants;
import com.paji.common.core.domain.AjaxResult;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DesignController {

    private final BizDesignRepository designRepository;
    private final BizOrderRepository orderRepository;
    private final BizTemplateRepository templateRepository;
    private final OrderService orderService;

    public DesignController(BizDesignRepository designRepository,
                            BizOrderRepository orderRepository,
                            BizTemplateRepository templateRepository,
                            OrderService orderService) {
        this.designRepository = designRepository;
        this.orderRepository = orderRepository;
        this.templateRepository = templateRepository;
        this.orderService = orderService;
    }

    @PostMapping("/designs")
    public AjaxResult saveDesign(@RequestHeader(SecurityConstants.USER_ID) String userIdStr,
                                 @RequestBody Map<String, Object> body) {
        Long userId = Long.parseLong(userIdStr);
        BizDesign design = new BizDesign();
        design.setUserId(userId);
        design.setTitle((String) body.getOrDefault("title", "我的设计"));
        design.setProductType((String) body.get("productType"));
        design.setPreviewImage((String) body.get("previewImage"));
        design.setDesignJson((String) body.get("designJson"));
        return AjaxResult.success(designRepository.save(design));
    }

    @GetMapping("/designs/my")
    public AjaxResult myDesigns(@RequestHeader(SecurityConstants.USER_ID) String userIdStr) {
        Long userId = Long.parseLong(userIdStr);
        List<BizDesign> list = designRepository.findByUserIdOrderByCreateTimeDesc(userId);
        return AjaxResult.success(list);
    }

    @GetMapping("/designs/{id}")
    public AjaxResult getDesign(@PathVariable Long id) {
        return designRepository.findById(id)
                .map(AjaxResult::success)
                .orElse(AjaxResult.error("设计稿不存在"));
    }

    @PostMapping("/orders")
    public AjaxResult createOrder(@RequestHeader(SecurityConstants.USER_ID) String userIdStr,
                                  @RequestBody Map<String, Object> body) {
        Long userId = Long.parseLong(userIdStr);
        BizOrder order = orderService.createOrder(userId, body);
        return AjaxResult.success("下单成功", order);
    }

    @GetMapping("/orders/my")
    public AjaxResult myOrders(@RequestHeader(SecurityConstants.USER_ID) String userIdStr) {
        Long userId = Long.parseLong(userIdStr);
        return AjaxResult.success(orderRepository.findByUserIdOrderByCreateTimeDesc(userId));
    }

    @GetMapping("/orders/{orderNo}")
    public AjaxResult getOrder(@PathVariable String orderNo) {
        return orderRepository.findByOrderNo(orderNo)
                .map(AjaxResult::success)
                .orElse(AjaxResult.error("订单不存在"));
    }
}
