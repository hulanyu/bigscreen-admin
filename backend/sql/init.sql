-- 大屏管理表
CREATE TABLE IF NOT EXISTS screen_page (
    id          BIGSERIAL       PRIMARY KEY,
    name        VARCHAR(100)    NOT NULL,
    description VARCHAR(500),
    status      VARCHAR(20)     NOT NULL DEFAULT 'draft',       -- draft / published / offline
    width       INT             NOT NULL DEFAULT 1920,
    height      INT             NOT NULL DEFAULT 1080,
    bg_color    VARCHAR(20)     NOT NULL DEFAULT '#0a1a2e',
    layout      TEXT,                                             -- JSON: 七个插槽的组件配置
    version     INT             NOT NULL DEFAULT 1,
    create_time TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  screen_page             IS '大屏页面管理';
COMMENT ON COLUMN screen_page.name        IS '大屏名称';
COMMENT ON COLUMN screen_page.description IS '描述';
COMMENT ON COLUMN screen_page.status      IS '状态: draft-草稿, published-已发布, offline-已下线';
COMMENT ON COLUMN screen_page.width       IS '画布宽度(px)';
COMMENT ON COLUMN screen_page.height      IS '画布高度(px)';
COMMENT ON COLUMN screen_page.bg_color    IS '背景色';
COMMENT ON COLUMN screen_page.layout      IS '布局配置JSON(七个插槽的组件+数据源)';
COMMENT ON COLUMN screen_page.version     IS '发布版本号';

-- 索引
CREATE INDEX idx_screen_status ON screen_page(status);
CREATE INDEX idx_screen_name   ON screen_page(name);
