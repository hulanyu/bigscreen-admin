package com.bigscreen.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.bigscreen.entity.ScreenPage;
import com.bigscreen.mapper.ScreenPageMapper;
import com.bigscreen.service.ScreenPageService;
import org.springframework.stereotype.Service;

@Service
public class ScreenPageServiceImpl extends ServiceImpl<ScreenPageMapper, ScreenPage>
        implements ScreenPageService {

    @Override
    public void publish(Long id) {
        ScreenPage page = getById(id);
        if (page == null) {
            throw new RuntimeException("大屏不存在");
        }
        page.setStatus("published");
        page.setVersion(page.getVersion() + 1);
        updateById(page);
    }

    @Override
    public void offline(Long id) {
        ScreenPage page = getById(id);
        if (page == null) {
            throw new RuntimeException("大屏不存在");
        }
        page.setStatus("offline");
        updateById(page);
    }
}
