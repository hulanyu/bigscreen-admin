<template>
  <div
    class="playlist-player-wrapper"
    @mousemove="onUserActivity"
    @click="onUserActivity"
  >
    <!-- 大屏自适应等比缩放容器 -->
    <ScaleBox :width="currentScreen?.width || 1920" :height="currentScreen?.height || 1080">
      <div
        class="screen-render-body"
        :style="{ backgroundColor: currentScreen?.bgColor || '#0a1a2e' }"
      >
        <!-- 科技风大屏标题栏 -->
        <ScreenHeader
          :title="currentScreen?.name || '多屏智能轮播态势总览'"
          :sub-title="`[轮播模式 ${currentIndex + 1}/${screens.length}]`"
          :show-back-btn="false"
        />

        <!-- 七插槽大屏内容渲染区（带切屏平滑动效） -->
        <Transition name="screen-fade" mode="out-in">
          <ScreenSevenSlots
            :key="currentScreen?.id || currentIndex"
            :layout="currentScreenLayout"
          />
        </Transition>
      </div>
    </ScaleBox>

    <!-- 隐形智能悬浮控制底座 (鼠标静止3秒自动隐匿) -->
    <Transition name="dock-fade">
      <div v-show="showControls" class="playlist-floating-dock">
        <!-- 左侧：大屏选择与轮播状态 -->
        <div class="dock-left">
          <div class="playlist-badge">
            <span class="pulse-indicator" :class="{ paused: !isPlaying }"></span>
            <span>{{ isPlaying ? '自动轮播中' : '已暂停' }}</span>
          </div>

          <select
            v-model="currentIndex"
            class="screen-select"
            @change="resetTimer"
          >
            <option v-for="(sc, idx) in screens" :key="sc.id || idx" :value="idx">
              [{{ idx + 1 }}/{{ screens.length }}] {{ sc.name }}
            </option>
          </select>
        </div>

        <!-- 中间：控制按键组与倒计时环 -->
        <div class="dock-center">
          <button class="dock-btn" @click="prevScreen" title="上一屏 (←)">
            ◀
          </button>

          <!-- 播放/暂停 + 环形倒计时 -->
          <div class="play-pause-combo" @click="togglePlay" title="播放/暂停 (Space)">
            <svg class="progress-ring" width="38" height="38">
              <circle
                class="progress-ring-bg"
                stroke="rgba(0, 240, 255, 0.2)"
                stroke-width="3"
                fill="transparent"
                r="16"
                cx="19"
                cy="19"
              />
              <circle
                class="progress-ring-circle"
                stroke="#00f0ff"
                stroke-width="3"
                fill="transparent"
                r="16"
                cx="19"
                cy="19"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="progressOffset"
              />
            </svg>
            <span class="play-icon">{{ isPlaying ? '⏸' : '▶' }}</span>
          </div>

          <button class="dock-btn" @click="nextScreen" title="下一屏 (→)">
            ▶
          </button>

          <!-- 切换间隔调节 -->
          <div class="interval-selector">
            <span class="interval-lbl">切屏:</span>
            <button
              v-for="sec in [10, 15, 30, 60]"
              :key="sec"
              :class="['speed-pill', { active: intervalSeconds === sec }]"
              @click="setIntervalSpeed(sec)"
            >
              {{ sec }}s
            </button>
          </div>
        </div>

        <!-- 右侧：全屏与返回后台 -->
        <div class="dock-right">
          <button class="action-btn" @click="toggleFullScreen" title="全屏 (F)">
            ⛶ 全屏
          </button>
          <button class="action-btn danger" @click="exitPlaylist" title="退出轮播 (ESC)">
            ✕ 退出
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ScaleBox from '@/components/screen/ScaleBox.vue'
import ScreenHeader from '@/components/screen/ScreenHeader.vue'
import ScreenSevenSlots from '@/components/screen/ScreenSevenSlots.vue'
import { getDefaultSevenSlots, getEmptySevenSlots } from '@/components/screen/widgets'
import { getScreenList, getScreenDetail } from '@/api/screen'
import type { ScreenPage, SlotPosition, SlotConfig } from '@/types/screen'

const route = useRoute()
const router = useRouter()

// 预设的多屏备用展示数据
const mockScreens: ScreenPage[] = [
  {
    id: 1,
    name: '智慧全域空间态势感知中心',
    status: 'published',
    width: 1920,
    height: 1080,
    bgColor: '#08162f',
    version: 1,
    layout: getDefaultSevenSlots(),
  },
  {
    id: 2,
    name: '网络安全与实时流量监控大屏',
    status: 'published',
    width: 1920,
    height: 1080,
    bgColor: '#061124',
    version: 2,
    layout: {
      ...getDefaultSevenSlots(),
      center: {
        component: 'TrendLineChart',
        props: { title: '全网24小时高并发流控' },
        dataSource: { type: 'static' },
      },
      rightTop: {
        component: 'VideoMonitor',
        props: { title: '网络核心机房球机' },
        dataSource: { type: 'static' },
      },
    },
  },
  {
    id: 3,
    name: '园区能耗与环境微生态大屏',
    status: 'published',
    width: 1920,
    height: 1080,
    bgColor: '#051b2c',
    version: 1,
    layout: {
      ...getDefaultSevenSlots(),
      center: {
        component: 'WeatherEnvCard',
        props: { title: '园区全域微环境感知' },
        dataSource: { type: 'static' },
      },
      rightBottom: {
        component: 'GaugeDashboard',
        props: { title: '综合算力负荷' },
        dataSource: { type: 'static' },
      },
    },
  },
]

const screens = ref<ScreenPage[]>([])
const currentIndex = ref(0)
const isPlaying = ref(true)
const intervalSeconds = ref(15)
const remainingTime = ref(15)
const showControls = ref(true)

let tickerTimer: number | null = null
let idleTimer: number | null = null

const currentScreen = computed(() => {
  if (!screens.value.length) return mockScreens[0]
  return screens.value[currentIndex.value] || screens.value[0]
})

const currentScreenLayout = computed<Record<SlotPosition, SlotConfig | null>>(() => {
  const cur = currentScreen.value
  if (!cur || !cur.layout) return getEmptySevenSlots()
  if (typeof cur.layout === 'string') {
    try {
      return JSON.parse(cur.layout)
    } catch {
      return getEmptySevenSlots()
    }
  }
  return cur.layout
})

// 环形倒计时进度计算
const radius = 16
const circumference = 2 * Math.PI * radius
const progressOffset = computed(() => {
  const ratio = (intervalSeconds.value - remainingTime.value) / intervalSeconds.value
  return circumference * (1 - ratio)
})

function onUserActivity() {
  showControls.value = true
  if (idleTimer) clearTimeout(idleTimer)
  idleTimer = window.setTimeout(() => {
    showControls.value = false
  }, 3500)
}

function nextScreen() {
  currentIndex.value = (currentIndex.value + 1) % screens.value.length
  resetTimer()
}

function prevScreen() {
  currentIndex.value =
    (currentIndex.value - 1 + screens.value.length) % screens.value.length
  resetTimer()
}

function togglePlay() {
  isPlaying.value = !isPlaying.value
}

function resetTimer() {
  remainingTime.value = intervalSeconds.value
}

function setIntervalSpeed(sec: number) {
  intervalSeconds.value = sec
  remainingTime.value = sec
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function exitPlaylist() {
  router.push('/screen')
}

// 键盘快捷键监听
function handleKeyDown(e: KeyboardEvent) {
  if (e.code === 'Space') {
    e.preventDefault()
    togglePlay()
  } else if (e.code === 'ArrowRight') {
    nextScreen()
  } else if (e.code === 'ArrowLeft') {
    prevScreen()
  } else if (e.key === 'f' || e.key === 'F') {
    toggleFullScreen()
  }
}

// 加载大屏数据
async function loadScreens() {
  const idsParam = route.query.ids as string
  if (idsParam) {
    const idArr = idsParam.split(',').map((id) => Number(id.trim())).filter(Boolean)
    if (idArr.length) {
      const fetched: ScreenPage[] = []
      for (const id of idArr) {
        try {
          const detail = await getScreenDetail(id)
          if (detail) fetched.push(detail)
        } catch {
          // fallback
        }
      }
      if (fetched.length) {
        screens.value = fetched
        return
      }
    }
  }

  // 默认尝试拉取后端列表
  try {
    const res = await getScreenList({ pageNum: 1, pageSize: 10 })
    if (res.records && res.records.length > 0) {
      screens.value = res.records
      return
    }
  } catch {
    // fallback to mock
  }

  screens.value = mockScreens
}

onMounted(async () => {
  await loadScreens()
  window.addEventListener('keydown', handleKeyDown)
  onUserActivity()

  // 1秒轮询心跳
  tickerTimer = window.setInterval(() => {
    if (!isPlaying.value) return
    if (remainingTime.value > 1) {
      remainingTime.value -= 1
    } else {
      nextScreen()
    }
  }, 1000)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  if (tickerTimer) clearInterval(tickerTimer)
  if (idleTimer) clearTimeout(idleTimer)
})
</script>

<style scoped>
.playlist-player-wrapper {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: #020813;
  overflow: hidden;
  user-select: none;
}

.screen-render-body {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

/* 切屏平滑过渡 */
.screen-fade-enter-active,
.screen-fade-leave-active {
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.screen-fade-enter-from {
  opacity: 0;
  transform: scale(0.98);
}
.screen-fade-leave-to {
  opacity: 0;
  transform: scale(1.02);
}

/* 隐形悬浮控制底座 */
.playlist-floating-dock {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  height: 52px;
  background: rgba(4, 16, 38, 0.92);
  border: 1px solid rgba(0, 240, 255, 0.35);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 240, 255, 0.2);
  border-radius: 26px;
  backdrop-filter: blur(12px);
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  z-index: 9999;
}

.dock-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.playlist-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #00f0ff;
}

.pulse-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #52c41a;
  box-shadow: 0 0 8px #52c41a;
}
.pulse-indicator.paused {
  background: #faad14;
  box-shadow: 0 0 8px #faad14;
}

.screen-select {
  background: rgba(0, 20, 50, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #fff;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 4px;
  outline: none;
}

.dock-center {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dock-btn {
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #00f0ff;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.dock-btn:hover {
  background: #00f0ff;
  color: #000;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.play-pause-combo {
  position: relative;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.progress-ring {
  position: absolute;
  top: 0;
  left: 0;
  transform: rotate(-90deg);
}
.progress-ring-circle {
  transition: stroke-dashoffset 0.3s;
}
.play-icon {
  font-size: 13px;
  color: #00f0ff;
}

.interval-selector {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  border-left: 1px solid rgba(255, 255, 255, 0.15);
  padding-left: 10px;
}
.interval-lbl {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
}
.speed-pill {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 10px;
  cursor: pointer;
}
.speed-pill.active {
  background: #00f0ff;
  color: #000;
  font-weight: bold;
}

.dock-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #00f0ff;
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}
.action-btn:hover {
  background: #00f0ff;
  color: #000;
}
.action-btn.danger {
  border-color: rgba(255, 77, 79, 0.4);
  color: #ff7875;
}
.action-btn.danger:hover {
  background: #ff4d4f;
  color: #fff;
}

/* 控制底座显隐动效 */
.dock-fade-enter-active,
.dock-fade-leave-active {
  transition: all 0.3s ease;
}
.dock-fade-enter-from,
.dock-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 20px);
}
</style>
