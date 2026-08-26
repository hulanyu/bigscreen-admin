<template>
  <div class="screen-list">
    <!-- 搜索栏与批量控制 -->
    <div class="search-bar">
      <a-space>
        <a-input
          v-model:value="query.name"
          placeholder="搜索大屏名称"
          allow-clear
          style="width: 220px"
          @pressEnter="handleSearch"
        />
        <a-select
          v-model:value="query.status"
          placeholder="状态筛选"
          allow-clear
          style="width: 140px"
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
      </a-space>
      <a-space>
        <a-button
          type="dashed"
          :disabled="selectedKeys.length === 0"
          @click="handleBatchPlaylist"
          style="color: #13c2c2; border-color: #13c2c2"
        >
          <template #icon><PlayCircleOutlined /></template>
          批量轮播投屏 ({{ selectedKeys.length }})
        </a-button>
        <a-button @click="handlePreviewDemo">
          <template #icon><EyeOutlined /></template>
          大屏投屏Demo
        </a-button>
        <a-button type="primary" @click="handleCreate">
          <template #icon><PlusOutlined /></template>
          新建大屏
        </a-button>
      </a-space>
    </div>

    <!-- 表格 (带行选择支持批量轮播) -->
    <a-table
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
            <a @click="handlePreview(record)" class="action-link preview">投屏预览</a>
            <a-divider type="vertical" style="margin: 0 4px" />
            <a-dropdown :trigger="['click']">
              <a class="action-link more" @click.prevent>
                更多 <DownOutlined style="font-size: 10px; margin-left: 2px" />
              </a>
              <template #overlay>
                <a-menu>
                  <a-menu-item key="copy" @click="handleCopyScreenUrl(record)">
                    <span style="color: #722ed1">🔗 复制直链</span>
                  </a-menu-item>
                  <a-menu-item key="edit" @click="handleEdit(record)">
                    <span>✏️ 编辑信息</span>
                  </a-menu-item>
                  <a-menu-item key="clone" @click="handleDuplicate(record)">
                    <span style="color: #fa8c16">📋 克隆副本</span>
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
      :title="isEdit ? '编辑大屏' : '新建大屏（支持选择行业预设模版）'"
      :confirm-loading="modalLoading"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
      width="680px"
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

          <!-- 4 套行业模版 -->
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

    <!-- 正式发布与版本管理弹窗 -->
    <ScreenPublishModal
      v-if="currentPublishRecord"
      v-model:visible="publishModalVisible"
      :screen-id="currentPublishRecord.id!"
      :screen-name="currentPublishRecord.name"
      :current-version="currentPublishRecord.version"
      @success="onPublishSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  SearchOutlined,
  PlusOutlined,
  EyeOutlined,
  PlayCircleOutlined,
  DownOutlined,
} from '@ant-design/icons-vue'
import type { ScreenPage, ScreenStatus, PageResult } from '@/types/screen'
import {
  getScreenList,
  createScreen,
  updateScreen,
  deleteScreen,
  publishScreen,
  offlineScreen,
} from '@/api/screen'
import { formatDateTime } from '@/utils/format'
import ScreenPublishModal from '@/components/screen/ScreenPublishModal.vue'
import { industryTemplates, getTemplateById } from '@/components/screen/templates/industryTemplates'
import { layoutPresets, getEmptyLayout } from '@/components/screen/layouts/layoutPresets'
import type { LayoutType } from '@/types/screen'

const router = useRouter()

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
  { title: '操作', key: 'action', width: 210, fixed: 'right' as const },
]

// --- 查询与多选 ---
const query = reactive({
  name: '',
  status: undefined as ScreenStatus | undefined,
  pageNum: 1,
  pageSize: 10,
})
const tableData = ref<ScreenPage[]>([])
const loading = ref(false)
const selectedKeys = ref<number[]>([])

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 个大屏`,
})

function onSelectChange(keys: any[]) {
  selectedKeys.value = keys
}

function handleBatchPlaylist() {
  if (!selectedKeys.value.length) {
    message.warning('请先勾选需要轮播展示的大屏')
    return
  }
  const ids = selectedKeys.value.join(',')
  window.open(`/screen/playlist?ids=${ids}&interval=15`, '_blank')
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

// --- 设计 / 预览 / 复制链接 ---
function handleDesign(record: ScreenPage) {
  router.push(`/screen/designer/${record.id}`)
}

function handlePreview(record: ScreenPage) {
  window.open(`/screen/view/${record.id}`, '_blank')
}

function handlePreviewDemo() {
  window.open('/screen/view/demo', '_blank')
}

async function handleCopyScreenUrl(record: ScreenPage) {
  const url = `${window.location.origin}/screen/view/${record.id}`
  try {
    await navigator.clipboard.writeText(url)
    message.success(`已复制 [${record.name}] 专属投屏直链！`)
  } catch {
    message.info(url)
  }
}

// --- 克隆/复制大屏 ---
async function handleDuplicate(record: ScreenPage) {
  try {
    const payload: Partial<ScreenPage> = {
      name: `${record.name} - 副本`,
      description: record.description ? `${record.description} (克隆副本)` : undefined,
      width: record.width,
      height: record.height,
      bgColor: record.bgColor,
      layout: record.layout,
      status: 'draft',
      version: 1,
    }
    await createScreen(payload)
    message.success(`已成功复制并创建 [${payload.name}]`)
    fetchData()
  } catch {
    // 错误已在拦截器处理
  }
}

// --- 发布与版本管理 ---
const publishModalVisible = ref(false)
const currentPublishRecord = ref<ScreenPage | null>(null)

function openPublishModal(record: ScreenPage) {
  currentPublishRecord.value = record
  publishModalVisible.value = true
}

async function onPublishSuccess() {
  if (!currentPublishRecord.value) return
  await publishScreen(currentPublishRecord.value.id!)
  message.success(`大屏 [${currentPublishRecord.value.name}] 已成功发布！`)
  publishModalVisible.value = false
  fetchData()
}

async function handleOffline(record: ScreenPage) {
  await offlineScreen(record.id!)
  message.success('大屏已下线')
  fetchData()
}

async function handleDelete(record: ScreenPage) {
  await deleteScreen(record.id!)
  message.success('大屏已删除')
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.screen-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-cell {
  white-space: nowrap;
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
.action-link.preview:hover {
  color: #40a9ff;
}
.action-link.more {
  color: #1890ff;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
}
.action-link.more:hover {
  color: #40a9ff;
}

/* 行业模版选择卡片 */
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
