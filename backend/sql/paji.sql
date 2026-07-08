-- PAJI Cloud 初始化脚本（若依风格微服务共用库）
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS paji_cloud DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE paji_cloud;

-- 系统用户表
DROP TABLE IF EXISTS sys_user;
CREATE TABLE sys_user (
    user_id     BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(64)  NOT NULL UNIQUE,
    password    VARCHAR(128) NOT NULL,
    nick_name   VARCHAR(64),
    role        VARCHAR(32)  DEFAULT 'user',
    status      CHAR(1)      DEFAULT '0',
    create_time DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='系统用户';

-- 设计稿表
DROP TABLE IF EXISTS biz_design;
CREATE TABLE biz_design (
    design_id     BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id       BIGINT,
    title         VARCHAR(100),
    product_type  VARCHAR(20),
    preview_image LONGTEXT,
    design_json   LONGTEXT,
    create_time   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='用户设计稿';

-- 订单表
DROP TABLE IF EXISTS biz_order;
CREATE TABLE biz_order (
    order_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no      VARCHAR(32) NOT NULL UNIQUE,
    user_id       BIGINT,
    product_type  VARCHAR(20),
    size_id       VARCHAR(10),
    finish_id     VARCHAR(20),
    quantity      INT,
    unit_price    DECIMAL(10,2),
    total_price   DECIMAL(10,2),
    status        CHAR(1) DEFAULT '0',
    preview_image LONGTEXT,
    design_id     BIGINT,
    create_time   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='定制订单';

-- 主题模板表
DROP TABLE IF EXISTS biz_template;
CREATE TABLE biz_template (
    template_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50),
    bg_color    VARCHAR(20),
    text_color  VARCHAR(20),
    sample_text VARCHAR(100),
    status      CHAR(1) DEFAULT '0',
    sort_order  INT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='设计模板';

-- 初始用户（密码 123456，启动时 AuthDataInitializer 会校正哈希）
INSERT INTO sys_user (username, password, nick_name, role, status) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', '运营管理员', 'admin', '0'),
('otaku', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', '谷圈用户', 'user', '0');

-- 初始模板
INSERT INTO biz_template (name, bg_color, text_color, sample_text, status, sort_order) VALUES
('樱花粉', '#ffb7d5', '#ffffff', '推し活中♡', '0', 1),
('赛博紫', '#7c3aed', '#e9d5ff', 'OTAKU MODE', '0', 2),
('清透蓝', '#38bdf8', '#ffffff', '本命最高！', '0', 3),
('午夜黑', '#1e1b4b', '#fbbf24', 'ONLY ONE', '0', 4);
