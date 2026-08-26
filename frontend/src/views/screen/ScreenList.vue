<template>
  <div class="screen-list">
    <!-- 搜索栏、批量操作与视图切换 -->
    <div class="search-bar">
      <div class="search-left">
        <a-space :size="10">
          <a-input
            v-model:value="query.name"
            placeholder="搜索大屏名称"
            allow-clear
            style="width: 200px"
            @pressEnter="handleSearch"
          />
          <a-select
            v-model:value="query.status"
            placeholder="状态筛选"
            allow-clear
            style="width: 120px"
            @change="handleSearch"
          >
            <a-select-option value="draft">草稿</a-select-option>
            <a-select-option value="published">已发布</a-select-option>
            <a-select-option value="offline">已下线</a-select-option>
          </a-select>
          <a-button type="primary" @click="handleSearch">
            <template #icon><SearchOutlined /></template>
            查询
          </a-button>

          <!-- 视图模式切换 -->
          <a-radio-group v-model:value="viewMode" button-style="solid" size="middle">
            <a-radio-button value="card">
              <AppstoreOutlined /> 海报卡片
            </a-radio-button>
            <a-radio-button value="table">
              <BarsOutlined /> 列表表格
            </a-radio-button>
          </a-radio-group>
        </a-space>
      </div>

      <div class="search-right">
        <a-space :size="8">
          <!-- 批量操作下拉 -->
          <a-dropdown :disabled="selectedKeys.length === 0">
            <a-button
              type="dashed"
              style="color: #13c2c2; border-color: #13c2c2"
            >
              <template #icon><PlayCircleOutlined /></template>
              批量操作 ({{ selectedKeys.length }}) <DownOutlined style="font-size: 10px; margin-left: 2px" />
            </a-button>
            <template #overlay>
              <a-menu>
                <a-menu-item key="playlist" @click="handleBatchPlaylist">
                  <span>📺 批量轮播投屏</span>
                </a-menu-item>
                <a-menu-item key="delete">
                  <a-popconfirm
                    title="确定要批量删除选中的大屏吗？"
                    ok-text="确定"
                    cancel-text="取消"
                    @confirm="handleBatchDelete"
                  >
                    <span style="color: #ff4d4f">🗑️ 批量删除</span>
                  </a-popconfirm>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>

          <!-- 导入 JSON 配置文件 -->
          <input
            type="file"
            ref="fileInputRef"
            accept=".json"
            style="display: none"
            @change="handleFileImport"
          />
          <a-button @click="triggerFileInput">
            <template #icon><UploadOutlined /></template>
            导入配置
          </a-button>

          <a-button @click="handlePreviewDemo">
            <template #icon><EyeOutlined /></template>
            大屏Demo
          </a-button>
          <a-button type="primary" @click="handleCreate">
            <template #icon><PlusOutlined /></template>
            新建大屏
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- 1. 海报卡片网格视图 -->
    <div v-if="viewMode === 'card'" class="card-view-container">
      <a-spin :spinning="loading">
        <div v-if="tableData.length === 0" class="empty-hint">
          <a-empty description="暂无大屏数据，点击右上角「新建大屏」开启设计" />
        </div>

        <div v-else class="screen-cards-grid">
          <div
            v-for="record in tableData"
            :key="record.id"
            :class="['screen-poster-card', { selected: selectedKeys.includes(record.id!) }]"
            @click="toggleSelectCard(record.id!)"
          >
            <!-- 卡片上方模拟大屏缩略图预览框 -->
            <div
              class="poster-preview-box"
              :style="{ backgroundColor: record.bgColor || '#0a1a2e' }"
            >
              <!-- 顶部微型标题栏 -->
              <div class="mini-header-line">
                <span class="mini-dot"></span>
                <span class="mini-title">{{ record.name }}</span>
                <span class="mini-dot"></span>
              </div>

              <!-- 中间模拟栅格骨架 -->
              <div class="mini-slots-grid">
                <div class="mini-col">
                  <div class="mini-cell"></div>
                  <div class="mini-cell"></div>
                  <div class="mini-cell"></div>
                </div>
                <div class="mini-col center">
                  <div class="mini-cell center">
                    <div class="mini-pulse-ring"></div>
                  </div>
                </div>
                <div class="mini-col">
                  <div class="mini-cell"></div>
                  <div class="mini-cell"></div>
                  <div class="mini-cell"></div>
                </div>
              </div>

              <!-- 右上角多选勾选框 -->
              <div class="poster-checkbox" @click.stop="toggleSelectCard(record.id!)">
                <a-checkbox
                  :checked="selectedKeys.includes(record.id!)"
                  @click.stop
                  @change="toggleSelectCard(record.id!)"
                />
              </div>

              <!-- 悬浮快速操作浮层 -->
              <div class="poster-hover-overlay" @click.stop>
                <button class="overlay-btn design" @click="handleDesign(record)">
                  🎨 进入设计工作台
                </button>
                <button class="overlay-btn preview" @click="handlePreview(record)">
                  👁️ 全屏高清投屏
                </button>
              </div>
            </div>

            <!-- 卡片信息区域 -->
            <div class="poster-info-box">
              <div class="poster-title-row">
                <span class="poster-name" :title="record.name">{{ record.name }}</span>
                <a-tag :color="getStatus(record.status).color" style="margin-right: 0">
                  {{ getStatus(record.status).label }}
                </a-tag>
              </div>

              <div class="poster-desc" :title="record.description || '暂无描述'">
                {{ record.description || '暂无描述信息' }}
              </div>

              <div class="poster-meta-row">
                <span class="meta-tag resolution">{{ record.width }} × {{ record.height }}</span>
                <span class="meta-tag version">v{{ record.version }}.0</span>
                <span class="meta-time">{{ formatDateTime(record.updateTime) }}</span>
              </div>

              <!-- 底部操作按钮栏 -->
              <div class="poster-footer-actions" @click.stop>
                <a-button type="link" size="small" class="act-btn design" @click="handleDesign(record)">
                  设计
                </a-button>
                <a-button type="link" size="small" class="act-btn" @click="handlePreview(record)">
                  投屏
                </a-button>
                <a-button type="link" size="small" class="act-btn" @click="handleDuplicate(record)">
                  克隆
                </a-button>
                <a-button type="link" size="small" class="act-btn" @click="handleExportJson(record)">
                  导出
                </a-button>

                <a-dropdown :trigger="['click']">
                  <a-button type="link" size="small" class="act-btn">
                    更多 <DownOutlined style="font-size: 9px" />
                  </a-button>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="copy" @click="handleCopyScreenUrl(record)">
                        <span style="color: #722ed1">🔗 复制投屏直链</span>
                      </a-menu-item>
                      <a-menu-item key="edit" @click="handleEdit(record)">
                        <span>✏️ 编辑基础信息</span>
                      </a-menu-item>
                      <a-menu-divider />
                      <a-menu-item
                        v-if="record.status === 'draft' || record.status === 'offline'"
                        key="publish"
                        @click="openPublishModal(record)"
                      >
                        <span style="color: #52c41a; font-weight: 600">🚀 正式发布</span>
                      </a-menu-item>
                      <a-menu-item
                        v-if="record.status === 'published'"
                        key="offline"
                        @click="handleOffline(record)"
                      >
                        <span style="color: #faad14">⏸ 暂停下线</span>
                      </a-menu-item>
                      <a-menu-divider />
                      <a-menu-item key="delete">
                        <a-popconfirm
                          title="确定要删除这个大屏吗？"
                          ok-text="确定"
                          cancel-text="取消"
                          @confirm="handleDelete(record)"
                        >
                          <span style="color: #ff4d4f">🗑️ 删除大屏</span>
                        </a-popconfirm>
                      </a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </div>
            </div>
          </div>
        </div>

        <!-- 卡片视图分页器 -->
        <div class="card-pagination">
          <a-pagination
            :current="pagination.current"
            :page-size="pagination.pageSize"
            :total="pagination.total"
            :show-size-changer="true"
            :show-total="(total: number) => `共 ${total} 个大屏`"
            @change="onCardPageChange"
          />
        </div>
      </a-spin>
    </div>

    <!-- 2. 表格列表视图 -->
    <a-table
      v-else
      :columns="columns"
      :data-source="tableData"
      :loading="loading"
      :pagination="pagination"
      :row-selection="{ selectedRowKeys: selectedKeys, onChange: onSelectChange }"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <a-tag :color="getStatus(record.status).color">
            {{ getStatus(record.status).label }}
          </a-tag>
        </template>
        <template v-if="column.key === 'resolution'">
          {{ record.width }} × {{ record.height }}
        </template>
        <template v-if="column.key === 'version'">
          v{{ record.version }}.0
        </template>
        <template v-if="column.key === 'createTime'">
          {{ formatDateTime(record.createTime) }}
        </template>
        <template v-if="column.key === 'updateTime'">
          {{ formatDateTime(record.updateTime) }}
        </template>
        <template v-if="column.key === 'action'">
          <div class="action-cell">
            <a @click="handleDesign(record)" class="action-link design">设计</a>
            <a-divider type="vertical" style="margin: 0 4px" />
            <a @click="handlePreview(record)" class="action-link preview">投屏</a>
            <a-divider type="vertical" style="margin: 0 4px" />
            <a @click="handleDuplicate(record)" class="action-link clone">克隆</a>
            <a-divider type="vertical" style="margin: 0 4px" />
            <a-dropdown :trigger="['click']">
              <a class="action-link more" @click.prevent>
                更多 <DownOutlined style="font-size: 10px; margin-left: 2px" />
              </a>
              <template #overlay>
                <a-menu>
                  <a-menu-item key="export" @click="handleExportJson(record)">
                    <span>⬇️ 导出 JSON 模板</span>
                  </a-menu-item>
                  <a-menu-item key="copy" @click="handleCopyScreenUrl(record)">
                    <span style="color: #722ed1">🔗 复制直链</span>
                  </a-menu-item>
                  <a-menu-item key="edit" @click="handleEdit(record)">
                    <span>✏️ 编辑信息</span>
                  </a-menu-item>
                  <a-menu-divider />
                  <a-menu-item
                    v-if="record.status === 'draft' || record.status === 'offline'"
                    key="publish"
                    @click="openPublishModal(record)"
                  >
                    <span style="color: #52c41a; font-weight: 600">🚀 发布大屏</span>
                  </a-menu-item>
                  <a-menu-item
                    v-if="record.status === 'published'"
                    key="offline"
                    @click="handleOffline(record)"
                  >
                    <span style="color: #faad14">⏸ 下线大屏</span>
                  </a-menu-item>
                  <a-menu-divider />
                  <a-menu-item key="delete">
                    <a-popconfirm
                      title="确定要删除这个大屏吗？"
                      ok-text="确定"
                      cancel-text="取消"
                      @confirm="handleDelete(record)"
                    >
                      <span style="color: #ff4d4f">🗑️ 删除大屏</span>
                    </a-popconfirm>
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
        </template>
      </template>
    </a-table>

    <!-- 新建/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑大屏基础信息' : '新建大屏（支持选择行业预设模版与布局骨架）'"
      :confirm-loading="modalLoading"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
      width="720px"
    >
      <!-- 行业预设模版选择器（仅在新建时显示） -->
      <div v-if="!isEdit" class="template-select-section">
        <div class="tpl-section-title">选择行业模版套件（一键载入成熟组件与数据布局）：</div>
        <div class="template-cards-grid">
          <!-- 空白自定义 -->
          <div
            :class="['tpl-card', { active: selectedTemplateId === 'blank' }]"
            @click="selectTemplate('blank')"
          >
            <span class="tpl-icon">📄</span>
            <div class="tpl-info">
              <div class="tpl-name">空白自定义大屏</div>
              <div class="tpl-desc">从零开始自由插槽拖拽与配置</div>
            </div>
          </div>

          <!-- 行业模版 -->
          <div
            v-for="tpl in industryTemplates"
            :key="tpl.id"
            :class="['tpl-card', { active: selectedTemplateId === tpl.id }]"
            @click="selectTemplate(tpl.id)"
          >
            <span class="tpl-icon">{{ tpl.icon }}</span>
            <div class="tpl-info">
              <div class="tpl-name-row">
                <span class="tpl-name">{{ tpl.name }}</span>
                <span class="tpl-tag" :style="{ borderColor: tpl.color, color: tpl.color }">{{ tpl.tag }}</span>
              </div>
              <div class="tpl-desc">{{ tpl.description }}</div>
            </div>
          </div>
        </div>

        <!-- 当选择空白自定义大屏时，展示可选的 7 种网格布局骨架 -->
        <div v-if="selectedTemplateId === 'blank'" class="layout-preset-section">
          <div class="tpl-section-title" style="margin-top: 14px; margin-bottom: 8px">
            🎨 选择画布网格排版骨架（支持自由拖拽编排与随时变通）：
          </div>
          <div class="layout-preset-grid">
            <div
              v-for="p in layoutPresets"
              :key="p.id"
              :class="['preset-card', { active: selectedBlankLayoutType === p.id }]"
              @click="selectedBlankLayoutType = p.id"
            >
              <div class="preset-top">
                <span class="preset-icon">{{ p.icon }}</span>
                <span class="preset-name">{{ p.name }}</span>
                <span class="preset-tag">{{ p.slots.length }}插槽</span>
              </div>
              <div class="preset-desc">{{ p.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <a-form
        :model="formData"
        :label-col="{ span: 4 }"
        :wrapper-col="{ span: 19 }"
        style="margin-top: 18px"
      >
        <a-form-item label="名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入大屏名称" :maxlength="50" />
        </a-form-item>
        <a-form-item label="描述">
          <a-textarea
            v-model:value="formData.description"
            placeholder="请输入描述（选填）"
            :rows="2"
            :maxlength="200"
          />
        </a-form-item>
        <a-form-item label="分辨率">
          <a-space>
            <a-input-number
              v-model:value="formData.width"
              :min="800"
              :max="7680"
              placeholder="宽"
              style="width: 120px"
              addon-after="px"
            />
            <span>×</span>
            <a-input-number
              v-model:value="formData.height"
              :min="600"
              :max="4320"
              placeholder="高"
              style="width: 120px"
              addon-after="px"
            />
          </a-space>
        </a-form-item>
        <a-form-item label="背景颜色">
          <a-input
            v-model:value="formData.bgColor"
            placeholder="默认 #0a1a2e"
            style="width: 200px"
          >
            <template #prefix>
              <div
                :style="{
                  width: '16px',
                  height: '16px',
                  borderRadius: '2px',
                  background: formData.bgColor || '#0a1a2e',
                  border: '1px solid #d9d9d9',
                }"
              />
            </template>
          </a-input>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 发布确认弹窗 -->
    <ScreenPublishModal
      v-model:visible="publishModalVisible"
      :screen-id="currentPublishScreen?.id || 0"
      :screen-name="currentPublishScreen?.name || ''"
      :version="currentPublishScreen?.version || 1"
      @success="onPublishSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import {
  SearchOutlined,
  PlusOutlined,
  EyeOutlined,
  PlayCircleOutlined,
  DownOutlined,
  AppstoreOutlined,
  BarsOutlined,
  UploadOutlined,
} from '@ant-design/icons-vue'
import type { ScreenPage, ScreenStatus } from '@/types/screen'
import {
  getScreenList,
  createScreen,
  updateScreen,
  deleteScreen,
  publishScreen,
  offlineScreen,
  copyScreen,
  batchDeleteScreens,
} from '@/api/screen'
import { formatDateTime } from '@/utils/format'
import ScreenPublishModal from '@/components/screen/ScreenPublishModal.vue'
import { industryTemplates, getTemplateById } from '@/components/screen/templates/industryTemplates'
import { layoutPresets, getEmptyLayout, normalizeLayout } from '@/components/screen/layouts/layoutPresets'
import type { LayoutType } from '@/types/screen'

const router = useRouter()

// 视图模式：card（海报卡片） / table（列表表格）
const viewMode = ref<'card' | 'table'>('card')
const fileInputRef = ref<HTMLInputElement | null>(null)

// --- 状态映射 ---
const statusMap: Record<ScreenStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'default' },
  published: { label: '已发布', color: 'success' },
  offline: { label: '已下线', color: 'warning' },
}

function getStatus(status: string) {
  if (status in statusMap) {
    return statusMap[status as ScreenStatus]
  }
  return { label: status || '未知', color: 'default' }
}

// --- 表格列定义 ---
const columns = [
  { title: '大屏名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '状态', key: 'status', width: 100 },
  { title: '分辨率', key: 'resolution', width: 130 },
  { title: '当前版本', key: 'version', width: 90 },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 175,
    customRender: ({ text }: { text: string }) => formatDateTime(text),
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 175,
    customRender: ({ text }: { text: string }) => formatDateTime(text),
  },
  { title: '操作', key: 'action', width: 230, fixed: 'right' as const },
]

// --- 查询与多选 ---
const query = reactive({
  name: '',
  status: undefined as ScreenStatus | undefined,
  pageNum: 1,
  pageSize: 12,
})
const tableData = ref<ScreenPage[]>([])
const loading = ref(false)
const selectedKeys = ref<number[]>([])

const pagination = reactive({
  current: 1,
  pageSize: 12,
  total: 0,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 个大屏`,
})

function onSelectChange(keys: any[]) {
  selectedKeys.value = keys
}

function toggleSelectCard(id: number) {
  if (selectedKeys.value.includes(id)) {
    selectedKeys.value = selectedKeys.value.filter((k) => k !== id)
  } else {
    selectedKeys.value.push(id)
  }
}

function onCardPageChange(page: number, pageSize?: number) {
  pagination.current = page
  if (pageSize) pagination.pageSize = pageSize
  fetchData()
}

function handleBatchPlaylist() {
  if (!selectedKeys.value.length) {
    message.warning('请先勾选需要轮播展示的大屏')
    return
  }
  const ids = selectedKeys.value.join(',')
  window.open(`/screen/playlist?ids=${ids}&interval=15`, '_blank')
}

async function handleBatchDelete() {
  if (!selectedKeys.value.length) return
  try {
    await batchDeleteScreens(selectedKeys.value)
    message.success(`已成功批量删除 ${selectedKeys.value.length} 个大屏`)
    selectedKeys.value = []
    fetchData()
  } catch {
    // 拦截器处理
  }
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getScreenList({
      name: query.name || undefined,
      status: query.status,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    })
    tableData.value = res.records
    pagination.total = res.total
  } catch {
    // 错误已在拦截器处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.current = 1
  fetchData()
}

function handleTableChange(pag: any) {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

// --- 新建/编辑弹窗 ---
const modalVisible = ref(false)
const modalLoading = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const defaultForm = {
  name: '',
  description: '',
  width: 1920,
  height: 1080,
  bgColor: '#0a1a2e',
}
const formData = reactive({ ...defaultForm })
const selectedTemplateId = ref<string>('blank')
const selectedBlankLayoutType = ref<LayoutType>('classic-3-1-3')
const selectedTemplateLayout = ref<any>(null)

function selectTemplate(tplId: string) {
  selectedTemplateId.value = tplId
  if (tplId === 'blank') {
    selectedTemplateLayout.value = null
    Object.assign(formData, defaultForm)
    return
  }
  const tpl = getTemplateById(tplId)
  if (tpl) {
    selectedTemplateLayout.value = tpl.layout
    formData.name = tpl.name
    formData.description = tpl.description
    formData.width = tpl.width
    formData.height = tpl.height
    formData.bgColor = tpl.bgColor
  }
}

function handleCreate() {
  isEdit.value = false
  editingId.value = null
  selectedTemplateId.value = 'blank'
  selectedBlankLayoutType.value = 'classic-3-1-3'
  selectTemplate('blank')
  modalVisible.value = true
}

function handleEdit(record: ScreenPage) {
  isEdit.value = true
  editingId.value = record.id!
  selectedTemplateLayout.value = null
  Object.assign(formData, {
    name: record.name,
    description: record.description || '',
    width: record.width,
    height: record.height,
    bgColor: record.bgColor,
  })
  modalVisible.value = true
}

async function handleModalOk() {
  if (!formData.name.trim()) {
    message.warning('请输入大屏名称')
    return
  }
  modalLoading.value = true
  try {
    const payload: Partial<ScreenPage> = {
      name: formData.name,
      description: formData.description || undefined,
      width: formData.width,
      height: formData.height,
      bgColor: formData.bgColor,
    }
    if (isEdit.value && editingId.value) {
      await updateScreen(editingId.value, payload)
      message.success('大屏信息更新成功')
    } else {
      if (selectedTemplateLayout.value) {
        payload.layout = JSON.stringify({ type: 'classic-3-1-3', slots: selectedTemplateLayout.value }) as any
      } else {
        payload.layout = JSON.stringify(getEmptyLayout(selectedBlankLayoutType.value)) as any
      }
      await createScreen(payload)
      message.success('大屏创建成功')
    }
    modalVisible.value = false
    fetchData()
  } finally {
    modalLoading.value = false
  }
}

function handleModalCancel() {
  modalVisible.value = false
}

// --- 克隆/复制大屏 ---
async function handleDuplicate(record: ScreenPage) {
  try {
    const res = await copyScreen(record.id!)
    message.success(`已成功复制大屏【${res.name}】！`)
    fetchData()
  } catch {
    // 拦截器处理
  }
}

// --- 导出与导入 JSON 配置 ---
function handleExportJson(record: ScreenPage) {
  const exportData = {
    name: record.name,
    description: record.description,
    width: record.width,
    height: record.height,
    bgColor: record.bgColor,
    layout: normalizeLayout(record.layout),
    exportTime: new Date().toISOString(),
    system: 'Bigscreen-Admin',
  }
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${record.name}_template.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  message.success(`已导出大屏【${record.name}】配置文件`)
}

function triggerFileInput() {
  fileInputRef.value?.click()
}

async function handleFileImport(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  try {
    const text = await file.text()
    const parsed = JSON.parse(text)
    if (!parsed.name) {
      message.error('无效的大屏配置文件：缺少 name 字段')
      return
    }
    const payload: Partial<ScreenPage> = {
      name: `${parsed.name} (导入)`,
      description: parsed.description || '导入的大屏模板',
      width: parsed.width || 1920,
      height: parsed.height || 1080,
      bgColor: parsed.bgColor || '#0a1a2e',
      layout: JSON.stringify(normalizeLayout(parsed.layout)) as any,
    }
    await createScreen(payload)
    message.success(`大屏【${payload.name}】导入成功！`)
    fetchData()
  } catch (err: any) {
    message.error('配置文件解析失败: ' + err.message)
  } finally {
    if (fileInputRef.value) fileInputRef.value.value = ''
  }
}

// --- 常用操作 ---
function handleDesign(record: ScreenPage) {
  router.push(`/screen/designer/${record.id}`)
}

function handlePreview(record: ScreenPage) {
  window.open(`/screen/view/${record.id}`, '_blank')
}

function handlePreviewDemo() {
  if (tableData.value && tableData.value.length > 0 && tableData.value[0].id) {
    window.open(`/screen/view/${tableData.value[0].id}`, '_blank')
  } else {
    window.open('/screen/view/demo', '_blank')
  }
}

function handleCopyScreenUrl(record: ScreenPage) {
  const url = `${window.location.origin}/screen/view/${record.id}`
  navigator.clipboard.writeText(url).then(() => {
    message.success('大屏投屏直链已复制到剪贴板')
  })
}

async function handleDelete(record: ScreenPage) {
  try {
    await deleteScreen(record.id!)
    message.success('大屏已删除')
    fetchData()
  } catch {
    // 错误已在拦截器处理
  }
}

// --- 发布与下线弹窗 ---
const publishModalVisible = ref(false)
const currentPublishScreen = ref<ScreenPage | null>(null)

function openPublishModal(record: ScreenPage) {
  currentPublishScreen.value = record
  publishModalVisible.value = true
}

function onPublishSuccess() {
  message.success('大屏已成功发布上线！')
  fetchData()
}

async function handleOffline(record: ScreenPage) {
  try {
    await offlineScreen(record.id!)
    message.success('大屏已下线')
    fetchData()
  } catch {
    // 错误已在拦截器处理
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.screen-list {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  min-height: 100%;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  flex-wrap: wrap;
  gap: 12px;
}

.action-cell {
  display: inline-flex;
  align-items: center;
}

.action-link {
  white-space: nowrap;
  user-select: none;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}
.action-link.design {
  color: #13c2c2;
  font-weight: 600;
}
.action-link.design:hover {
  color: #36cfc9;
}
.action-link.preview {
  color: #1890ff;
}
.action-link.clone {
  color: #fa8c16;
}
.action-link.more {
  color: #1890ff;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
}

/* 海报卡片网格 */
.card-view-container {
  min-height: 400px;
}

.empty-hint {
  padding: 60px 0;
}

.screen-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 18px;
  margin-bottom: 20px;
}

.screen-poster-card {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all 0.25s ease;
  position: relative;
}
.screen-poster-card:hover {
  border-color: #38bdf8;
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}
.screen-poster-card.selected {
  border-color: #0284c7;
  box-shadow: 0 0 0 1.5px #0284c7;
}

/* 缩略图预览框 */
.poster-preview-box {
  height: 140px;
  background: #0a1a2e;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
}

.mini-header-line {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}
.mini-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #00f0ff;
}
.mini-title {
  font-size: 11px;
  color: #76d7ea;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}

.mini-slots-grid {
  flex: 1;
  display: flex;
  gap: 6px;
}
.mini-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.mini-col.center {
  flex: 1.6;
}
.mini-cell {
  flex: 1;
  background: rgba(0, 240, 255, 0.06);
  border: 1px dashed rgba(0, 240, 255, 0.25);
  border-radius: 2px;
}
.mini-cell.center {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border-style: solid;
}
.mini-pulse-ring {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid #00f0ff;
  animation: pulse-ring 2s infinite;
}
@keyframes pulse-ring {
  0% { transform: scale(0.6); opacity: 0.8; }
  100% { transform: scale(1.6); opacity: 0; }
}

.poster-checkbox {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 15;
  background: rgba(0, 20, 50, 0.75);
  border: 1px solid rgba(0, 240, 255, 0.35);
  border-radius: 4px;
  padding: 3px 6px;
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.poster-checkbox:hover {
  background: rgba(0, 20, 50, 0.95);
  border-color: #00f0ff;
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.4);
}

/* 悬浮操作按钮 */
.poster-hover-overlay {
  position: absolute;
  inset: 0;
  background: rgba(6, 14, 29, 0.85);
  backdrop-filter: blur(2px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: 8;
}
.screen-poster-card:hover .poster-hover-overlay {
  opacity: 1;
}

.overlay-btn {
  background: rgba(0, 240, 255, 0.15);
  border: 1px solid #00f0ff;
  color: #00f0ff;
  padding: 6px 14px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  width: 140px;
}
.overlay-btn:hover {
  background: #00f0ff;
  color: #000;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}
.overlay-btn.design {
  background: #13c2c2;
  border-color: #13c2c2;
  color: #fff;
}
.overlay-btn.design:hover {
  background: #36cfc9;
  border-color: #36cfc9;
}

/* 信息区域 */
.poster-info-box {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.poster-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.poster-name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.poster-desc {
  font-size: 11px;
  color: #64748b;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.poster-meta-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}
.meta-tag {
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 3px;
  line-height: 14px;
  font-family: monospace;
}
.meta-tag.resolution {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}
.meta-tag.version {
  background: rgba(19, 194, 194, 0.1);
  color: #08979c;
  border: 1px solid rgba(19, 194, 194, 0.25);
}
.meta-time {
  font-size: 10px;
  color: #94a3b8;
  margin-left: auto;
}

.poster-footer-actions {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #f1f5f9;
  padding-top: 6px;
  margin-top: 6px;
}
.act-btn {
  padding: 0 4px;
  font-size: 12px;
}
.act-btn.design {
  color: #13c2c2;
  font-weight: 600;
}

.card-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 模版选择卡片 */
.template-select-section {
  background: #f8fafc;
  border-radius: 8px;
  padding: 12px 14px;
  margin-bottom: 16px;
  border: 1px solid #e2e8f0;
}
.tpl-section-title {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 10px;
}
.template-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  max-height: 240px;
  overflow-y: auto;
  padding-right: 4px;
}
.tpl-card {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}
.tpl-card:hover {
  border-color: #93c5fd;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
}
.tpl-card.active {
  border-color: #1890ff;
  background: #f0f7ff;
  box-shadow: 0 0 0 1px #1890ff;
}
.tpl-icon {
  font-size: 24px;
  line-height: 1;
  flex-shrink: 0;
  margin-top: 2px;
}
.tpl-info {
  flex: 1;
  min-width: 0;
}
.tpl-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 2px;
}
.tpl-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tpl-tag {
  font-size: 10px;
  border: 1px solid;
  border-radius: 3px;
  padding: 0 4px;
  line-height: 14px;
  flex-shrink: 0;
}
.tpl-desc {
  font-size: 11px;
  color: #64748b;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 网格排版骨架卡片 */
.layout-preset-section {
  border-top: 1px dashed #cbd5e1;
  padding-top: 10px;
}
.layout-preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  max-height: 220px;
  overflow-y: auto;
  padding-right: 4px;
}
.preset-card {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px 10px;
  cursor: pointer;
  transition: all 0.2s;
}
.preset-card:hover {
  border-color: #38bdf8;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
.preset-card.active {
  border-color: #0284c7;
  background: #f0f9ff;
  box-shadow: 0 0 0 1px #0284c7;
}
.preset-top {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 3px;
}
.preset-icon {
  font-size: 16px;
  line-height: 1;
}
.preset-name {
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.preset-tag {
  font-size: 10px;
  background: rgba(2, 132, 199, 0.1);
  color: #0284c7;
  border-radius: 3px;
  padding: 0 4px;
  line-height: 14px;
  font-weight: 500;
}
.preset-desc {
  font-size: 11px;
  color: #64748b;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
