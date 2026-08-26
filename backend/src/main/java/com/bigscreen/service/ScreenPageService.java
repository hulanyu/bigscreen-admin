package com.bigscreen.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.bigscreen.entity.ScreenPage;

public interface ScreenPageService extends IService<ScreenPage> {

    /** 发布大屏 */
    void publish(Long id);

    /** 下线大屏 */
    void offline(Long id);

    /** 复制/克隆大屏 */
    ScreenPage copy(Long id);
}
