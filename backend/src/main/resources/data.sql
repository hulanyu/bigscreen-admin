-- 初始化示例大屏数据
INSERT INTO screen_page (name, description, status, width, height, bg_color, layout, version, create_time, update_time)
VALUES 
(
    '智慧数智园区全域态势中枢', 
    '集成全域空间飞线地图、安防多路视频监控与算力负荷指标', 
    'published', 
    1920, 
    1080, 
    '#08162f', 
    '{"leftTop":{"component":"NumberFlapper","props":{"title":"核心运营指标"},"dataSource":{"type":"static"}},"leftMiddle":{"component":"TrendLineChart","props":{"title":"网络流量并发趋势"},"dataSource":{"type":"static"}},"leftBottom":{"component":"RankBarChart","props":{"title":"各运营中心效能排名"},"dataSource":{"type":"static"}},"center":{"component":"MapGeoFly","props":{"title":"全域空间网络态势感知"},"dataSource":{"type":"static"}},"rightTop":{"component":"VideoMonitor","props":{"title":"安防与园区实时监控"},"dataSource":{"type":"static"}},"rightMiddle":{"component":"ScrollTable","props":{"title":"实时告警事件预警"},"dataSource":{"type":"static"}},"rightBottom":{"component":"GaugeDashboard","props":{"title":"算力核心能效负荷"},"dataSource":{"type":"static"}}}',
    1, 
    CURRENT_TIMESTAMP, 
    CURRENT_TIMESTAMP
),
(
    '绿色低碳与微生态监测大屏', 
    '实时监测园区空气质量、温湿度传感网、能源消耗与设备资产分布', 
    'published', 
    1920, 
    1080, 
    '#061b2d', 
    '{"leftTop":{"component":"NumberFlapper","props":{"title":"能耗微指标"},"dataSource":{"type":"static"}},"leftMiddle":{"component":"TrendLineChart","props":{"title":"碳排走势"},"dataSource":{"type":"static"}},"leftBottom":{"component":"RankBarChart","props":{"title":"各楼宇能耗"},"dataSource":{"type":"static"}},"center":{"component":"WeatherEnvCard","props":{"title":"园区微生态气象感知"},"dataSource":{"type":"static"}},"rightTop":{"component":"CategoryPieChart","props":{"title":"节能设备占比"},"dataSource":{"type":"static"}},"rightMiddle":{"component":"ScrollTable","props":{"title":"能效越限事件"},"dataSource":{"type":"static"}},"rightBottom":{"component":"GaugeDashboard","props":{"title":"负荷安全指数"},"dataSource":{"type":"static"}}}',
    1, 
    CURRENT_TIMESTAMP, 
    CURRENT_TIMESTAMP
);
