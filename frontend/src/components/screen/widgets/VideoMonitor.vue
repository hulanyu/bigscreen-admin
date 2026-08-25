<template>
  <div class="video-monitor-wrapper">
    <!-- 顶部监控控制条 -->
    <div class="video-header-controls">
      <div class="channel-selector">
        <span class="cam-icon">📹</span>
        <select v-model="selectedChannelId" class="cam-select">
          <option v-for="cam in channels" :key="cam.id" :value="cam.id">
            {{ cam.name }} - {{ cam.location }}
          </option>
        </select>
      </div>

      <div class="grid-mode-btns">
        <button
          :class="['mode-btn', { active: gridMode === 1 }]"
          @click="gridMode = 1"
          title="单画面全景模式"
        >
          单屏
        </button>
        <button
          :class="['mode-btn', { active: gridMode === 4 }]"
          @click="gridMode = 4"
          title="四路分屏监控模式"
        >
          四分屏
        </button>
      </div>
    </div>

    <!-- 视频展示区 -->
    <div :class="['video-screen-container', `grid-${gridMode}`]">
      <div
        v-for="(cam, idx) in activeCameras"
        :key="cam.id || idx"
        class="cam-view-cell"
        @click="onSelectCam(cam.id)"
      >
        <!-- 视频内容底层模拟/渲染 -->
        <div class="video-canvas-bg">
          <div class="grid-scanlines"></div>
          <div class="video-noise"></div>
          <!-- 模拟视频监控画面元素 -->
          <div class="sim-scene">
            <div class="scene-item car-box">
              <span class="ai-label">AI识别: 粤B·88921 (99.2%)</span>
            </div>
            <div class="scene-item person-box">
              <span class="ai-label">工作人员 [已授权]</span>
            </div>
          </div>
        </div>

        <!-- 科技 OSD 叠加信息 -->
        <div class="osd-layer">
          <div class="osd-top-left">
            <span class="rec-dot"></span>
            <span class="rec-text">REC</span>
            <span class="cam-code">{{ cam.id }}</span>
            <span class="cam-name">{{ cam.name }}</span>
          </div>

          <div class="osd-top-right">
            <span class="live-fps">{{ cam.fps || 30 }} FPS</span>
            <span class="live-res">{{ cam.resolution || '1080P' }}</span>
          </div>

          <!-- 中心准星标线 -->
          <div class="center-crosshair">
            <div class="cross-h"></div>
            <div class="cross-v"></div>
          </div>

          <div class="osd-bottom-left">
            <span class="location-tag">📍 {{ cam.location }}</span>
          </div>

          <div class="osd-bottom-right">
            <span class="time-stamp">{{ currentTimestamp }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部 PTZ 云台快捷控制栏 -->
    <div class="ptz-footer-bar">
      <div class="ptz-arrows">
        <button class="ptz-btn" @click="mockPtz('UP')" title="云台上仰">▲</button>
        <div class="ptz-middle-row">
          <button class="ptz-btn" @click="mockPtz('LEFT')" title="云台左转">◀</button>
          <span class="ptz-core-dot"></span>
          <button class="ptz-btn" @click="mockPtz('RIGHT')" title="云台右转">▶</button>
        </div>
        <button class="ptz-btn" @click="mockPtz('DOWN')" title="云台下俯">▼</button>
      </div>

      <div class="ptz-zoom">
        <button class="zoom-btn" @click="mockZoom('IN')">变倍 +</button>
        <button class="zoom-btn" @click="mockZoom('OUT')">变倍 -</button>
      </div>

      <div class="ptz-status-info">
        <span class="bitrate">码率: 4.8 Mbps</span>
        <span class="status-online">● 视频流正常</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import dayjs from 'dayjs'
import type { CameraChannel } from '@/types/screen'

const props = defineProps<{
  data?: {
    channels?: CameraChannel[]
    defaultGrid?: 1 | 4
  }
  config?: Record<string, any>
}>()

const defaultChannels: CameraChannel[] = [
  { id: 'CAM-01', name: '园区主出入口', location: '1号大门南侧', status: 'online', resolution: '1080P', fps: 30 },
  { id: 'CAM-02', name: '数据中心机房', location: '主楼B1层机房', status: 'online', resolution: '1080P', fps: 30 },
  { id: 'CAM-03', name: '智慧立体仓库', location: '物流仓储中区', status: 'online', resolution: '1080P', fps: 30 },
  { id: 'CAM-04', name: '高空全景鹰眼', location: '研发大厦楼顶', status: 'online', resolution: '4K', fps: 60 },
]

const gridMode = ref<1 | 4>(props.data?.defaultGrid || 1)
const channels = computed(() => props.data?.channels || defaultChannels)
const selectedChannelId = ref<string>(channels.value[0]?.id || 'CAM-01')

const activeCameras = computed(() => {
  if (gridMode.value === 1) {
    const cur = channels.value.find((c) => c.id === selectedChannelId.value)
    return [cur || channels.value[0]]
  }
  return channels.value.slice(0, 4)
})

function onSelectCam(camId: string) {
  selectedChannelId.value = camId
}

// 毫秒级时间戳走字
const currentTimestamp = ref('')
let timer: number | null = null

function updateTimestamp() {
  currentTimestamp.value = dayjs().format('YYYY-MM-DD HH:mm:ss.SSS')
}

function mockPtz(direction: string) {
  console.log('PTZ Move:', direction)
}

function mockZoom(type: string) {
  console.log('PTZ Zoom:', type)
}

onMounted(() => {
  updateTimestamp()
  timer = window.setInterval(updateTimestamp, 80)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.video-monitor-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #020813;
  overflow: hidden;
  box-sizing: border-box;
}

/* 顶部控制 */
.video-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  background: rgba(0, 240, 255, 0.06);
  border-bottom: 1px solid rgba(0, 240, 255, 0.15);
  font-size: 12px;
}

.channel-selector {
  display: flex;
  align-items: center;
  gap: 6px;
}
.cam-icon {
  font-size: 14px;
}
.cam-select {
  background: rgba(0, 20, 50, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #00f0ff;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 3px;
  outline: none;
}

.grid-mode-btns {
  display: flex;
  gap: 4px;
}
.mode-btn {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s;
}
.mode-btn.active,
.mode-btn:hover {
  background: #00f0ff;
  color: #000;
  font-weight: 600;
}

/* 视频画面网格 */
.video-screen-container {
  flex: 1;
  width: 100%;
  display: grid;
  gap: 4px;
  padding: 4px;
  box-sizing: border-box;
  background: #000;
  overflow: hidden;
}
.video-screen-container.grid-1 {
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
}
.video-screen-container.grid-4 {
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
}

.cam-view-cell {
  position: relative;
  width: 100%;
  height: 100%;
  background: #061120;
  border: 1px solid rgba(0, 240, 255, 0.2);
  overflow: hidden;
  cursor: pointer;
}

.video-canvas-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, #0a1f3d 0%, #030a17 100%);
  overflow: hidden;
}

/* 扫描线质感 */
.grid-scanlines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 240, 255, 0.05) 50%);
  background-size: 100% 4px;
  pointer-events: none;
}

/* 模拟 AI 识别目标框 */
.sim-scene {
  position: relative;
  width: 100%;
  height: 100%;
}
.car-box {
  position: absolute;
  top: 30%;
  left: 20%;
  width: 120px;
  height: 60px;
  border: 2px solid #52c41a;
  box-shadow: 0 0 8px rgba(82, 196, 26, 0.6);
}
.person-box {
  position: absolute;
  top: 45%;
  right: 25%;
  width: 50px;
  height: 80px;
  border: 2px solid #00f0ff;
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.6);
}
.ai-label {
  position: absolute;
  top: -18px;
  left: -2px;
  background: rgba(0, 0, 0, 0.8);
  font-size: 9px;
  color: #fff;
  padding: 1px 4px;
  white-space: nowrap;
  border-radius: 2px;
}

/* OSD 文本信息 */
.osd-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 8px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
  font-family: monospace;
}

.osd-top-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}
.rec-dot {
  width: 8px;
  height: 8px;
  background: #ff4d4f;
  border-radius: 50%;
  box-shadow: 0 0 8px #ff4d4f;
  animation: blink 1.2s infinite;
}
.rec-text {
  color: #ff4d4f;
  font-weight: bold;
}
.cam-code {
  color: #00f0ff;
  font-weight: bold;
}
.cam-name {
  color: rgba(255, 255, 255, 0.85);
}

.osd-top-right {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 8px;
  font-size: 10px;
  color: rgba(0, 240, 255, 0.8);
}

.center-crosshair {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  opacity: 0.3;
}
.cross-h {
  position: absolute;
  top: 14px;
  left: 0;
  width: 30px;
  height: 2px;
  background: #00f0ff;
}
.cross-v {
  position: absolute;
  top: 0;
  left: 14px;
  width: 2px;
  height: 30px;
  background: #00f0ff;
}

.osd-bottom-left {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}
.osd-bottom-right {
  position: absolute;
  bottom: 8px;
  right: 8px;
  font-size: 11px;
  color: #52c41a;
  letter-spacing: 0.5px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}

/* 底部云台操作 */
.ptz-footer-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 10px;
  background: rgba(0, 240, 255, 0.04);
  border-top: 1px solid rgba(0, 240, 255, 0.12);
  font-size: 11px;
}

.ptz-arrows {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}
.ptz-middle-row {
  display: flex;
  align-items: center;
  gap: 2px;
}
.ptz-btn {
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.25);
  color: #00f0ff;
  font-size: 9px;
  width: 18px;
  height: 18px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  cursor: pointer;
}
.ptz-btn:hover {
  background: #00f0ff;
  color: #000;
}
.ptz-core-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #00f0ff;
}

.ptz-zoom {
  display: flex;
  gap: 4px;
}
.zoom-btn {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  color: rgba(255, 255, 255, 0.8);
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
  cursor: pointer;
}
.zoom-btn:hover {
  background: rgba(0, 240, 255, 0.2);
  color: #00f0ff;
}

.ptz-status-info {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bitrate {
  color: rgba(255, 255, 255, 0.45);
}
.status-online {
  color: #52c41a;
}
</style>
