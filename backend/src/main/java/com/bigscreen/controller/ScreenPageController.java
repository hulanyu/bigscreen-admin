package com.bigscreen.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.bigscreen.common.Result;
import com.bigscreen.entity.ScreenPage;
import com.bigscreen.service.ScreenPageService;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/screen")
public class ScreenPageController {

    private final ScreenPageService screenPageService;

    public ScreenPageController(ScreenPageService screenPageService) {
        this.screenPageService = screenPageService;
    }

    /** 分页查询 */
    @GetMapping("/list")
    public Result<Page<ScreenPage>> list(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {

        LambdaQueryWrapper<ScreenPage> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(name)) {
            wrapper.like(ScreenPage::getName, name);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(ScreenPage::getStatus, status);
        }
        wrapper.orderByDesc(ScreenPage::getUpdateTime);

        Page<ScreenPage> page = screenPageService.page(new Page<>(pageNum, pageSize), wrapper);
        return Result.ok(page);
    }

    /** 详情 */
    @GetMapping("/{id}")
    public Result<ScreenPage> detail(@PathVariable Long id) {
        ScreenPage page = screenPageService.getById(id);
        if (page == null) {
            return Result.fail("大屏不存在");
        }
        return Result.ok(page);
    }

    /** 新增 */
    @PostMapping
    public Result<ScreenPage> create(@RequestBody ScreenPage dto) {
        dto.setStatus("draft");
        dto.setVersion(1);
        if (dto.getWidth() == null) dto.setWidth(1920);
        if (dto.getHeight() == null) dto.setHeight(1080);
        if (dto.getBgColor() == null) dto.setBgColor("#0a1a2e");
        screenPageService.save(dto);
        return Result.ok(dto);
    }

    /** 更新 */
    @PutMapping("/{id}")
    public Result<ScreenPage> update(@PathVariable Long id, @RequestBody ScreenPage dto) {
        dto.setId(id);
        screenPageService.updateById(dto);
        return Result.ok(dto);
    }

    /** 删除 */
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        screenPageService.removeById(id);
        return Result.ok();
    }

    /** 发布 */
    @PostMapping("/{id}/publish")
    public Result<Void> publish(@PathVariable Long id) {
        screenPageService.publish(id);
        return Result.ok();
    }

    /** 复制大屏 */
    @PostMapping("/{id}/copy")
    public Result<ScreenPage> copy(@PathVariable Long id) {
        ScreenPage copy = screenPageService.copy(id);
        return Result.ok(copy);
    }

    /** 批量删除 */
    @PostMapping("/batch-delete")
    public Result<Void> batchDelete(@RequestBody java.util.List<Long> ids) {
        if (ids != null && !ids.isEmpty()) {
            screenPageService.removeByIds(ids);
        }
        return Result.ok();
    }

    /** 下线 */
    @PostMapping("/{id}/offline")
    public Result<Void> offline(@PathVariable Long id) {
        screenPageService.offline(id);
        return Result.ok();
    }
}
