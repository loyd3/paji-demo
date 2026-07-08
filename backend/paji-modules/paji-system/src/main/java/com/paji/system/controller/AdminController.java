package com.paji.system.controller;

import com.paji.common.core.constant.SecurityConstants;
import com.paji.common.core.domain.AjaxResult;
import com.paji.system.domain.BizDesign;
import com.paji.system.domain.BizOrder;
import com.paji.system.domain.BizTemplate;
import com.paji.system.repository.DesignRepository;
import com.paji.system.repository.OrderRepository;
import com.paji.system.repository.TemplateRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/system")
public class AdminController {

    private final OrderRepository orderRepository;
    private final DesignRepository designRepository;
    private final TemplateRepository templateRepository;

    public AdminController(OrderRepository orderRepository,
                           DesignRepository designRepository,
                           TemplateRepository templateRepository) {
        this.orderRepository = orderRepository;
        this.designRepository = designRepository;
        this.templateRepository = templateRepository;
    }

    private void checkAdmin(String role) {
        if (!"admin".equals(role)) {
            throw new RuntimeException("无权限访问管理后台");
        }
    }

    @GetMapping("/dashboard")
    public AjaxResult dashboard(@RequestHeader(SecurityConstants.ROLE) String role) {
        checkAdmin(role);
        Map<String, Object> stats = new HashMap<>();
        stats.put("orderCount", orderRepository.count());
        stats.put("designCount", designRepository.count());
        stats.put("templateCount", templateRepository.count());
        stats.put("pendingOrders", orderRepository.findAllByOrderByCreateTimeDesc().stream()
                .filter(o -> "0".equals(o.getStatus())).count());
        return AjaxResult.success(stats);
    }

    @GetMapping("/order/list")
    public AjaxResult orderList(@RequestHeader(SecurityConstants.ROLE) String role) {
        checkAdmin(role);
        List<BizOrder> list = orderRepository.findAllByOrderByCreateTimeDesc();
        return AjaxResult.success(list);
    }

    @PutMapping("/order/{id}/status")
    public AjaxResult updateOrderStatus(@RequestHeader(SecurityConstants.ROLE) String role,
                                        @PathVariable Long id,
                                        @RequestBody Map<String, String> body) {
        checkAdmin(role);
        BizOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("订单不存在"));
        order.setStatus(body.get("status"));
        orderRepository.save(order);
        return AjaxResult.success("状态已更新");
    }

    @GetMapping("/design/list")
    public AjaxResult designList(@RequestHeader(SecurityConstants.ROLE) String role) {
        checkAdmin(role);
        return AjaxResult.success(designRepository.findAllByOrderByCreateTimeDesc());
    }

    @GetMapping("/template/list")
    public AjaxResult templateList(@RequestHeader(SecurityConstants.ROLE) String role) {
        checkAdmin(role);
        return AjaxResult.success(templateRepository.findAllByOrderBySortOrderAsc());
    }

    @PostMapping("/template")
    public AjaxResult addTemplate(@RequestHeader(SecurityConstants.ROLE) String role,
                                  @RequestBody BizTemplate template) {
        checkAdmin(role);
        return AjaxResult.success(templateRepository.save(template));
    }

    @PutMapping("/template/{id}")
    public AjaxResult updateTemplate(@RequestHeader(SecurityConstants.ROLE) String role,
                                     @PathVariable Long id,
                                     @RequestBody BizTemplate body) {
        checkAdmin(role);
        BizTemplate tpl = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("模板不存在"));
        tpl.setName(body.getName());
        tpl.setBgColor(body.getBgColor());
        tpl.setTextColor(body.getTextColor());
        tpl.setSampleText(body.getSampleText());
        tpl.setStatus(body.getStatus());
        tpl.setSortOrder(body.getSortOrder());
        return AjaxResult.success(templateRepository.save(tpl));
    }

    @DeleteMapping("/template/{id}")
    public AjaxResult deleteTemplate(@RequestHeader(SecurityConstants.ROLE) String role,
                                     @PathVariable Long id) {
        checkAdmin(role);
        templateRepository.deleteById(id);
        return AjaxResult.success();
    }
}
