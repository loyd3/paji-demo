package com.paji.business.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "biz_design")
public class BizDesign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long designId;

    private Long userId;

    @Column(length = 100)
    private String title;

    @Column(length = 20)
    private String productType;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String previewImage;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String designJson;

    private LocalDateTime createTime;

    @PrePersist
    void onCreate() {
        createTime = LocalDateTime.now();
    }

    public Long getDesignId() { return designId; }
    public void setDesignId(Long designId) { this.designId = designId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public String getPreviewImage() { return previewImage; }
    public void setPreviewImage(String previewImage) { this.previewImage = previewImage; }
    public String getDesignJson() { return designJson; }
    public void setDesignJson(String designJson) { this.designJson = designJson; }
    public LocalDateTime getCreateTime() { return createTime; }
}
