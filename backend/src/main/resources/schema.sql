CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    nickname VARCHAR(64) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_sys_user_username (username)
);

CREATE TABLE IF NOT EXISTS invoice (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    invoice_no VARCHAR(64) NOT NULL,
    title VARCHAR(120) NOT NULL,
    seller_name VARCHAR(120) DEFAULT '',
    category VARCHAR(32) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    used_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    usage_status VARCHAR(16) NOT NULL DEFAULT 'UNUSED',
    invoice_date DATE NOT NULL,
    used_at DATETIME NULL,
    remark VARCHAR(500) DEFAULT '',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_invoice_user_date (user_id, invoice_date),
    INDEX idx_invoice_user_status (user_id, usage_status)
);

CREATE TABLE IF NOT EXISTS invoice_usage_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    invoice_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    used_amount DECIMAL(12, 2) NOT NULL,
    remark VARCHAR(200) DEFAULT '',
    created_at DATETIME NOT NULL,
    INDEX idx_usage_log_invoice (invoice_id, created_at),
    INDEX idx_usage_log_user (user_id)
);

CREATE TABLE IF NOT EXISTS invoice_image (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    invoice_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(64) NOT NULL,
    file_size BIGINT NOT NULL,
    image_data MEDIUMBLOB NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_invoice_image_invoice (invoice_id),
    INDEX idx_invoice_image_user (user_id)
);
