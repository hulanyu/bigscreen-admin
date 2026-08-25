-- 大屏管理核心表结构定义 (PostgreSQL)
CREATE TABLE IF NOT EXISTS screen_page (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    width INT NOT NULL DEFAULT 1920,
    height INT NOT NULL DEFAULT 1080,
    bg_color VARCHAR(30) NOT NULL DEFAULT '#0a1a2e',
    layout TEXT,
    version INT NOT NULL DEFAULT 1,
    create_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_screen_status ON screen_page(status);
CREATE INDEX IF NOT EXISTS idx_screen_update_time ON screen_page(update_time DESC);
