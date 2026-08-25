<template>
  <header class="screen-header">
    <!-- 左侧区域：返回与状态指示 -->
    <div class="header-left">
      <button class="back-btn" @click="handleBack" title="返回管理后台">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
        </svg>
        <span>返回后台</span>
      </button>
      <div class="status-indicator">
        <span class="pulse-dot"></span>
        <span class="status-text">系统运行正常</span>
      </div>
    </div>

    <!-- 中间区域：大屏科技感主标题与流光边框 -->
    <div class="header-center">
      <div class="title-decoration-left"></div>
      <h1 class="main-title">{{ title || '智慧数字孪生大屏态势感知平台' }}</h1>
      <div class="title-decoration-right"></div>
      <div class="sub-glow-line"></div>
    </div>

    <!-- 右侧区域：实时时钟与全屏控制 -->
    <div class="header-right">
      <div class="live-clock">
        <span class="date">{{ currentDate }}</span>
        <span class="time">{{ currentTime }}</span>
        <span class="week">{{ currentWeek }}</span>
      </div>
      <button class="fullscreen-btn" @click="toggleFullscreen" :title="isFullscreen ? '退出全屏' : '全屏显示'">
        <svg v-if="!isFullscreen" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-14v3h3v2h-5V5h2z"/>
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

defineProps<{
  title?: string
  subTitle?: string
}>()

const router = useRouter()
const currentDate = ref('')
const currentTime = ref('')
const currentWeek = ref('')
const isFullscreen = ref(false)

const weekMap = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
let timer: number | null = null

function updateTime() {
  const now = dayjs()
  currentDate.value = now.format('YYYY年MM月DD日')
  currentTime.value = now.format('HH:mm:ss')
  currentWeek.value = weekMap[now.day()]
}

function handleBack() {
  router.push('/screen')
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {})
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
  }
}

function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement
}

onMounted(() => {
  updateTime()
  timer = window.setInterval(updateTime, 1000)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<style scoped>
.screen-header {
  position: relative;
  width: 100%;
  height: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 28px;
  background: linear-gradient(180deg, rgba(8, 26, 56, 0.95) 0%, rgba(4, 15, 36, 0.4) 85%, transparent 100%);
  border-bottom: 1px solid rgba(0, 240, 255, 0.15);
  box-sizing: border-box;
  z-index: 10;
}

/* 左侧 */
.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 25%;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.35);
  color: #00e5ff;
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.25s;
  backdrop-filter: blur(4px);
}
.back-btn:hover {
  background: rgba(0, 229, 255, 0.2);
  border-color: #00f0ff;
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.4);
  transform: translateY(-1px);
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00ff88;
  box-shadow: 0 0 8px #00ff88;
  animation: pulse 1.8s infinite;
}
.status-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  letter-spacing: 0.5px;
}

@keyframes pulse {
  0% {
    transform: scale(0.9);
    box-shadow: 0 0 0 0 rgba(0, 255, 136, 0.7);
  }
  70% {
    transform: scale(1.1);
    box-shadow: 0 0 0 8px rgba(0, 255, 136, 0);
  }
  100% {
    transform: scale(0.9);
    box-shadow: 0 0 0 0 rgba(0, 255, 136, 0);
  }
}

/* 中间标题 */
.header-center {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
}

.main-title {
  margin: 0;
  padding: 0 24px;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 3px;
  background: linear-gradient(180deg, #ffffff 10%, #76d7ea 70%, #00f0ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 20px rgba(0, 240, 255, 0.4);
  white-space: nowrap;
}

.title-decoration-left,
.title-decoration-right {
  width: 90px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00f0ff);
}
.title-decoration-right {
  background: linear-gradient(90deg, #00f0ff, transparent);
}

.sub-glow-line {
  position: absolute;
  bottom: -16px;
  left: 50%;
  transform: translateX(-50%);
  width: 500px;
  height: 2px;
  background: radial-gradient(circle, #00f0ff 0%, rgba(0, 240, 255, 0.4) 60%, transparent 100%);
  box-shadow: 0 0 10px #00f0ff;
}

/* 右侧时钟 */
.header-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  width: 25%;
}

.live-clock {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  color: rgba(255, 255, 255, 0.85);
}
.live-clock .date {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}
.live-clock .time {
  font-size: 18px;
  font-weight: 700;
  color: #00f0ff;
  letter-spacing: 1px;
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.5);
}
.live-clock .week {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.fullscreen-btn {
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.35);
  color: #00e5ff;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.25s;
}
.fullscreen-btn:hover {
  background: rgba(0, 229, 255, 0.25);
  border-color: #00f0ff;
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.5);
}
</style>
