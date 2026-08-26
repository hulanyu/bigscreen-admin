<template>
  <div
    :class="['screen-view-page', { 'emergency-active': emergencyAlertActive }]"
    @mousemove="onUserActivity"
    @click="onUserActivity"
  >
    <!-- 顶部紧急告警滚动跑马灯 -->
    <div v-if="emergencyAlertActive" class="emergency-alert-ticker">
      <div class="alert-tag">⚠️ 紧急突发告警</div>
      <div class="ticker-content">
        <marquee behavior="scroll" direction="left" scrollamount="6">
          {{ emergencyAlertMessage }}
        </marquee>
      </div>
      <button class="alert-dismiss-btn" @click="emergencyAlertActive = false">消警 ✕</button>
    </div>

    <!-- 加载中遮罩 -->
    <div v-if="loading" class="screen-loading">
      <div class="glow-spinner"></div>
      <p class="loading-tip">正在初始化大屏渲染引擎...</p>
    </div>

    <!-- 大屏自适应主容器 -->
    <ScaleBox
      v-else
      :key="renderKey"
      :width="screenData?.width || 1920"
      :height="screenData?.height || 1080"
      :bg-color="screenData?.bgColor || '#0a1a2e'"
    >
      <!-- 大屏科技风顶部标题栏 -->
      <ScreenHeader
        :title="screenData?.name || '智慧数字孪生大屏态势感知平台'"
        :sub-title="screenData?.description"
      />

      <!-- 七插槽核心布局渲染器 -->
      <ScreenSevenSlots :layout="parsedLayout" />
    </ScaleBox>

    <!-- 底部隐形展台控制底座 (鼠标移动时唤起，静止3.5秒自动隐匿) -->
    <Transition name="dock-slide">
      <div v-show="showDock" class="presentation-floating-dock">
        <div class="dock-section left">
          <div class="status-chip">
            <span class="pulse-circle"></span>
            <span>投屏展示模式</span>
          </div>
          <span class="refresh-countdown">
            {{ autoRefreshEnabled ? `⏱ ${countdown}s 自动刷新` : '已暂停自动刷新' }}
          </span>
        </div>

        <div class="dock-section center">
          <button class="control-action-btn" @click="handleManualRefresh" title="重新获取数据">
            🔄 强制刷新
          </button>
          <button
            :class="['control-action-btn', { active: autoRefreshEnabled }]"
            @click="autoRefreshEnabled = !autoRefreshEnabled"
            title="切换定时自动刷新"
          >
            ⏱ {{ autoRefreshEnabled ? '暂停刷新' : '自动刷新' }}
          </button>
          <button
            :class="['control-action-btn danger', { active: emergencyAlertActive }]"
            @click="toggleEmergencyAlert"
            title="模拟突发告警广播"
          >
            🚨 {{ emergencyAlertActive ? '解除告警' : '模拟告警' }}
          </button>
          <button class="control-action-btn" @click="openShareModal" title="获取专属投屏地址">
            🔗 投屏分享
          </button>
          <button class="control-action-btn" @click="goToPlaylist" title="进入多大屏自动轮播">
            📺 多屏轮播
          </button>
        </div>

        <div class="dock-section right">
          <button class="control-action-btn primary" @click="toggleFullScreen" title="全屏投屏 (F)">
            ⛶ 全屏
          </button>
          <button class="control-action-btn" @click="handleBack" title="返回大屏管理列表">
            ✕ 退出
          </button>
        </div>
      </div>
    </Transition>

    <!-- 投屏直链与二维码分享弹窗 -->
    <a-modal
      v-model:open="shareModalVisible"
      :title="null"
      :footer="null"
      :width="480"
      wrap-class-name="cyber-share-modal"
    >
      <div class="share-modal-body">
        <div class="share-title">
          <span>📡 大屏专属投屏直链分享</span>
        </div>
        <div class="share-tip">可将该链接直接输入到拼接屏电脑、电视机浏览器或嵌入第三方系统：</div>

        <div class="share-url-box">
          <input :value="currentShareUrl" readonly class="share-input" />
          <button class="copy-url-btn" @click="copyShareUrl">
            {{ shareCopied ? '已复制 ✓' : '复制链接' }}
          </button>
        </div>

        <div class="qr-preview-area">
          <div class="qr-mock-box">
            <span class="qr-icon">📱</span>
            <span class="qr-text">移动端扫码极速投屏控制</span>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import type { ScreenPage, SlotPosition, SlotConfig } from '@/types/screen'
import { getScreenDetail } from '@/api/screen'
import ScaleBox from '@/components/screen/ScaleBox.vue'
import ScreenHeader from '@/components/screen/ScreenHeader.vue'
import ScreenSevenSlots from '@/components/screen/ScreenSevenSlots.vue'
import { getDefaultSevenSlots, getEmptySevenSlots } from '@/components/screen/widgets'

import { normalizeLayout } from '@/components/screen/layouts/layoutPresets'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const screenData = ref<ScreenPage | null>(null)
const renderKey = ref(1)

// 展台控制 Dock 状态
const showDock = ref(true)
let dockIdleTimer: number | null = null
let refreshIntervalTimer: number | null = null

// 自动刷新倒计时
const autoRefreshEnabled = ref(true)
const refreshIntervalSec = 30
const countdown = ref(refreshIntervalSec)

// 紧急告警
const emergencyAlertActive = ref(false)
const emergencyAlertMessage = ref(
  '⚠️ [重大告警] 2号IDC数据中心动力母线温度达 88.6°C (超限阈值 85°C)，已自动下发降载控温策略，请当值运维人员紧急排查！'
)

// 分享弹窗
const shareModalVisible = ref(false)
const shareCopied = ref(false)
const currentShareUrl = computed(() => window.location.href)

const parsedLayout = computed(() => {
  return normalizeLayout(screenData.value?.layout)
})

function onUserActivity() {
  showDock.value = true
  if (dockIdleTimer) clearTimeout(dockIdleTimer)
  dockIdleTimer = window.setTimeout(() => {
    showDock.value = false
  }, 3500)
}

function handleManualRefresh() {
  renderKey.value += 1
  countdown.value = refreshIntervalSec
  message.success('已强制刷新全屏物料与实时数据')
}

function toggleEmergencyAlert() {
  emergencyAlertActive.value = !emergencyAlertActive.value
}

function openShareModal() {
  shareModalVisible.value = true
}

async function copyShareUrl() {
  try {
    await navigator.clipboard.writeText(currentShareUrl.value)
    shareCopied.value = true
    message.success('专属投屏直链已复制到剪贴板！')
    setTimeout(() => {
      shareCopied.value = false
    }, 2500)
  } catch {
    message.info(currentShareUrl.value)
  }
}

function goToPlaylist() {
  router.push('/screen/playlist')
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleBack() {
  router.push('/screen')
}

import { industryTemplates } from '@/components/screen/templates/industryTemplates'

async function fetchScreen() {
  const idStr = route.params.id as string
  const demoTemplate =
    industryTemplates.find((t) => t.id === 'city-emergency-command') ||
    industryTemplates[0]

  if (!idStr || idStr === 'demo') {
    screenData.value = {
      name: demoTemplate ? demoTemplate.name : '智慧城市融合应急指挥调度中心',
      status: 'published',
      width: demoTemplate?.width || 1920,
      height: demoTemplate?.height || 1080,
      bgColor: demoTemplate?.bgColor || '#061329',
      layout: demoTemplate ? demoTemplate.layout : getDefaultSevenSlots(),
      version: 1,
    }
    loading.value = false
    return
  }

  loading.value = true
  try {
    const res = await getScreenDetail(Number(idStr))
    screenData.value = res
  } catch {
    // 若指定 ID 大屏不存在，自动无缝降级并展示全功能演示模版
    screenData.value = {
      name: demoTemplate ? demoTemplate.name : '智慧城市融合应急指挥调度中心',
      status: 'published',
      width: demoTemplate?.width || 1920,
      height: demoTemplate?.height || 1080,
      bgColor: demoTemplate?.bgColor || '#061329',
      layout: demoTemplate ? demoTemplate.layout : getDefaultSevenSlots(),
      version: 1,
    }
    message.info('未找到指定大屏记录，已为您自动加载全功能演示大屏')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchScreen()
  onUserActivity()

  // 1秒自动刷新心跳
  refreshIntervalTimer = window.setInterval(() => {
    if (!autoRefreshEnabled.value) return
    if (countdown.value > 1) {
      countdown.value -= 1
    } else {
      renderKey.value += 1
      countdown.value = refreshIntervalSec
    }
  }, 1000)
})

onUnmounted(() => {
  if (dockIdleTimer) clearTimeout(dockIdleTimer)
  if (refreshIntervalTimer) clearInterval(refreshIntervalTimer)
})
</script>

<style scoped>
.screen-view-page {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: #0a1a2e;
  overflow: hidden;
  z-index: 999;
  user-select: none;
  transition: box-shadow 0.3s;
}

/* 红色紧急告警全屏呼吸霓虹边框 */
.screen-view-page.emergency-active {
  box-shadow: inset 0 0 45px #ff4d4f;
  animation: pulse-red-border 1.5s infinite;
}

@keyframes pulse-red-border {
  0%, 100% {
    box-shadow: inset 0 0 35px rgba(255, 77, 79, 0.6);
  }
  50% {
    box-shadow: inset 0 0 70px rgba(255, 77, 79, 1);
  }
}

/* 顶部紧急告警滚动跑马灯 */
.emergency-alert-ticker {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 36px;
  background: rgba(255, 77, 79, 0.95);
  color: #fff;
  z-index: 10000;
  display: flex;
  align-items: center;
  padding: 0 16px;
  box-sizing: border-box;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(255, 77, 79, 0.5);
}

.alert-tag {
  background: #000;
  color: #ff4d4f;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  margin-right: 12px;
  flex-shrink: 0;
}

.ticker-content {
  flex: 1;
  overflow: hidden;
}

.alert-dismiss-btn {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 3px;
  margin-left: 14px;
  cursor: pointer;
  flex-shrink: 0;
}
.alert-dismiss-btn:hover {
  background: #000;
}

/* 加载动画 */
.screen-loading {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background-color: #0a1a2e;
  color: #00f0ff;
}

.glow-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(0, 240, 255, 0.15);
  border-top-color: #00f0ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.4);
}

.loading-tip {
  font-size: 14px;
  letter-spacing: 1px;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.6);
}

/* 隐形展台浮动控制底座 */
.presentation-floating-dock {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  height: 46px;
  background: rgba(5, 18, 42, 0.94);
  border: 1px solid rgba(0, 240, 255, 0.35);
  border-radius: 23px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.75), 0 0 20px rgba(0, 240, 255, 0.2);
  backdrop-filter: blur(12px);
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  z-index: 9999;
}

.dock-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #00f0ff;
  font-weight: 600;
}

.pulse-circle {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #52c41a;
  box-shadow: 0 0 6px #52c41a;
}

.refresh-countdown {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
}

.control-action-btn {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  color: rgba(255, 255, 255, 0.85);
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}
.control-action-btn:hover {
  background: rgba(0, 240, 255, 0.25);
  color: #00f0ff;
}
.control-action-btn.active {
  background: rgba(0, 240, 255, 0.3);
  border-color: #00f0ff;
  color: #00f0ff;
}
.control-action-btn.primary {
  background: linear-gradient(135deg, #00f0ff 0%, #0072ff 100%);
  border: none;
  color: #000;
  font-weight: 600;
}
.control-action-btn.danger {
  border-color: rgba(255, 77, 79, 0.4);
  color: #ff7875;
}
.control-action-btn.danger.active {
  background: #ff4d4f;
  color: #fff;
  box-shadow: 0 0 10px rgba(255, 77, 79, 0.6);
}

.dock-slide-enter-active,
.dock-slide-leave-active {
  transition: all 0.3s ease;
}
.dock-slide-enter-from,
.dock-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, 20px);
}

/* 分享弹窗样式 */
.share-modal-body {
  background: #091629;
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  padding: 20px;
  color: #fff;
}
.share-title {
  font-size: 15px;
  font-weight: 700;
  color: #00f0ff;
  margin-bottom: 8px;
}
.share-tip {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 14px;
}
.share-url-box {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.share-input {
  flex: 1;
  background: rgba(0, 10, 30, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #00f0ff;
  font-size: 11px;
  font-family: monospace;
  padding: 6px 10px;
  border-radius: 4px;
  outline: none;
}
.copy-url-btn {
  background: #00f0ff;
  border: none;
  color: #000;
  font-weight: 600;
  font-size: 12px;
  padding: 0 12px;
  border-radius: 4px;
  cursor: pointer;
}
.qr-preview-area {
  display: flex;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 240, 255, 0.03);
  border: 1px dashed rgba(0, 240, 255, 0.2);
  border-radius: 6px;
}
.qr-mock-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
.qr-icon {
  font-size: 32px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
