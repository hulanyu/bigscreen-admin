<template>
  <header class="screen-header">
    <!-- 左侧区域：返回与核心中枢运行状态 -->
    <div class="header-left">
      <button class="back-btn" @click="handleBack" title="返回管理后台">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
        </svg>
        <span>返回后台</span>
      </button>

      <!-- 政务融合中枢运行状态群 -->
      <div class="hub-status-group">
        <div class="hub-item online" title="蓉政通在线">
          <span class="hub-dot"></span>
          <span class="hub-name">蓉政通</span>
        </div>
        <div class="hub-item online" title="融合通信在线">
          <span class="hub-dot"></span>
          <span class="hub-name">融合通信</span>
        </div>
        <div class="hub-item online" title="视频中枢在线">
          <span class="hub-dot"></span>
          <span class="hub-name">视频中枢</span>
        </div>
        <div class="hub-item online" title="数据中枢在线">
          <span class="hub-dot"></span>
          <span class="hub-name">数据中枢</span>
        </div>
        <div class="hub-item online" title="网络运行正常">
          <span class="hub-dot"></span>
          <span class="hub-name">专网</span>
        </div>
      </div>
    </div>

    <!-- 中间区域：大屏科技感主标题与流光边框 -->
    <div class="header-center">
      <div class="title-decoration-left"></div>
      <h1 class="main-title">{{ title || '智慧数字孪生大屏态势感知平台' }}</h1>
      <div class="title-decoration-right"></div>
      <div class="sub-glow-line"></div>
    </div>

    <!-- 右侧区域：气象速览、实时时钟与全屏控制 -->
    <div class="header-right">
      <div class="weather-tag">
        <span class="w-icon">🌧️</span>
        <span class="w-text">中雨 24℃</span>
      </div>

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
  gap: 14px;
  width: 28%;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.35);
  color: #00e5ff;
  font-size: 12px;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.25s;
  backdrop-filter: blur(4px);
  flex-shrink: 0;
}
.back-btn:hover {
  background: rgba(0, 229, 255, 0.2);
  border-color: #00f0ff;
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.4);
  transform: translateY(-1px);
}

.hub-status-group {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 20px;
  padding: 4px 10px;
}

.hub-item {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: default;
}

.hub-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #52c41a;
  box-shadow: 0 0 6px #52c41a;
}

.hub-name {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  white-space: nowrap;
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
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 2px;
  background: linear-gradient(180deg, #ffffff 10%, #76d7ea 70%, #00f0ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 20px rgba(0, 240, 255, 0.4);
  white-space: nowrap;
}

.title-decoration-left,
.title-decoration-right {
  width: 80px;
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

/* 右侧时钟与气象 */
.header-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  width: 28%;
}

.weather-tag {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(0, 240, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.2);
  border-radius: 4px;
  padding: 3px 8px;
  font-size: 12px;
  color: #00f0ff;
  white-space: nowrap;
}

.live-clock {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
}
.live-clock .date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
.live-clock .time {
  font-size: 16px;
  font-weight: 700;
  color: #00f0ff;
  letter-spacing: 1px;
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.5);
}
.live-clock .week {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
}

.fullscreen-btn {
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.35);
  color: #00e5ff;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.25s;
  flex-shrink: 0;
}
.fullscreen-btn:hover {
  background: rgba(0, 229, 255, 0.25);
  border-color: #00f0ff;
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.5);
}
</style>
