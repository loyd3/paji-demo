package com.paji.system.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "biz_design")
public class BizDesign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long designId;
    private Long userId;
    private String title;
    private String productType;
    @Lob
    private String previewImage;
    private LocalDateTime createTime;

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
    public LocalDateTime getCreateTime() { return createTime; }
}
