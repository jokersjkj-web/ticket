CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    nickname VARCHAR(64) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_sys_user_username (username)
);

CREATE TABLE IF NOT EXISTS sys_user_profile (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    phone VARCHAR(32) DEFAULT '',
    email VARCHAR(120) DEFAULT '',
    bio VARCHAR(200) DEFAULT '',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_sys_user_profile_user (user_id)
);

CREATE TABLE IF NOT EXISTS invoice_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    invoice_no VARCHAR(64) NOT NULL,
    product_name VARCHAR(120) NOT NULL,
    specification VARCHAR(120) DEFAULT '',
    unit VARCHAR(32) NOT NULL DEFAULT '个',
    total_quantity DECIMAL(12, 2) NOT NULL,
    used_quantity DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    usage_status VARCHAR(16) NOT NULL DEFAULT 'UNUSED',
    used_at DATETIME NULL,
    remark VARCHAR(500) DEFAULT '',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_invoice_record_user_created (user_id, created_at),
    INDEX idx_invoice_record_user_status (user_id, usage_status)
);

CREATE TABLE IF NOT EXISTS invoice_outbound_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    invoice_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    quantity DECIMAL(12, 2) NOT NULL,
    remark VARCHAR(200) DEFAULT '',
    created_at DATETIME NOT NULL,
    INDEX idx_outbound_log_invoice (invoice_id, created_at),
    INDEX idx_outbound_log_user (user_id)
);

CREATE TABLE IF NOT EXISTS invoice_record_image (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    invoice_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(64) NOT NULL,
    file_size BIGINT NOT NULL,
    image_data MEDIUMBLOB NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_invoice_record_image_invoice (invoice_id),
    INDEX idx_invoice_record_image_user (user_id)
);

CREATE TABLE IF NOT EXISTS game_save (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    game_code VARCHAR(32) NOT NULL,
    save_data TEXT NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_game_save_user_code (user_id, game_code)
);
