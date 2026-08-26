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
        <a-space :size="10">
          <a-dropdown>
            <a-button ghost style="color: #fa8c16; border-color: #fa8c16">
              <template #icon><AppstoreOutlined /></template>
              行业模版套件 <DownOutlined style="font-size: 10px; margin-left: 2px" />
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
            重置预设布局
          </a-button>
          <a-button @click="handlePreview" ghost style="color: #00f0ff; border-color: #00f0ff">
            <template #icon><EyeOutlined /></template>
            全屏预览
          </a-button>
          <a-button type="primary" :loading="saving" @click="handleSave" class="save-btn">
            <template #icon><SaveOutlined /></template>
            保存配置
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
          <span class="panel-tip">点击或拖拽至插槽</span>
        </div>
        <div class="widgets-list">
          <div
            v-for="widget in widgetList"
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
              :title="`应用到当前选中插槽 [${activeSlotKey ? slotNameMap[activeSlotKey] : '未选择'}]`"
            >
              应用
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

            <!-- 7 个插槽编辑栅格容器 -->
            <div class="designer-slots-grid">
              <!-- 左侧 3 插槽列 -->
              <div class="slot-column side-column">
                <div
                  v-for="pos in (['leftTop', 'leftMiddle', 'leftBottom'] as const)"
                  :key="pos"
                  :class="[
                    'slot-box',
                    {
                      active: activeSlotKey === pos,
                      'drag-over': dragOverSlot === pos,
                      'is-draggable': !!layout[pos],
                    },
                  ]"
                  :draggable="!!layout[pos]"
                  @click.stop="selectSlot(pos)"
                  @dragstart="onSlotDragStart($event, pos)"
                  @dragover.prevent="onSlotDragOver($event, pos)"
                  @dragleave="onSlotDragLeave($event, pos)"
                  @drop="onDropSlot($event, pos)"
                >
                  <div class="slot-badge">
                    <span class="badge-dot"></span>
                    <span>{{ slotNameMap[pos] }}</span>
                  </div>

                  <ScreenCard
                    v-if="layout[pos]"
                    :title="layout[pos]?.props?.title || widgetRegistry[layout[pos]!.component]?.defaultTitle"
                    @maximize="openSpotlight(pos)"
                  >
                    <template #extra>
                      <button
                        class="slot-action-btn danger"
                        @click.stop="clearSlot(pos)"
                        title="清空此插槽"
                      >
                        清空
                      </button>
                    </template>
                    <component
                      :is="widgetRegistry[layout[pos]!.component]?.component"
                      :data="layout[pos]?.dataSource?.staticData"
                      :config="layout[pos]?.props"
                    />
                  </ScreenCard>
                  <div v-else class="empty-slot-placeholder">
                    <PlusOutlined class="empty-icon" />
                    <span>点击左侧物料填充或拖拽放置</span>
                  </div>
                </div>
              </div>

              <!-- 中间 1 核心插槽列 -->
              <div class="slot-column center-column">
                <div
                  :class="[
                    'slot-box center-slot-box',
                    {
                      active: activeSlotKey === 'center',
                      'drag-over': dragOverSlot === 'center',
                      'is-draggable': !!layout['center'],
                    },
                  ]"
                  :draggable="!!layout['center']"
                  @click.stop="selectSlot('center')"
                  @dragstart="onSlotDragStart($event, 'center')"
                  @dragover.prevent="onSlotDragOver($event, 'center')"
                  @dragleave="onSlotDragLeave($event, 'center')"
                  @drop="onDropSlot($event, 'center')"
                >
                  <div class="slot-badge">
                    <span class="badge-dot"></span>
                    <span>{{ slotNameMap['center'] }}</span>
                  </div>

                  <ScreenCard
                    v-if="layout['center']"
                    :title="layout['center']?.props?.title || widgetRegistry[layout['center']!.component]?.defaultTitle"
                    @maximize="openSpotlight('center')"
                  >
                    <template #extra>
                      <button
                        class="slot-action-btn danger"
                        @click.stop="clearSlot('center')"
                        title="清空此插槽"
                      >
                        清空
                      </button>
                    </template>
                    <component
                      :is="widgetRegistry[layout['center']!.component]?.component"
                      :data="layout['center']?.dataSource?.staticData"
                      :config="layout['center']?.props"
                    />
                  </ScreenCard>
                  <div v-else class="empty-slot-placeholder">
                    <PlusOutlined class="empty-icon" />
                    <span>核心主插槽：点击左侧物料或拖拽放置</span>
                  </div>
                </div>
              </div>

              <!-- 右侧 3 插槽列 -->
              <div class="slot-column side-column">
                <div
                  v-for="pos in (['rightTop', 'rightMiddle', 'rightBottom'] as const)"
                  :key="pos"
                  :class="[
                    'slot-box',
                    {
                      active: activeSlotKey === pos,
                      'drag-over': dragOverSlot === pos,
                      'is-draggable': !!layout[pos],
                    },
                  ]"
                  :draggable="!!layout[pos]"
                  @click.stop="selectSlot(pos)"
                  @dragstart="onSlotDragStart($event, pos)"
                  @dragover.prevent="onSlotDragOver($event, pos)"
                  @dragleave="onSlotDragLeave($event, pos)"
                  @drop="onDropSlot($event, pos)"
                >
                  <div class="slot-badge">
                    <span class="badge-dot"></span>
                    <span>{{ slotNameMap[pos] }}</span>
                  </div>

                  <ScreenCard
                    v-if="layout[pos]"
                    :title="layout[pos]?.props?.title || widgetRegistry[layout[pos]!.component]?.defaultTitle"
                    @maximize="openSpotlight(pos)"
                  >
                    <template #extra>
                      <button
                        class="slot-action-btn danger"
                        @click.stop="clearSlot(pos)"
                        title="清空此插槽"
                      >
                        清空
                      </button>
                    </template>
                    <component
                      :is="widgetRegistry[layout[pos]!.component]?.component"
                      :data="layout[pos]?.dataSource?.staticData"
                      :config="layout[pos]?.props"
                    />
                  </ScreenCard>
                  <div v-else class="empty-slot-placeholder">
                    <PlusOutlined class="empty-icon" />
                    <span>点击左侧物料填充或拖拽放置</span>
                  </div>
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
                <span class="banner-badge">{{ slotNameMap[activeSlotKey] }} ({{ activeSlotKey }})</span>
              </div>

              <div class="form-group">
                <label class="form-label">挂载物料组件</label>
                <a-select
                  :value="layout[activeSlotKey]?.component || ''"
                  style="width: 100%"
                  @change="(val: string) => changeSlotWidget(activeSlotKey!, val)"
                  placeholder="选择组件"
                >
                  <a-select-option
                    v-for="widget in widgetList"
                    :key="widget.type"
                    :value="widget.type"
                  >
                    {{ widget.name }} ({{ widget.type }})
                  </a-select-option>
                </a-select>
              </div>

              <template v-if="layout[activeSlotKey]">
                <div class="form-group">
                  <label class="form-label">卡片显示标题</label>
                  <a-input
                    v-model:value="activeSlotProps.title"
                    placeholder="输入卡片标题"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">数据源类型</label>
                  <a-radio-group v-model:value="activeSlotDataSource.type" button-style="solid" size="small">
                    <a-radio-button value="static">静态 Mock 数据</a-radio-button>
                    <a-radio-button value="api">API 接口动态请求</a-radio-button>
                  </a-radio-group>
                </div>

                <!-- 静态数据编辑器 -->
                <div v-if="activeSlotDataSource.type === 'static'" class="form-group">
                  <div class="json-header">
                    <label class="form-label">静态数据编辑 (JSON)</label>
                    <a-button size="small" type="link" @click="resetCurrentSlotData">恢复默认数据</a-button>
                  </div>
                  <a-textarea
                    :value="jsonEditorText"
                    @change="onJsonChange"
                    :rows="10"
                    class="json-textarea"
                    placeholder="在此编辑组件 JSON 数据"
                  />
                  <span v-if="jsonError" class="json-error-text">{{ jsonError }}</span>
                </div>

                <!-- API 接口配置 -->
                <div v-else class="form-group">
                  <div class="sub-form-item">
                    <label class="form-sub-label">API 接口地址</label>
                    <a-input
                      v-model:value="activeSlotDataSource.url"
                      placeholder="如 /api/metrics/realtime"
                    />
                  </div>
                  <div class="sub-form-item">
                    <label class="form-sub-label">定时刷新间隔 (秒)</label>
                    <a-input-number
                      v-model:value="activeSlotDataSource.interval"
                      :min="1"
                      :max="3600"
                      style="width: 100%"
                      placeholder="默认 10 秒"
                    />
                  </div>
                </div>

                <div class="danger-zone">
                  <a-button danger block @click="clearSlot(activeSlotKey)">
                    清空该插槽内容
                  </a-button>
                </div>
              </template>
              <div v-else class="no-widget-hint">
                <p>当前插槽未挂载组件，请在上方选择或点击左侧物料装填。</p>
              </div>
            </div>

            <div v-else class="no-selection-hint">
              <DesktopOutlined style="font-size: 32px; color: rgba(0, 240, 255, 0.4); margin-bottom: 12px" />
              <p>请点击中间画布中的任意插槽进行组件与数据配置</p>
            </div>
          </a-tab-pane>

          <!-- 大屏全局设置 -->
          <a-tab-pane key="screen" tab="大屏画布设置">
            <div class="inspector-content">
              <div class="form-group">
                <label class="form-label">大屏名称</label>
                <a-input v-model:value="screenInfo.name" placeholder="请输入大屏名称" />
              </div>

              <div class="form-group">
                <label class="form-label">大屏描述</label>
                <a-textarea v-model:value="screenInfo.description" :rows="3" placeholder="大屏描述（选填）" />
              </div>

              <div class="form-group">
                <label class="form-label">分辨率尺寸 (宽 × 高)</label>
                <a-space>
                  <a-input-number v-model:value="screenInfo.width" :min="800" :max="7680" style="width: 120px" addon-after="px" />
                  <span style="color: rgba(255, 255, 255, 0.4)">×</span>
                  <a-input-number v-model:value="screenInfo.height" :min="600" :max="4320" style="width: 120px" addon-after="px" />
                </a-space>
              </div>

              <div class="form-group">
                <label class="form-label">背景颜色</label>
                <a-input v-model:value="screenInfo.bgColor" placeholder="#0a1a2e">
                  <template #prefix>
                    <div
                      :style="{
                        width: '16px',
                        height: '16px',
                        borderRadius: '2px',
                        background: screenInfo.bgColor || '#0a1a2e',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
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

    <!-- 独立区域全屏放大聚焦灯箱 -->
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

    <!-- 正式发布与版本管理弹窗 -->
    <ScreenPublishModal
      v-model:visible="publishModalVisible"
      :screen-id="screenId"
      :screen-name="screenInfo.name"
      :current-version="screenVersion"
      @success="onPublishSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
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
} from '@ant-design/icons-vue'
import type { SlotPosition, SlotConfig } from '@/types/screen'
import { getScreenDetail, updateScreen, publishScreen } from '@/api/screen'
import ScreenHeader from '@/components/screen/ScreenHeader.vue'
import ScreenCard from '@/components/screen/ScreenCard.vue'
import ScreenSpotlight from '@/components/screen/ScreenSpotlight.vue'
import ScreenPublishModal from '@/components/screen/ScreenPublishModal.vue'
import { widgetRegistry, getDefaultSevenSlots, getEmptySevenSlots } from '@/components/screen/widgets'
import { industryTemplates, getTemplateById } from '@/components/screen/templates/industryTemplates'

const route = useRoute()
const router = useRouter()

const screenId = computed(() => Number(route.params.id) || 1)
const saving = ref(false)
const zoomRatio = ref(0.6)
const inspectorTab = ref<'slot' | 'screen'>('slot')
const activeSlotKey = ref<SlotPosition | null>(null)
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

const layout = ref<Record<SlotPosition, SlotConfig | null>>(getEmptySevenSlots())

const slotNameMap: Record<SlotPosition, string> = {
  leftTop: '左上一',
  leftMiddle: '左中二',
  leftBottom: '左下一',
  center: '中间核心区',
  rightTop: '右上一',
  rightMiddle: '右中二',
  rightBottom: '右下一',
}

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

const widgetList = computed(() => Object.values(widgetRegistry))

function getWidgetIcon(type: string) {
  switch (type) {
    case 'MapGeoFly':
      return GlobalOutlined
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

// --- 插槽选中与属性编辑联动 ---
function selectSlot(pos: SlotPosition) {
  activeSlotKey.value = pos
  inspectorTab.value = 'slot'
  jsonError.value = ''
}

const activeSlotProps = computed({
  get: () => {
    if (!activeSlotKey.value || !layout.value[activeSlotKey.value]) {
      return {}
    }
    if (!layout.value[activeSlotKey.value]!.props) {
      layout.value[activeSlotKey.value]!.props = {}
    }
    return layout.value[activeSlotKey.value]!.props
  },
  set: (val) => {
    if (activeSlotKey.value && layout.value[activeSlotKey.value]) {
      layout.value[activeSlotKey.value]!.props = val
    }
  },
})

const activeSlotDataSource = computed({
  get: () => {
    if (!activeSlotKey.value || !layout.value[activeSlotKey.value]) {
      return { type: 'static' } as any
    }
    if (!layout.value[activeSlotKey.value]!.dataSource) {
      layout.value[activeSlotKey.value]!.dataSource = { type: 'static' }
    }
    return layout.value[activeSlotKey.value]!.dataSource
  },
  set: (val) => {
    if (activeSlotKey.value && layout.value[activeSlotKey.value]) {
      layout.value[activeSlotKey.value]!.dataSource = val
    }
  },
})

// --- JSON 静态数据编辑 ---
const jsonEditorText = computed(() => {
  if (!activeSlotKey.value || !layout.value[activeSlotKey.value]) return ''
  const staticData = layout.value[activeSlotKey.value]!.dataSource?.staticData
  return staticData !== undefined ? JSON.stringify(staticData, null, 2) : ''
})

const jsonError = ref('')

function onJsonChange(e: any) {
  const val = e.target.value
  if (!val.trim()) {
    if (activeSlotKey.value && layout.value[activeSlotKey.value]) {
      layout.value[activeSlotKey.value]!.dataSource.staticData = undefined
    }
    jsonError.value = ''
    return
  }
  try {
    const parsed = JSON.parse(val)
    if (activeSlotKey.value && layout.value[activeSlotKey.value]) {
      layout.value[activeSlotKey.value]!.dataSource.staticData = parsed
    }
    jsonError.value = ''
  } catch (err: any) {
    jsonError.value = 'JSON 语法错误: ' + err.message
  }
}

function resetCurrentSlotData() {
  if (!activeSlotKey.value) return
  const currentWidget = layout.value[activeSlotKey.value]?.component
  if (currentWidget && widgetRegistry[currentWidget]) {
    const defaultSlots = getDefaultSevenSlots()
    layout.value[activeSlotKey.value] = {
      component: currentWidget,
      props: { title: widgetRegistry[currentWidget].defaultTitle },
      dataSource: { type: 'static' },
    }
    message.success('已恢复为默认初始数据')
  }
}

// --- 物料装填与切换 ---
function changeSlotWidget(pos: SlotPosition, componentType: string) {
  if (!componentType) {
    layout.value[pos] = null
    return
  }
  const meta = widgetRegistry[componentType]
  layout.value[pos] = {
    component: componentType,
    props: { title: meta?.defaultTitle || '数据卡片' },
    dataSource: { type: 'static' },
  }
}

function applyWidgetToActiveSlot(componentType: string) {
  if (!activeSlotKey.value) {
    activeSlotKey.value = 'leftTop'
  }
  changeSlotWidget(activeSlotKey.value, componentType)
  message.success(`已将 [${widgetRegistry[componentType]?.name}] 装填至 [${slotNameMap[activeSlotKey.value]}]`)
}

function clearSlot(pos: SlotPosition) {
  layout.value = {
    ...layout.value,
    [pos]: null,
  }
  message.success(`已清空 [${slotNameMap[pos]}] 插槽内容`)
}

// --- 拖拽与插槽自由互换处理 ---
const dragOverSlot = ref<SlotPosition | null>(null)

// 从左侧物料库拖出
function onDragStart(e: DragEvent, widgetType: string) {
  if (e.dataTransfer) {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ type: 'WIDGET', widgetType })
    )
    e.dataTransfer.setData('text/plain', widgetType)
  }
}

// 从已有插槽拖出（支持插槽间自由对调）
function onSlotDragStart(e: DragEvent, fromPos: SlotPosition) {
  if (!layout.value[fromPos]) return
  if (e.dataTransfer) {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ type: 'SLOT', fromSlot: fromPos })
    )
    e.dataTransfer.setData('text/plain', fromPos)
  }
}

function onSlotDragOver(e: DragEvent, pos: SlotPosition) {
  dragOverSlot.value = pos
}

function onSlotDragLeave(e: DragEvent, pos: SlotPosition) {
  if (dragOverSlot.value === pos) {
    dragOverSlot.value = null
  }
}

function onDropSlot(e: DragEvent, targetPos: SlotPosition) {
  e.preventDefault()
  dragOverSlot.value = null

  const rawData = e.dataTransfer?.getData('application/json')
  if (rawData) {
    try {
      const parsed = JSON.parse(rawData)

        // 1. 插槽间相互拖拽 -> 移动 (Move) 或 对调 (Swap)
        if (parsed.type === 'SLOT' && parsed.fromSlot) {
          const fromPos = parsed.fromSlot as SlotPosition
          if (fromPos === targetPos) return

          const fromContent = layout.value[fromPos] ? { ...layout.value[fromPos]! } : null
          const targetContent = layout.value[targetPos] ? { ...layout.value[targetPos]! } : null

          layout.value = {
            ...layout.value,
            [fromPos]: targetContent,
            [targetPos]: fromContent,
          }
          selectSlot(targetPos)
          if (targetContent) {
            message.success(`已将 [${slotNameMap[fromPos]}] 与 [${slotNameMap[targetPos]}] 位置对调`)
          } else {
            message.success(`已将 [${slotNameMap[fromPos]}] 组件移动至 [${slotNameMap[targetPos]}]`)
          }
          return
        }

      // 2. 左侧物料库拖拽 -> 装填到目标插槽
      if (parsed.type === 'WIDGET' && parsed.widgetType) {
        changeSlotWidget(targetPos, parsed.widgetType)
        selectSlot(targetPos)
        message.success(`成功装填 [${widgetRegistry[parsed.widgetType].name}] 至 [${slotNameMap[targetPos]}]`)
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
    message.success(`成功装填 [${widgetRegistry[widgetType].name}] 至 [${slotNameMap[targetPos]}]`)
  }
}

// --- 独立区域放大聚焦 Spotlight 模式 ---
const spotlightVisible = ref(false)
const activeSpotlightSlot = ref<SlotPosition | null>(null)

const spotlightTitle = computed(() => {
  if (!activeSpotlightSlot.value) return ''
  const slot = layout.value[activeSpotlightSlot.value]
  return (
    slot?.props?.title ||
    (slot?.component && widgetRegistry[slot.component]?.defaultTitle) ||
    slotNameMap[activeSpotlightSlot.value]
  )
})

const spotlightWidget = computed(() => {
  if (!activeSpotlightSlot.value) return null
  const slot = layout.value[activeSpotlightSlot.value]
  if (!slot?.component) return null
  return widgetRegistry[slot.component]?.component || null
})

const spotlightData = computed(() => {
  if (!activeSpotlightSlot.value) return undefined
  return layout.value[activeSpotlightSlot.value]?.dataSource?.staticData
})

const spotlightConfig = computed(() => {
  if (!activeSpotlightSlot.value) return {}
  return layout.value[activeSpotlightSlot.value]?.props || {}
})

function openSpotlight(pos: SlotPosition) {
  if (!layout.value[pos]) return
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
  layout.value = JSON.parse(JSON.stringify(tpl.layout))
  screenInfo.name = tpl.name
  screenInfo.description = tpl.description
  screenInfo.bgColor = tpl.bgColor
  screenInfo.width = tpl.width
  screenInfo.height = tpl.height
  message.success(`已一键套用【${tpl.name}】行业模版方案！`)
}

function handleClearAllSlots() {
  layout.value = getEmptySevenSlots()
  activeSlotKey.value = null
  message.success('已清空画布所有插槽，恢复空白自定义排版')
}

function handleResetPreset() {
  layout.value = getDefaultSevenSlots()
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
      layout: JSON.stringify(layout.value) as any,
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

    if (res.layout) {
      if (typeof res.layout === 'string') {
        try {
          layout.value = JSON.parse(res.layout)
        } catch {
          layout.value = getEmptySevenSlots()
        }
      } else {
        layout.value = res.layout
      }
    } else {
      layout.value = getEmptySevenSlots()
    }
  } catch {
    // 降级使用空白自定义布局
    layout.value = getEmptySevenSlots()
  }
}

onMounted(() => {
  fetchScreenData()
})
</script>

<style scoped>
.designer-layout {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  background-color: #060e1d;
  color: #fff;
  overflow: hidden;
  user-select: none;
}

/* 顶部操作栏 */
.designer-header {
  height: 52px;
  background: #0b192e;
  border-bottom: 1px solid rgba(0, 240, 255, 0.18);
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
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.3);
  color: #00e5ff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}
.back-btn:hover {
  background: rgba(0, 229, 255, 0.2);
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
  font-size: 15px;
  font-weight: 600;
  color: #e6f7ff;
}
.status-tag {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 10px;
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
  width: 250px;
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
  color: rgba(255, 255, 255, 0.4);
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

.designer-slots-grid {
  width: 100%;
  height: calc(100% - 80px);
  padding: 14px 18px;
  box-sizing: border-box;
  display: flex;
  gap: 14px;
  overflow: hidden;
}

.slot-column {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}
.side-column {
  width: 27.5%;
}
.center-column {
  flex: 1;
  width: 45%;
}

.slot-box {
  position: relative;
  flex: 1;
  min-height: 0;
  border: 1px dashed rgba(0, 240, 255, 0.3);
  border-radius: 6px;
  transition: all 0.25s;
  cursor: pointer;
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

.center-slot-box {
  height: 100%;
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

.slot-actions {
  position: absolute;
  top: 6px;
  right: 8px;
  z-index: 6;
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
  position: relative;
  z-index: 10;
}
.slot-action-btn:hover {
  background: rgba(255, 77, 79, 0.4);
  border-color: #ff4d4f;
  color: #fff;
  box-shadow: 0 0 8px rgba(255, 77, 79, 0.5);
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
