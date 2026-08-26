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

    @Override
    public ScreenPage copy(Long id) {
        ScreenPage original = getById(id);
        if (original == null) {
            throw new RuntimeException("大屏不存在");
        }
        ScreenPage copy = new ScreenPage();
        copy.setName(original.getName() + " - 副本");
        copy.setDescription(original.getDescription());
        copy.setWidth(original.getWidth());
        copy.setHeight(original.getHeight());
        copy.setBgColor(original.getBgColor());
        copy.setLayout(original.getLayout());
        copy.setStatus("draft");
        copy.setVersion(1);
        save(copy);
        return copy;
    }
}
