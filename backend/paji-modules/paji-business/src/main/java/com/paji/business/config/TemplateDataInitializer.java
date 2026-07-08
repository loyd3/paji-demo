package com.paji.business.config;

import com.paji.business.domain.BizTemplate;
import com.paji.business.repository.BizTemplateRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * 校正主题模板中文数据（修复 MySQL 初始化 latin1 导致的乱码）
 */
@Component
public class TemplateDataInitializer implements CommandLineRunner {

    private final BizTemplateRepository templateRepository;

    public TemplateDataInitializer(BizTemplateRepository templateRepository) {
        this.templateRepository = templateRepository;
    }

    @Override
    public void run(String... args) {
        upsert(1, "樱花粉", "#ffb7d5", "#ffffff", "推し活中♡");
        upsert(2, "赛博紫", "#7c3aed", "#e9d5ff", "OTAKU MODE");
        upsert(3, "清透蓝", "#38bdf8", "#ffffff", "本命最高！");
        upsert(4, "午夜黑", "#1e1b4b", "#fbbf24", "ONLY ONE");
    }

    private void upsert(int sortOrder, String name, String bgColor, String textColor, String sampleText) {
        BizTemplate tpl = templateRepository.findByStatusOrderBySortOrderAsc("0").stream()
                .filter(t -> sortOrder == (t.getSortOrder() == null ? 0 : t.getSortOrder()))
                .findFirst()
                .orElseGet(BizTemplate::new);

        tpl.setName(name);
        tpl.setBgColor(bgColor);
        tpl.setTextColor(textColor);
        tpl.setSampleText(sampleText);
        tpl.setStatus("0");
        tpl.setSortOrder(sortOrder);
        templateRepository.save(tpl);
    }
}
