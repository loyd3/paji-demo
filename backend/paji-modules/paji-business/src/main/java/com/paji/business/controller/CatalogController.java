package com.paji.business.controller;

import com.paji.business.domain.BizTemplate;
import com.paji.business.repository.BizTemplateRepository;
import com.paji.common.core.domain.AjaxResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final BizTemplateRepository templateRepository;

    public CatalogController(BizTemplateRepository templateRepository) {
        this.templateRepository = templateRepository;
    }

    @GetMapping("/products")
    public AjaxResult products() {
        return AjaxResult.success(Map.of(
                "productTypes", List.of(
                        Map.of("id", "badge", "name", "吧唧", "emoji", "⚪"),
                        Map.of("id", "standee", "name", "立牌", "emoji", "🪧")),
                "sizes", List.of(
                        Map.of("id", "32", "mm", 32, "badgePrice", 6, "standeePrice", 12),
                        Map.of("id", "58", "mm", 58, "badgePrice", 8, "standeePrice", 18),
                        Map.of("id", "75", "mm", 75, "badgePrice", 12, "standeePrice", 25)),
                "finishes", List.of(
                        Map.of("id", "matte", "name", "哑光", "extra", 0),
                        Map.of("id", "glitter", "name", "闪粉", "extra", 2),
                        Map.of("id", "holographic", "name", "镭射", "extra", 3))
        ));
    }

    @GetMapping("/templates")
    public AjaxResult templates() {
        List<BizTemplate> list = templateRepository.findByStatusOrderBySortOrderAsc("0");
        return AjaxResult.success(list);
    }

    @GetMapping("/stickers")
    public AjaxResult stickers() {
        return AjaxResult.success(List.of(
                Map.of("id", "star", "name", "星星"),
                Map.of("id", "heart", "name", "爱心"),
                Map.of("id", "sparkle", "name", "闪粉"),
                Map.of("id", "cat", "name", "猫耳"),
                Map.of("id", "fire", "name", "热呼"),
                Map.of("id", "crown", "name", "王冠")
        ));
    }
}
