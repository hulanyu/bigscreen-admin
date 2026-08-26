<template>
  <div class="designer-layout">
    <!-- 顶部操作工具栏 -->
    <header class="designer-header">
      <div class="header-left">
        <button class="back-btn" @click="handleBack" title="返回大屏列表">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
          <span>返回列表</span>
        </button>
        <div class="divider-line"></div>
        <div class="screen-meta">
          <span class="screen-title">{{ screenInfo.name || '大屏设计工作台' }}</span>
          <span :class="['status-tag', screenInfo.status]">{{ statusText }}</span>
        </div>
      </div>

      <div class="header-center">
        <div class="canvas-info">
          <span class="resolution-badge">{{ screenInfo.width }} × {{ screenInfo.height }}</span>
          <div class="zoom-controls">
            <span class="zoom-label">画布缩放:</span>
            <a-select v-model:value="zoomRatio" size="small" style="width: 90px">
              <a-select-option :value="0.45">45%</a-select-option>
              <a-select-option :value="0.55">55%</a-select-option>
              <a-select-option :value="0.65">65%</a-select-option>
              <a-select-option :value="0.75">75%</a-select-option>
              <a-select-option :value="1.0">100%</a-select-option>
            </a-select>
          </div>
        </div>
      </div>

      <div class="header-right">
        <a-space :size="8">
          <!-- 撤销 / 重做 -->
          <a-button
            :disabled="!canUndo"
            @click="handleUndo"
            ghost
            title="撤销 (Ctrl+Z)"
            style="padding: 4px 8px"
          >
            <template #icon><UndoOutlined /></template>
          </a-button>
          <a-button
            :disabled="!canRedo"
            @click="handleRedo"
            ghost
            title="重做 (Ctrl+Y)"
            style="padding: 4px 8px"
          >
            <template #icon><RedoOutlined /></template>
          </a-button>

          <div class="divider-line"></div>

          <!-- 切换网格布局结构 -->
          <a-dropdown>
            <a-button ghost style="color: #00f0ff; border-color: #00f0ff">
              <template #icon><AppstoreOutlined /></template>
              布局: {{ currentPreset.name }} <DownOutlined style="font-size: 10px; margin-left: 2px" />
            </a-button>
            <template #overlay>
              <a-menu>
                <a-menu-item
                  v-for="preset in layoutPresets"
                  :key="preset.id"
                  @click="handleSwitchLayout(preset.id)"
                >
                  <span style="margin-right: 6px; font-size: 14px">{{ preset.icon }}</span>
                  <span :style="{ fontWeight: layoutState.type === preset.id ? '700' : '500', color: layoutState.type === preset.id ? '#00f0ff' : 'inherit' }">
                    {{ preset.name }}
                  </span>
                  <a-tag color="cyan" style="margin-left: 8px; font-size: 10px; line-height: 16px">
                    {{ preset.slots.length }}插槽
                  </a-tag>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>

          <!-- 行业模版套件 -->
          <a-dropdown>
            <a-button ghost style="color: #fa8c16; border-color: #fa8c16">
              <template #icon><RocketOutlined /></template>
              行业模版 <DownOutlined style="font-size: 10px; margin-left: 2px" />
            </a-button>
            <template #overlay>
              <a-menu>
                <a-menu-item
                  v-for="tpl in industryTemplates"
                  :key="tpl.id"
                  @click="applyIndustryTemplate(tpl.id)"
                >
                  <span style="margin-right: 6px; font-size: 14px">{{ tpl.icon }}</span>
                  <span style="font-weight: 500">{{ tpl.name }}</span>
                  <a-tag :color="tpl.color" style="margin-left: 8px; font-size: 10px; line-height: 16px">
                    {{ tpl.tag }}
                  </a-tag>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>

          <a-button @click="handleClearAllSlots" ghost style="color: #ff7875; border-color: rgba(255, 77, 79, 0.4)">
            <template #icon><DeleteOutlined /></template>
            清空画布
          </a-button>
          <a-button @click="handleResetPreset" ghost>
            <template #icon><ReloadOutlined /></template>
            重置预设
          </a-button>
          <a-button @click="handlePreview" ghost style="color: #00f0ff; border-color: #00f0ff">
            <template #icon><EyeOutlined /></template>
            全屏预览
          </a-button>
          <a-button type="primary" :loading="saving" @click="handleSave" class="save-btn">
            <template #icon><SaveOutlined /></template>
            保存 (Ctrl+S)
          </a-button>
          <a-button
            type="primary"
            style="background: #52c41a; border-color: #52c41a"
            @click="publishModalVisible = true"
          >
            <template #icon><RocketOutlined /></template>
            正式发布
          </a-button>
        </a-space>
      </div>
    </header>

    <!-- 工作台三栏主体 -->
    <div class="designer-body">
      <!-- 左侧：物料组件库 -->
      <aside class="left-palette">
        <div class="panel-header">
          <span class="panel-title">组件物料库</span>
          <span class="panel-tip">{{ filteredWidgetList.length }} 款可用</span>
        </div>

        <!-- 关键词搜索与分类筛选 -->
        <div class="palette-filter-area">
          <a-input
            v-model:value="widgetSearchText"
            placeholder="搜索组件名称或功能..."
            allow-clear
            size="small"
            class="widget-search-input"
          >
            <template #prefix><SearchOutlined style="color: rgba(0, 240, 255, 0.5)" /></template>
          </a-input>

          <div class="category-pills-row">
            <span
              v-for="cat in widgetCategories"
              :key="cat.key"
              :class="['cat-pill', { active: selectedCategory === cat.key }]"
              @click="selectedCategory = cat.key"
            >
              {{ cat.label }}
            </span>
          </div>
        </div>

        <div class="widgets-list">
          <div
            v-for="widget in filteredWidgetList"
            :key="widget.type"
            class="widget-item"
            draggable="true"
            @dragstart="onDragStart($event, widget.type)"
          >
            <div class="widget-icon-box">
              <component :is="getWidgetIcon(widget.type)" />
            </div>
            <div class="widget-info">
              <div class="widget-name">{{ widget.name }}</div>
              <div class="widget-desc">{{ widget.description }}</div>
            </div>
            <button
              class="add-slot-btn"
              @click="applyWidgetToActiveSlot(widget.type)"
              :title="`应用到当前选中插槽 [${activeSlotKey ? currentSlotNameMap[activeSlotKey] : '未选择'}]`"
            >
              装填
            </button>
          </div>
        </div>
      </aside>

      <!-- 中间：画布可视化所见即所得编排区 -->
      <main class="center-stage" @click.self="activeSlotKey = null">
        <div
          class="canvas-viewport"
          :style="{
            width: `${screenInfo.width * zoomRatio}px`,
            height: `${screenInfo.height * zoomRatio}px`,
          }"
        >
          <div
            class="scaled-canvas"
            :style="{
              width: `${screenInfo.width}px`,
              height: `${screenInfo.height}px`,
              transform: `scale(${zoomRatio})`,
              transformOrigin: '0 0',
              backgroundColor: screenInfo.bgColor,
            }"
          >
            <!-- 头部模拟 -->
            <ScreenHeader
              :title="screenInfo.name || '智慧数字孪生大屏态势感知平台'"
              :sub-title="screenInfo.description"
            />

            <!-- 动态插槽栅格画布 -->
            <div class="designer-canvas-area">
              <!-- 1. 经典七插槽 (3-1-3) -->
              <div v-if="layoutState.type === 'classic-3-1-3'" class="designer-grid layout-classic-3-1-3">
                <div class="slot-column side-col">
                  <div
                    v-for="pos in (['leftTop', 'leftMiddle', 'leftBottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击左侧物料填充或拖拽放置</span></div>
                  </div>
                </div>
                <div class="slot-column center-col">
                  <div
                    :class="['slot-box center-cell', { active: activeSlotKey === 'center', 'drag-over': dragOverSlot === 'center', 'is-draggable': !!currentSlots['center'] }]"
                    :draggable="!!currentSlots['center']"
                    @click.stop="selectSlot('center')"
                    @dragstart="onSlotDragStart($event, 'center')"
                    @dragover.prevent="onSlotDragOver($event, 'center')"
                    @dragleave="onSlotDragLeave($event, 'center')"
                    @drop="onDropSlot($event, 'center')"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap['center'] }}</span></div>
                    <ScreenCard v-if="currentSlots['center']" :title="currentSlots['center']?.props?.title || widgetRegistry[currentSlots['center']!.component]?.defaultTitle" @maximize="openSpotlight('center')">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot('center')" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots['center']!.component]?.component" :data="currentSlots['center']?.dataSource?.staticData" :config="currentSlots['center']?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>核心主插槽：点击左侧物料或拖拽放置</span></div>
                  </div>
                </div>
                <div class="slot-column side-col">
                  <div
                    v-for="pos in (['rightTop', 'rightMiddle', 'rightBottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击左侧物料填充或拖拽放置</span></div>
                  </div>
                </div>
              </div>

              <!-- 2. 双翼中核 (2-1-2) -->
              <div v-else-if="layoutState.type === 'grid-2-1-2'" class="designer-grid layout-grid-2-1-2">
                <div class="slot-column side-col-2">
                  <div
                    v-for="pos in (['leftTop', 'leftBottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充或拖拽放置</span></div>
                  </div>
                </div>
                <div class="slot-column center-col-wide">
                  <div
                    :class="['slot-box center-cell', { active: activeSlotKey === 'center', 'drag-over': dragOverSlot === 'center', 'is-draggable': !!currentSlots['center'] }]"
                    :draggable="!!currentSlots['center']"
                    @click.stop="selectSlot('center')"
                    @dragstart="onSlotDragStart($event, 'center')"
                    @dragover.prevent="onSlotDragOver($event, 'center')"
                    @dragleave="onSlotDragLeave($event, 'center')"
                    @drop="onDropSlot($event, 'center')"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap['center'] }}</span></div>
                    <ScreenCard v-if="currentSlots['center']" :title="currentSlots['center']?.props?.title || widgetRegistry[currentSlots['center']!.component]?.defaultTitle" @maximize="openSpotlight('center')">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot('center')" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots['center']!.component]?.component" :data="currentSlots['center']?.dataSource?.staticData" :config="currentSlots['center']?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>中央超大展区：拖入核心组件</span></div>
                  </div>
                </div>
                <div class="slot-column side-col-2">
                  <div
                    v-for="pos in (['rightTop', 'rightBottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充或拖拽放置</span></div>
                  </div>
                </div>
              </div>

              <!-- 3. 四等分矩阵 (2x2) -->
              <div v-else-if="layoutState.type === 'grid-2x2'" class="designer-grid layout-grid-2x2">
                <div
                  v-for="pos in (['grid1', 'grid2', 'grid3', 'grid4'] as const)"
                  :key="pos"
                  :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                  :draggable="!!currentSlots[pos]"
                  @click.stop="selectSlot(pos)"
                  @dragstart="onSlotDragStart($event, pos)"
                  @dragover.prevent="onSlotDragOver($event, pos)"
                  @dragleave="onSlotDragLeave($event, pos)"
                  @drop="onDropSlot($event, pos)"
                >
                  <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                  <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                    <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                    <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                  </ScreenCard>
                  <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充或拖拽放置</span></div>
                </div>
              </div>

              <!-- 4. 六等分矩阵 (3x2) -->
              <div v-else-if="layoutState.type === 'grid-3x2'" class="designer-grid layout-grid-3x2">
                <div
                  v-for="pos in (['grid1', 'grid2', 'grid3', 'grid4', 'grid5', 'grid6'] as const)"
                  :key="pos"
                  :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                  :draggable="!!currentSlots[pos]"
                  @click.stop="selectSlot(pos)"
                  @dragstart="onSlotDragStart($event, pos)"
                  @dragover.prevent="onSlotDragOver($event, pos)"
                  @dragleave="onSlotDragLeave($event, pos)"
                  @drop="onDropSlot($event, pos)"
                >
                  <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                  <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                    <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                    <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                  </ScreenCard>
                  <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充或拖拽放置</span></div>
                </div>
              </div>

              <!-- 5. 均衡三列 (2-2-2) -->
              <div v-else-if="layoutState.type === 'equal-3col'" class="designer-grid layout-equal-3col">
                <div class="slot-column equal-col">
                  <div
                    v-for="pos in (['col1Top', 'col1Bottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充</span></div>
                  </div>
                </div>
                <div class="slot-column equal-col">
                  <div
                    v-for="pos in (['col2Top', 'col2Bottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充</span></div>
                  </div>
                </div>
                <div class="slot-column equal-col">
                  <div
                    v-for="pos in (['col3Top', 'col3Bottom'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>点击物料填充</span></div>
                  </div>
                </div>
              </div>

              <!-- 6. 巨幕主核+底栏 (1+4) -->
              <div v-else-if="layoutState.type === 'hero-center-bottom'" class="designer-grid layout-hero-bottom">
                <div class="hero-top-row">
                  <div
                    :class="['slot-box hero-cell', { active: activeSlotKey === 'heroCenter', 'drag-over': dragOverSlot === 'heroCenter', 'is-draggable': !!currentSlots['heroCenter'] }]"
                    :draggable="!!currentSlots['heroCenter']"
                    @click.stop="selectSlot('heroCenter')"
                    @dragstart="onSlotDragStart($event, 'heroCenter')"
                    @dragover.prevent="onSlotDragOver($event, 'heroCenter')"
                    @dragleave="onSlotDragLeave($event, 'heroCenter')"
                    @drop="onDropSlot($event, 'heroCenter')"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap['heroCenter'] }}</span></div>
                    <ScreenCard v-if="currentSlots['heroCenter']" :title="currentSlots['heroCenter']?.props?.title || widgetRegistry[currentSlots['heroCenter']!.component]?.defaultTitle" @maximize="openSpotlight('heroCenter')">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot('heroCenter')" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots['heroCenter']!.component]?.component" :data="currentSlots['heroCenter']?.dataSource?.staticData" :config="currentSlots['heroCenter']?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>上方全景主屏幕：拖入核心作战地图/主监控</span></div>
                  </div>
                </div>
                <div class="hero-bottom-row">
                  <div
                    v-for="pos in (['bottom1', 'bottom2', 'bottom3', 'bottom4'] as const)"
                    :key="pos"
                    :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                    :draggable="!!currentSlots[pos]"
                    @click.stop="selectSlot(pos)"
                    @dragstart="onSlotDragStart($event, pos)"
                    @dragover.prevent="onSlotDragOver($event, pos)"
                    @dragover="onSlotDragOver($event, pos)"
                    @dragleave="onSlotDragLeave($event, pos)"
                    @drop="onDropSlot($event, pos)"
                  >
                    <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                    <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                      <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                      <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                    </ScreenCard>
                    <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>底部遥测指标</span></div>
                  </div>
                </div>
              </div>

              <!-- 7. 九宫格矩阵 (3x3) -->
              <div v-else class="designer-grid layout-grid-3x3">
                <div
                  v-for="pos in (['grid1', 'grid2', 'grid3', 'grid4', 'grid5', 'grid6', 'grid7', 'grid8', 'grid9'] as const)"
                  :key="pos"
                  :class="['slot-box', { active: activeSlotKey === pos, 'drag-over': dragOverSlot === pos, 'is-draggable': !!currentSlots[pos] }]"
                  :draggable="!!currentSlots[pos]"
                  @click.stop="selectSlot(pos)"
                  @dragstart="onSlotDragStart($event, pos)"
                  @dragover.prevent="onSlotDragOver($event, pos)"
                  @dragleave="onSlotDragLeave($event, pos)"
                  @drop="onDropSlot($event, pos)"
                >
                  <div class="slot-badge"><span class="badge-dot"></span><span>{{ currentSlotNameMap[pos] }}</span></div>
                  <ScreenCard v-if="currentSlots[pos]" :title="currentSlots[pos]?.props?.title || widgetRegistry[currentSlots[pos]!.component]?.defaultTitle" @maximize="openSpotlight(pos)">
                    <template #extra><button class="slot-action-btn danger" @click.stop="clearSlot(pos)" title="清空此插槽">清空</button></template>
                    <component :is="widgetRegistry[currentSlots[pos]!.component]?.component" :data="currentSlots[pos]?.dataSource?.staticData" :config="currentSlots[pos]?.props" />
                  </ScreenCard>
                  <div v-else class="empty-slot-placeholder"><PlusOutlined class="empty-icon" /><span>格位卡片</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <!-- 右侧：属性与数据源配置面板 -->
      <aside class="right-inspector">
        <a-tabs v-model:activeKey="inspectorTab" class="custom-tabs">
          <!-- 当前插槽配置 -->
          <a-tab-pane key="slot" tab="插槽组件配置">
            <div v-if="activeSlotKey" class="inspector-content">
              <div class="slot-current-banner">
                <span class="banner-title">当前选中插槽</span>
                <span class="banner-badge">{{ currentSlotNameMap[activeSlotKey] || activeSlotKey }}</span>
              </div>

              <div class="form-group">
                <label class="form-label">挂载物料组件</label>
                <a-select
                  :value="currentSlots[activeSlotKey]?.component || ''"
                  @change="onWidgetSelectChange"
                  placeholder="选择物料组件"
                  style="width: 100%"
                >
                  <a-select-option value="">-- 置空该插槽 --</a-select-option>
                  <a-select-option
                    v-for="widget in widgetList"
                    :key="widget.type"
                    :value="widget.type"
                  >
                    {{ widget.name }}
                  </a-select-option>
                </a-select>
              </div>

              <template v-if="currentSlots[activeSlotKey]">
                <a-divider style="margin: 8px 0; border-color: rgba(255, 255, 255, 0.08)" />

                <!-- 组件标题 -->
                <div class="form-group">
                  <label class="form-label">卡片标题</label>
                  <a-input
                    v-model:value="activeSlotProps.title"
                    placeholder="自定义卡片标题"
                    :maxlength="30"
                    @change="recordHistory"
                  />
                </div>

                <a-divider style="margin: 8px 0; border-color: rgba(255, 255, 255, 0.08)" />

                <!-- 数据源类型 -->
                <div class="form-group">
                  <label class="form-label">数据接入方式</label>
                  <a-radio-group v-model:value="activeSlotDataSource.type" size="small" @change="recordHistory">
                    <a-radio-button value="static">静态 Mock 数据</a-radio-button>
                    <a-radio-button value="api">实时 API 轮询</a-radio-button>
                  </a-radio-group>
                </div>

                <!-- API 配置模式 -->
                <div v-if="activeSlotDataSource.type === 'api'" class="form-group">
                  <div class="sub-form-item">
                    <label class="form-sub-label">API 接口地址</label>
                    <a-input
                      v-model:value="activeSlotDataSource.url"
                      placeholder="https://api.example.com/data"
                      @change="recordHistory"
                    />
                  </div>
                  <div class="sub-form-item">
                    <label class="form-sub-label">轮询间隔（秒）</label>
                    <a-input-number
                      v-model:value="activeSlotDataSource.interval"
                      :min="2"
                      :max="3600"
                      style="width: 100%"
                      addon-after="秒"
                      @change="recordHistory"
                    />
                  </div>
                </div>

                <!-- 静态数据 JSON 编辑器 -->
                <div class="form-group">
                  <div class="json-header">
                    <label class="form-label">组件数据集 (JSON)</label>
                    <a-button type="link" size="small" @click="resetCurrentSlotData">
                      恢复默认初始数据
                    </a-button>
                  </div>
                  <a-textarea
                    :value="jsonEditorText"
                    @change="onJsonChange"
                    :rows="8"
                    placeholder="在此粘贴或修改静态 JSON 数据..."
                    class="json-textarea"
                  />
                  <span v-if="jsonError" class="json-error-text">{{ jsonError }}</span>
                </div>

                <div class="danger-zone">
                  <a-button danger block @click="clearSlot(activeSlotKey!)">
                    <template #icon><DeleteOutlined /></template>
                    清空该插槽组件 (Delete)
                  </a-button>
                </div>
              </template>

              <div v-else class="no-widget-hint">
                <p>当前插槽未装填组件</p>
                <p>从左侧物料库选择或直接点击上方下拉选择</p>
              </div>
            </div>
            <div v-else class="no-selection-hint">
              <p>👈 请在画布中点击任意插槽进行配置</p>
            </div>
          </a-tab-pane>

          <!-- 大屏画布全局配置 -->
          <a-tab-pane key="screen" tab="大屏画布设置">
            <div class="inspector-content">
              <div class="form-group">
                <label class="form-label">大屏名称</label>
                <a-input v-model:value="screenInfo.name" placeholder="请输入大屏名称" />
              </div>
              <div class="form-group">
                <label class="form-label">大屏描述</label>
                <a-textarea v-model:value="screenInfo.description" :rows="2" />
              </div>
              <div class="form-group">
                <label class="form-label">画布分辨率</label>
                <a-space>
                  <a-input-number v-model:value="screenInfo.width" :min="800" addon-after="宽" />
                  <a-input-number v-model:value="screenInfo.height" :min="600" addon-after="高" />
                </a-space>
              </div>

              <!-- 暗黑科技风预设主题底色 -->
              <div class="form-group">
                <label class="form-label">预设科技主题底色</label>
                <div class="theme-presets-grid">
                  <div
                    v-for="theme in themePresets"
                    :key="theme.color"
                    :class="['theme-chip', { active: screenInfo.bgColor === theme.color }]"
                    :style="{ backgroundColor: theme.color }"
                    @click="setThemeBgColor(theme.color)"
                    :title="theme.name"
                  >
                    <span class="theme-chip-dot"></span>
                    <span class="theme-name">{{ theme.name }}</span>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">自定义背景颜色</label>
                <a-input v-model:value="screenInfo.bgColor" placeholder="#0a1a2e" @change="recordHistory">
                  <template #prefix>
                    <div
                      :style="{
                        width: '14px',
                        height: '14px',
                        borderRadius: '2px',
                        background: screenInfo.bgColor || '#0a1a2e',
                        border: '1px solid #666',
                      }"
                    />
                  </template>
                </a-input>
              </div>
            </div>
          </a-tab-pane>
        </a-tabs>
      </aside>
    </div>

    <!-- 全屏放大聚焦灯箱 -->
    <ScreenSpotlight
      v-model:visible="spotlightVisible"
      :title="spotlightTitle"
      @close="spotlightVisible = false"
    >
      <component
        :is="spotlightWidget"
        v-if="spotlightWidget"
        :data="spotlightData"
        :config="spotlightConfig"
      />
    </ScreenSpotlight>

    <!-- 发布确认弹窗 -->
    <ScreenPublishModal
      v-model:visible="publishModalVisible"
      :screen-id="screenId"
      :screen-name="screenInfo.name"
      :version="screenVersion"
      @success="onPublishSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  SaveOutlined,
  EyeOutlined,
  ReloadOutlined,
  DeleteOutlined,
  PlusOutlined,
  DesktopOutlined,
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  TableOutlined,
  DashboardOutlined,
  FundOutlined,
  GlobalOutlined,
  VideoCameraOutlined,
  CloudOutlined,
  RocketOutlined,
  AppstoreOutlined,
  DownOutlined,
  AlertOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  MessageOutlined,
  ScanOutlined,
  UndoOutlined,
  RedoOutlined,
  SearchOutlined,
} from '@ant-design/icons-vue'
import type { SlotConfig, LayoutType } from '@/types/screen'
import { getScreenDetail, updateScreen, publishScreen } from '@/api/screen'
import ScreenHeader from '@/components/screen/ScreenHeader.vue'
import ScreenCard from '@/components/screen/ScreenCard.vue'
import ScreenSpotlight from '@/components/screen/ScreenSpotlight.vue'
import ScreenPublishModal from '@/components/screen/ScreenPublishModal.vue'
import { widgetRegistry, getDefaultSevenSlots } from '@/components/screen/widgets'
import { industryTemplates, getTemplateById } from '@/components/screen/templates/industryTemplates'
import {
  layoutPresets,
  getPresetById,
  normalizeLayout,
  getEmptyLayout,
  migrateLayoutSlots,
} from '@/components/screen/layouts/layoutPresets'

const route = useRoute()
const router = useRouter()

const screenId = computed(() => Number(route.params.id) || 1)
const saving = ref(false)
const zoomRatio = ref(0.6)
const inspectorTab = ref<'slot' | 'screen'>('slot')
const activeSlotKey = ref<string | null>(null)
const publishModalVisible = ref(false)
const screenVersion = ref(1)

const screenInfo = reactive({
  name: '',
  description: '',
  width: 1920,
  height: 1080,
  bgColor: '#0a1a2e',
  status: 'draft',
})

// 响应式布局状态
const layoutState = ref<{
  type: LayoutType
  slots: Record<string, SlotConfig | null>
}>(getEmptyLayout('classic-3-1-3'))

const currentSlots = computed(() => layoutState.value.slots)
const currentPreset = computed(() => getPresetById(layoutState.value.type))
const currentSlotNameMap = computed(() => currentPreset.value.slotNameMap)

const statusText = computed(() => {
  switch (screenInfo.status) {
    case 'published':
      return '已发布'
    case 'offline':
      return '已下线'
    default:
      return '草稿中'
  }
})

// --- 撤销 / 重做 (Undo / Redo) 历史记录栈 ---
const historyStack = ref<string[]>([])
const historyIndex = ref<number>(-1)
const isHistoryOperation = ref(false)

function recordHistory() {
  if (isHistoryOperation.value) return
  const snapshot = JSON.stringify({
    layout: layoutState.value,
    bgColor: screenInfo.bgColor,
  })
  if (historyIndex.value < historyStack.value.length - 1) {
    historyStack.value = historyStack.value.slice(0, historyIndex.value + 1)
  }
  historyStack.value.push(snapshot)
  if (historyStack.value.length > 30) {
    historyStack.value.shift()
  }
  historyIndex.value = historyStack.value.length - 1
}

const canUndo = computed(() => historyIndex.value > 0)
const canRedo = computed(() => historyIndex.value < historyStack.value.length - 1)

function handleUndo() {
  if (!canUndo.value) return
  historyIndex.value -= 1
  const snapshot = JSON.parse(historyStack.value[historyIndex.value])
  isHistoryOperation.value = true
  layoutState.value = snapshot.layout
  if (snapshot.bgColor) screenInfo.bgColor = snapshot.bgColor
  isHistoryOperation.value = false
  message.info('已撤销上一步操作')
}

function handleRedo() {
  if (!canRedo.value) return
  historyIndex.value += 1
  const snapshot = JSON.parse(historyStack.value[historyIndex.value])
  isHistoryOperation.value = true
  layoutState.value = snapshot.layout
  if (snapshot.bgColor) screenInfo.bgColor = snapshot.bgColor
  isHistoryOperation.value = false
  message.info('已重做操作')
}

// --- 物料组件库搜索与分类过滤 ---
const widgetSearchText = ref('')
const selectedCategory = ref('all')

const widgetCategories = [
  { key: 'all', label: '全部' },
  { key: 'chart', label: '图表' },
  { key: 'metric', label: '指标' },
  { key: 'emergency', label: '应急' },
  { key: 'ai', label: 'AI感知' },
  { key: 'media', label: '视频' },
  { key: 'map', label: '地图' },
  { key: 'table', label: '表格' },
]

const widgetList = computed(() => Object.values(widgetRegistry))

const filteredWidgetList = computed(() => {
  return widgetList.value.filter((w) => {
    const matchCat = selectedCategory.value === 'all' || w.category === selectedCategory.value
    const matchSearch =
      !widgetSearchText.value.trim() ||
      w.name.toLowerCase().includes(widgetSearchText.value.toLowerCase()) ||
      w.description.toLowerCase().includes(widgetSearchText.value.toLowerCase())
    return matchCat && matchSearch
  })
})

function getWidgetIcon(type: string) {
  switch (type) {
    case 'MapGeoFly':
      return GlobalOutlined
    case 'EmergencyEventCard':
      return AlertOutlined
    case 'CityLifelineCard':
      return SafetyCertificateOutlined
    case 'EmergencyResourceMatrix':
      return TeamOutlined
    case 'PublicOpinionRadar':
      return MessageOutlined
    case 'AiPatrolMonitor':
      return ScanOutlined
    case 'VideoMonitor':
      return VideoCameraOutlined
    case 'GaugeDashboard':
      return DashboardOutlined
    case 'WeatherEnvCard':
      return CloudOutlined
    case 'NumberFlapper':
      return FundOutlined
    case 'TrendLineChart':
      return LineChartOutlined
    case 'RankBarChart':
      return BarChartOutlined
    case 'CategoryPieChart':
      return PieChartOutlined
    case 'ScrollTable':
      return TableOutlined
    case 'CenterOverview':
    default:
      return DashboardOutlined
  }
}

// --- 主题底色预设 ---
const themePresets = [
  { name: '深邃科技蓝', color: '#0a1a2e' },
  { name: '星空极夜黑', color: '#050b14' },
  { name: '水利深渊青', color: '#041833' },
  { name: '应急警戒红', color: '#1f0d14' },
  { name: '量子紫晶夜', color: '#130924' },
]

function setThemeBgColor(color: string) {
  screenInfo.bgColor = color
  recordHistory()
  message.success(`已应用底色主题：${color}`)
}

// --- 布局结构切换 ---
function handleSwitchLayout(newType: LayoutType) {
  if (layoutState.value.type === newType) return
  layoutState.value = migrateLayoutSlots(layoutState.value, newType)
  recordHistory()
  const preset = getPresetById(newType)
  message.success(`已切换为【${preset.name}】网格布局结构！`)
  if (activeSlotKey.value && !(activeSlotKey.value in layoutState.value.slots)) {
    activeSlotKey.value = Object.keys(layoutState.value.slots)[0] || null
  }
}

// --- 插槽选中与属性编辑联动 ---
function selectSlot(pos: string) {
  activeSlotKey.value = pos
  inspectorTab.value = 'slot'
  jsonError.value = ''
}

const activeSlotProps = computed({
  get: () => {
    if (!activeSlotKey.value || !layoutState.value.slots[activeSlotKey.value]) {
      return {}
    }
    if (!layoutState.value.slots[activeSlotKey.value]!.props) {
      layoutState.value.slots[activeSlotKey.value]!.props = {}
    }
    return layoutState.value.slots[activeSlotKey.value]!.props
  },
  set: (val) => {
    if (activeSlotKey.value && layoutState.value.slots[activeSlotKey.value]) {
      layoutState.value.slots[activeSlotKey.value]!.props = val
    }
  },
})

const activeSlotDataSource = computed({
  get: () => {
    if (!activeSlotKey.value || !layoutState.value.slots[activeSlotKey.value]) {
      return { type: 'static' } as any
    }
    if (!layoutState.value.slots[activeSlotKey.value]!.dataSource) {
      layoutState.value.slots[activeSlotKey.value]!.dataSource = { type: 'static' }
    }
    return layoutState.value.slots[activeSlotKey.value]!.dataSource
  },
  set: (val) => {
    if (activeSlotKey.value && layoutState.value.slots[activeSlotKey.value]) {
      layoutState.value.slots[activeSlotKey.value]!.dataSource = val
    }
  },
})

// --- JSON 静态数据编辑 ---
const jsonEditorText = computed(() => {
  if (!activeSlotKey.value || !layoutState.value.slots[activeSlotKey.value]) return ''
  const staticData = layoutState.value.slots[activeSlotKey.value]!.dataSource?.staticData
  return staticData !== undefined ? JSON.stringify(staticData, null, 2) : ''
})

const jsonError = ref('')

function onJsonChange(e: any) {
  const val = e.target.value
  if (!val.trim()) {
    if (activeSlotKey.value && layoutState.value.slots[activeSlotKey.value]) {
      layoutState.value.slots[activeSlotKey.value]!.dataSource.staticData = undefined
      recordHistory()
    }
    jsonError.value = ''
    return
  }
  try {
    const parsed = JSON.parse(val)
    if (activeSlotKey.value && layoutState.value.slots[activeSlotKey.value]) {
      layoutState.value.slots[activeSlotKey.value]!.dataSource.staticData = parsed
      recordHistory()
    }
    jsonError.value = ''
  } catch (err: any) {
    jsonError.value = 'JSON 语法错误: ' + err.message
  }
}

function resetCurrentSlotData() {
  if (!activeSlotKey.value) return
  const currentWidget = layoutState.value.slots[activeSlotKey.value]?.component
  if (currentWidget && widgetRegistry[currentWidget]) {
    layoutState.value.slots[activeSlotKey.value] = {
      component: currentWidget,
      props: { title: widgetRegistry[currentWidget].defaultTitle },
      dataSource: { type: 'static' },
    }
    recordHistory()
    message.success('已恢复为默认初始数据')
  }
}

// --- 物料装填与切换 ---
function onWidgetSelectChange(val: any) {
  if (activeSlotKey.value) {
    changeSlotWidget(activeSlotKey.value, (val as string) || '')
  }
}

function changeSlotWidget(pos: string, componentType: string) {
  if (!componentType) {
    layoutState.value.slots[pos] = null
    recordHistory()
    return
  }
  const meta = widgetRegistry[componentType]
  layoutState.value.slots[pos] = {
    component: componentType,
    props: { title: meta?.defaultTitle || '数据卡片' },
    dataSource: { type: 'static' },
  }
  recordHistory()
}

function applyWidgetToActiveSlot(componentType: string) {
  if (!activeSlotKey.value) {
    activeSlotKey.value = Object.keys(layoutState.value.slots)[0] || 'leftTop'
  }
  changeSlotWidget(activeSlotKey.value, componentType)
  message.success(`已将 [${widgetRegistry[componentType]?.name}] 装填至 [${currentSlotNameMap.value[activeSlotKey.value] || activeSlotKey.value}]`)
}

function clearSlot(pos: string) {
  layoutState.value.slots[pos] = null
  recordHistory()
  message.success(`已清空 [${currentSlotNameMap.value[pos] || pos}] 插槽内容`)
}

// --- 拖拽与插槽自由互换处理 ---
const dragOverSlot = ref<string | null>(null)

function onDragStart(e: DragEvent, widgetType: string) {
  if (e.dataTransfer) {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ type: 'WIDGET', widgetType })
    )
    e.dataTransfer.setData('text/plain', widgetType)
  }
}

function onSlotDragStart(e: DragEvent, fromPos: string) {
  if (!layoutState.value.slots[fromPos]) return
  if (e.dataTransfer) {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ type: 'SLOT', fromSlot: fromPos })
    )
    e.dataTransfer.setData('text/plain', fromPos)
  }
}

function onSlotDragOver(e: DragEvent, pos: string) {
  dragOverSlot.value = pos
}

function onSlotDragLeave(e: DragEvent, pos: string) {
  if (dragOverSlot.value === pos) {
    dragOverSlot.value = null
  }
}

function onDropSlot(e: DragEvent, targetPos: string) {
  e.preventDefault()
  dragOverSlot.value = null

  const rawData = e.dataTransfer?.getData('application/json')
  if (rawData) {
    try {
      const parsed = JSON.parse(rawData)

      // 1. 插槽间相互拖拽 -> 移动或对调
      if (parsed.type === 'SLOT' && parsed.fromSlot) {
        const fromPos = parsed.fromSlot as string
        if (fromPos === targetPos) return

        const fromContent = layoutState.value.slots[fromPos] ? { ...layoutState.value.slots[fromPos]! } : null
        const targetContent = layoutState.value.slots[targetPos] ? { ...layoutState.value.slots[targetPos]! } : null

        layoutState.value.slots[fromPos] = targetContent
        layoutState.value.slots[targetPos] = fromContent
        recordHistory()

        selectSlot(targetPos)
        if (targetContent) {
          message.success(`已将 [${currentSlotNameMap.value[fromPos] || fromPos}] 与 [${currentSlotNameMap.value[targetPos] || targetPos}] 位置对调`)
        } else {
          message.success(`已将 [${currentSlotNameMap.value[fromPos] || fromPos}] 组件移动至 [${currentSlotNameMap.value[targetPos] || targetPos}]`)
        }
        return
      }

      // 2. 左侧物料库拖拽 -> 装填到目标插槽
      if (parsed.type === 'WIDGET' && parsed.widgetType) {
        changeSlotWidget(targetPos, parsed.widgetType)
        selectSlot(targetPos)
        message.success(`成功装填 [${widgetRegistry[parsed.widgetType].name}] 至 [${currentSlotNameMap.value[targetPos] || targetPos}]`)
        return
      }
    } catch {
      // 容错处理
    }
  }

  // 纯文本兜底
  const widgetType = e.dataTransfer?.getData('text/plain')
  if (widgetType && widgetRegistry[widgetType]) {
    changeSlotWidget(targetPos, widgetType)
    selectSlot(targetPos)
    message.success(`成功装填 [${widgetRegistry[widgetType].name}] 至 [${currentSlotNameMap.value[targetPos] || targetPos}]`)
  }
}

// --- Spotlight 放大聚焦 ---
const spotlightVisible = ref(false)
const activeSpotlightSlot = ref<string | null>(null)

const spotlightTitle = computed(() => {
  if (!activeSpotlightSlot.value) return ''
  const slot = layoutState.value.slots[activeSpotlightSlot.value]
  return (
    slot?.props?.title ||
    (slot?.component && widgetRegistry[slot.component]?.defaultTitle) ||
    currentSlotNameMap.value[activeSpotlightSlot.value] ||
    activeSpotlightSlot.value
  )
})

const spotlightWidget = computed(() => {
  if (!activeSpotlightSlot.value) return null
  const slot = layoutState.value.slots[activeSpotlightSlot.value]
  if (!slot?.component) return null
  return widgetRegistry[slot.component]?.component || null
})

const spotlightData = computed(() => {
  if (!activeSpotlightSlot.value) return undefined
  return layoutState.value.slots[activeSpotlightSlot.value]?.dataSource?.staticData
})

const spotlightConfig = computed(() => {
  if (!activeSpotlightSlot.value) return {}
  return layoutState.value.slots[activeSpotlightSlot.value]?.props || {}
})

function openSpotlight(pos: string) {
  if (!layoutState.value.slots[pos]) return
  activeSpotlightSlot.value = pos
  spotlightVisible.value = true
}

// --- 顶部操作 ---
function handleBack() {
  router.push('/screen')
}

function handlePreview() {
  window.open(`/screen/view/${screenId.value}`, '_blank')
}

function applyIndustryTemplate(tplId: string) {
  const tpl = getTemplateById(tplId)
  if (!tpl) return
  layoutState.value = normalizeLayout(tpl.layout)
  screenInfo.name = tpl.name
  screenInfo.description = tpl.description
  screenInfo.bgColor = tpl.bgColor
  screenInfo.width = tpl.width
  screenInfo.height = tpl.height
  recordHistory()
  message.success(`已一键套用【${tpl.name}】行业模版方案！`)
}

function handleClearAllSlots() {
  layoutState.value = getEmptyLayout(layoutState.value.type)
  activeSlotKey.value = null
  recordHistory()
  message.success('已清空画布所有插槽，恢复空白排版')
}

function handleResetPreset() {
  layoutState.value = {
    type: 'classic-3-1-3',
    slots: getDefaultSevenSlots(),
  }
  recordHistory()
  message.success('已重置为默认推荐七插槽布局')
}

async function handleSave() {
  saving.value = true
  try {
    const payload = {
      name: screenInfo.name,
      description: screenInfo.description || undefined,
      width: screenInfo.width,
      height: screenInfo.height,
      bgColor: screenInfo.bgColor,
      layout: JSON.stringify(layoutState.value) as any,
    }
    await updateScreen(screenId.value, payload)
    message.success('大屏插槽与画布配置已成功保存！')
  } catch {
    // 错误已在拦截器处理
  } finally {
    saving.value = false
  }
}

async function onPublishSuccess() {
  await handleSave()
  await publishScreen(screenId.value)
  screenInfo.status = 'published'
  screenVersion.value += 1
  message.success(`大屏 [${screenInfo.name}] 已成功发布至生产环境 (v${screenVersion.value}.0)！`)
  publishModalVisible.value = false
}

// --- 全局键盘快捷键监听 ---
function handleKeydown(e: KeyboardEvent) {
  const targetTag = (e.target as HTMLElement)?.tagName
  const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag)

  // Ctrl+S / Cmd+S 保存
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault()
    handleSave()
    return
  }

  if (!isInput) {
    // Ctrl+Z / Cmd+Z 撤销
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      handleUndo()
      return
    }
    // Ctrl+Y / Cmd+Y / Cmd+Shift+Z 重做
    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
    ) {
      e.preventDefault()
      handleRedo()
      return
    }
    // Delete 快捷键清空选中插槽
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (activeSlotKey.value && layoutState.value.slots[activeSlotKey.value]) {
        e.preventDefault()
        clearSlot(activeSlotKey.value)
      }
    }
  }
}

// --- 初始化加载 ---
async function fetchScreenData() {
  try {
    const res = await getScreenDetail(screenId.value)
    screenInfo.name = res.name
    screenInfo.description = res.description || ''
    screenInfo.width = res.width || 1920
    screenInfo.height = res.height || 1080
    screenInfo.bgColor = res.bgColor || '#0a1a2e'
    screenInfo.status = res.status || 'draft'
    screenVersion.value = res.version || 1

    layoutState.value = normalizeLayout(res.layout)
    // 初始化历史记录栈
    historyStack.value = [JSON.stringify({ layout: layoutState.value, bgColor: screenInfo.bgColor })]
    historyIndex.value = 0
  } catch {
    // 拦截器处理
  }
}

onMounted(() => {
  fetchScreenData()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.designer-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #060e1d;
  color: #fff;
  overflow: hidden;
  user-select: none;
}

/* 顶部工具栏 */
.designer-header {
  height: 52px;
  background: #091629;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  box-sizing: border-box;
  z-index: 20;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #00f0ff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.25s;
}
.back-btn:hover {
  background: rgba(0, 240, 255, 0.2);
  border-color: #00f0ff;
}

.divider-line {
  width: 1px;
  height: 18px;
  background: rgba(255, 255, 255, 0.15);
}

.screen-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}
.screen-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}
.status-tag {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}
.status-tag.published {
  background: rgba(82, 196, 26, 0.2);
  color: #52c41a;
  border: 1px solid rgba(82, 196, 26, 0.4);
}

.header-center {
  display: flex;
  align-items: center;
}

.canvas-info {
  display: flex;
  align-items: center;
  gap: 14px;
}
.resolution-badge {
  font-size: 12px;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  color: #00f0ff;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
}
.zoom-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}
.zoom-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.save-btn {
  background: linear-gradient(135deg, #00f0ff 0%, #0072ff 100%);
  border: none;
  font-weight: 600;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.3);
}

/* 主体三栏 */
.designer-body {
  display: flex;
  flex: 1;
  height: calc(100vh - 52px);
  overflow: hidden;
}

/* 左侧物料库 */
.left-palette {
  width: 260px;
  background: #091629;
  border-right: 1px solid rgba(0, 240, 255, 0.15);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.panel-header {
  padding: 12px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #00f0ff;
}
.panel-tip {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
}

.palette-filter-area {
  padding: 8px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.widget-search-input :deep(.ant-input) {
  background: rgba(0, 20, 45, 0.6);
  border-color: rgba(0, 240, 255, 0.25);
  color: #fff;
  font-size: 12px;
}

.category-pills-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cat-pill {
  font-size: 10px;
  padding: 2px 7px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.2s;
}
.cat-pill:hover {
  color: #00f0ff;
  background: rgba(0, 240, 255, 0.1);
}
.cat-pill.active {
  background: #00f0ff;
  color: #000;
  font-weight: 600;
}

.widgets-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.widget-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(0, 30, 60, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 6px;
  cursor: grab;
  transition: all 0.25s;
}
.widget-item:hover {
  background: rgba(0, 240, 255, 0.1);
  border-color: rgba(0, 240, 255, 0.4);
  transform: translateX(3px);
}
.widget-item:active {
  cursor: grabbing;
}

.widget-icon-box {
  width: 32px;
  height: 32px;
  background: rgba(0, 240, 255, 0.1);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00f0ff;
  font-size: 16px;
  flex-shrink: 0;
}

.widget-info {
  flex: 1;
  overflow: hidden;
}
.widget-name {
  font-size: 13px;
  font-weight: 500;
  color: #e6f7ff;
}
.widget-desc {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.add-slot-btn {
  background: rgba(0, 240, 255, 0.15);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #00f0ff;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s;
}
.add-slot-btn:hover {
  background: #00f0ff;
  color: #000;
}

/* 中间舞台画布 */
.center-stage {
  flex: 1;
  background: radial-gradient(circle at center, #0c1c38 0%, #060e1d 100%);
  background-size: 20px 20px;
  background-image:
    linear-gradient(to right, rgba(0, 240, 255, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 240, 255, 0.03) 1px, transparent 1px);
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}

.canvas-viewport {
  position: relative;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.25);
  border-radius: 4px;
  overflow: hidden;
}

.scaled-canvas {
  position: absolute;
  top: 0;
  left: 0;
}

.designer-canvas-area {
  width: 100%;
  height: calc(100% - 80px);
  padding: 14px 18px;
  box-sizing: border-box;
  overflow: hidden;
}

.designer-grid {
  width: 100%;
  height: 100%;
  display: flex;
  box-sizing: border-box;
}

.slot-box {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 1px dashed rgba(0, 240, 255, 0.3);
  border-radius: 6px;
  transition: all 0.25s;
  cursor: pointer;
  box-sizing: border-box;
  overflow: hidden;
}
.slot-box:hover {
  border-color: rgba(0, 240, 255, 0.6);
  box-shadow: inset 0 0 15px rgba(0, 240, 255, 0.1);
}
.slot-box.active {
  border: 2px solid #00f0ff;
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.4), inset 0 0 20px rgba(0, 240, 255, 0.15);
}
.slot-box.is-draggable {
  cursor: grab;
}
.slot-box.is-draggable:active {
  cursor: grabbing;
}
.slot-box.drag-over {
  border: 2px dashed #00ff88 !important;
  box-shadow: 0 0 25px rgba(0, 255, 136, 0.5), inset 0 0 20px rgba(0, 255, 136, 0.2) !important;
  transform: scale(1.015);
}

.slot-badge {
  position: absolute;
  top: 6px;
  left: 8px;
  background: rgba(0, 20, 50, 0.85);
  border: 1px solid rgba(0, 240, 255, 0.35);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  color: #00f0ff;
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 5;
  pointer-events: none;
}
.badge-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #00f0ff;
}

.slot-action-btn {
  background: rgba(255, 77, 79, 0.15);
  border: 1px solid rgba(255, 77, 79, 0.4);
  color: #ff7875;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s;
  pointer-events: auto;
}
.slot-action-btn:hover {
  background: rgba(255, 77, 79, 0.4);
  border-color: #ff4d4f;
  color: #fff;
}

.empty-slot-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgba(0, 240, 255, 0.5);
  font-size: 12px;
  background: rgba(0, 240, 255, 0.02);
}
.empty-icon {
  font-size: 20px;
}

/* 1. 经典七插槽 (3-1-3) */
.layout-classic-3-1-3 {
  gap: 14px;
}
.side-col {
  width: 27.5%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  flex-shrink: 0;
}
.center-col {
  flex: 1;
  width: 45%;
  height: 100%;
}
.center-cell {
  height: 100%;
}

/* 2. 双翼中核 (2-1-2) */
.layout-grid-2-1-2 {
  gap: 14px;
}
.side-col-2 {
  width: 25%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  flex-shrink: 0;
}
.center-col-wide {
  flex: 1;
  width: 50%;
  height: 100%;
}

/* 3. 四等分 (2x2) */
.layout-grid-2x2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 14px;
}

/* 4. 六等分 (3x2) */
.layout-grid-3x2 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 12px;
}

/* 5. 均衡三列 (2-2-2) */
.layout-equal-3col {
  display: flex;
  gap: 14px;
}
.equal-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

/* 6. 巨幕主核+底栏 (1+4) */
.layout-hero-bottom {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.hero-top-row {
  flex: 1.8;
  width: 100%;
  min-height: 0;
}
.hero-bottom-row {
  flex: 1;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  min-height: 0;
}

/* 7. 九宫格 (3x3) */
.layout-grid-3x3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 10px;
}

/* 右侧属性面板 */
.right-inspector {
  width: 320px;
  background: #091629;
  border-left: 1px solid rgba(0, 240, 255, 0.15);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow-y: auto;
}

.custom-tabs :deep(.ant-tabs-nav) {
  margin: 0;
  padding: 0 12px;
  background: #0b192e;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.custom-tabs :deep(.ant-tabs-tab) {
  color: rgba(255, 255, 255, 0.6);
}
.custom-tabs :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #00f0ff !important;
}
.custom-tabs :deep(.ant-tabs-ink-bar) {
  background: #00f0ff;
}

.inspector-content {
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.slot-current-banner {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  border-radius: 4px;
  padding: 8px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.banner-title {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
.banner-badge {
  font-size: 12px;
  color: #00f0ff;
  font-weight: 600;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.form-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}
.form-sub-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}
.sub-form-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}

/* 主题底色预设 */
.theme-presets-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}
.theme-chip {
  padding: 6px 8px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s;
}
.theme-chip:hover {
  border-color: #00f0ff;
  transform: translateY(-1px);
}
.theme-chip.active {
  border-color: #00f0ff;
  box-shadow: 0 0 0 1px #00f0ff;
}
.theme-chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00f0ff;
  box-shadow: 0 0 4px #00f0ff;
}
.theme-name {
  font-size: 11px;
  color: #e6f7ff;
}

.json-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.json-textarea {
  font-family: monospace;
  font-size: 11px;
  background: rgba(0, 20, 40, 0.6);
  border-color: rgba(0, 240, 255, 0.2);
  color: #76d7ea;
}
.json-error-text {
  font-size: 11px;
  color: #ff4d4f;
}

.danger-zone {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.no-selection-hint,
.no-widget-hint {
  padding: 40px 16px;
  text-align: center;
  color: rgba(255, 255, 255, 0.45);
  font-size: 13px;
}
</style>
