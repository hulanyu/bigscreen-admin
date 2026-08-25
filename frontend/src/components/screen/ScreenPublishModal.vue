<template>
  <a-modal
    :open="visible"
    :title="null"
    :footer="null"
    :width="540"
    wrap-class-name="cyber-publish-modal"
    @cancel="handleClose"
  >
    <div class="publish-modal-container">
      <!-- 弹窗标题栏 -->
      <div class="modal-header">
        <div class="header-icon">🚀</div>
        <div class="header-text">
          <div class="title">发布大屏到生产环境</div>
          <div class="subtitle">将当前大屏设计配置生成正式快照，并分配独立投屏展示链接</div>
        </div>
      </div>

      <!-- 版本变更指示卡 -->
      <div class="version-banner">
        <div class="ver-box current">
          <span class="ver-lbl">当前版本</span>
          <span class="ver-val">v{{ currentVersion || 1 }}.0</span>
        </div>
        <div class="ver-arrow">➔</div>
        <div class="ver-box target">
          <span class="ver-lbl">发布后新版本</span>
          <span class="ver-val">v{{ (currentVersion || 1) + 1 }}.0</span>
        </div>
      </div>

      <!-- 发布说明表单 -->
      <div class="form-section">
        <label class="section-label">版本更新说明 (Release Notes)</label>
        <a-textarea
          v-model:value="releaseNotes"
          :rows="3"
          placeholder="例如：优化了中间空间态势地图飞线流畅度，更新了视频监控流通道..."
          class="custom-textarea"
        />
      </div>

      <!-- 独立投屏访问地址预览 -->
      <div class="url-preview-section">
        <label class="section-label">专属投屏展示直链 (生产只读)</label>
        <div class="url-copy-box">
          <span class="url-text">{{ previewUrl }}</span>
          <a-button type="primary" size="small" class="copy-btn" @click="handleCopyUrl">
            {{ copied ? '已复制 ✓' : '复制链接' }}
          </a-button>
        </div>
      </div>

      <!-- 底部操作按钮 -->
      <div class="modal-footer">
        <a-button class="cancel-btn" @click="handleClose">取消</a-button>
        <a-button
          type="primary"
          class="confirm-publish-btn"
          :loading="submitting"
          @click="handleConfirmPublish"
        >
          确认并立即发布
        </a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'

const props = defineProps<{
  visible: boolean
  screenId: number
  screenName?: string
  currentVersion?: number
}>()

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
  (e: 'success'): void
}>()

const releaseNotes = ref('')
const submitting = ref(false)
const copied = ref(false)

const previewUrl = computed(() => {
  const origin = window.location.origin
  return `${origin}/screen/view/${props.screenId}`
})

function handleClose() {
  emit('update:visible', false)
}

async function handleCopyUrl() {
  try {
    await navigator.clipboard.writeText(previewUrl.value)
    copied.value = true
    message.success('专属投屏直链已成功复制到剪贴板！')
    setTimeout(() => {
      copied.value = false
    }, 2500)
  } catch {
    message.info(`投屏直链: ${previewUrl.value}`)
  }
}

async function handleConfirmPublish() {
  submitting.value = true
  try {
    // 触发父级确认发布
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.publish-modal-container {
  background: #091629;
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  padding: 24px;
  box-sizing: border-box;
  color: #fff;
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(0, 240, 255, 0.15);
}

.header-icon {
  font-size: 28px;
  width: 46px;
  height: 46px;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-text .title {
  font-size: 16px;
  font-weight: 700;
  color: #00f0ff;
  letter-spacing: 0.5px;
}

.header-text .subtitle {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 2px;
}

/* 版本变更卡片 */
.version-banner {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: rgba(0, 240, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.18);
  border-radius: 6px;
  padding: 12px 20px;
  margin-bottom: 18px;
}

.ver-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.ver-lbl {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
}
.ver-val {
  font-size: 16px;
  font-weight: bold;
  font-family: monospace;
}
.ver-box.current .ver-val {
  color: rgba(255, 255, 255, 0.7);
}
.ver-box.target .ver-val {
  color: #52c41a;
  text-shadow: 0 0 8px rgba(82, 196, 26, 0.5);
}
.ver-arrow {
  color: #00f0ff;
  font-size: 18px;
}

.section-label {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 6px;
}

.form-section {
  margin-bottom: 16px;
}

.custom-textarea {
  background: rgba(0, 20, 50, 0.6) !important;
  border: 1px solid rgba(0, 240, 255, 0.25) !important;
  color: #fff !important;
}

.url-preview-section {
  margin-bottom: 24px;
}

.url-copy-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(0, 10, 30, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  border-radius: 4px;
  padding: 6px 10px;
  gap: 10px;
}

.url-text {
  font-size: 11px;
  color: #00f0ff;
  font-family: monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy-btn {
  background: rgba(0, 240, 255, 0.2);
  border-color: #00f0ff;
  color: #00f0ff;
  flex-shrink: 0;
}
.copy-btn:hover {
  background: #00f0ff;
  color: #000;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
}
.confirm-publish-btn {
  background: linear-gradient(135deg, #52c41a 0%, #237804 100%);
  border: none;
  font-weight: 600;
  box-shadow: 0 0 12px rgba(82, 196, 26, 0.4);
}
.confirm-publish-btn:hover {
  background: linear-gradient(135deg, #73d13d 0%, #389e0d 100%);
}
</style>
