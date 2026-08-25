<template>
  <div class="scroll-table-wrapper" @mouseenter="pauseScroll" @mouseleave="resumeScroll">
    <!-- 表头 -->
    <div class="table-header">
      <div class="th col-time">时间</div>
      <div class="th col-device">设备/节点</div>
      <div class="th col-msg">告警事件描述</div>
      <div class="th col-level">等级</div>
    </div>

    <!-- 滚动容器 -->
    <div ref="scrollBodyRef" class="table-body">
      <div
        class="scroll-list"
        :style="{ transform: `translateY(-${scrollTop}px)` }"
      >
        <div
          v-for="(item, idx) in listToRender"
          :key="idx"
          :class="['table-row', idx % 2 === 0 ? 'even' : 'odd']"
        >
          <div class="td col-time">{{ item.time }}</div>
          <div class="td col-device" :title="item.device">{{ item.device }}</div>
          <div class="td col-msg" :title="item.msg">{{ item.msg }}</div>
          <div class="td col-level">
            <span class="level-tag" :style="{ backgroundColor: getLevelColor(item.level).bg, color: getLevelColor(item.level).text, borderColor: getLevelColor(item.level).border }">
              {{ item.level }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface TableItem {
  time: string
  device: string
  msg: string
  level: '严重' | '警告' | '提示' | '正常' | string
}

const props = defineProps<{
  data?: TableItem[]
  config?: Record<string, any>
}>()

const defaultData: TableItem[] = [
  { time: '10:24:18', device: '园区1号配电室', msg: '主变压器温升越限报警', level: '严重' },
  { time: '10:22:05', device: '智能水泵机组#3', msg: '出水压力瞬时波动偏高', level: '警告' },
  { time: '10:19:40', device: '东区安防摄像头08', msg: '检测到非授权区域移动', level: '警告' },
  { time: '10:15:12', device: '中央空调主机B', msg: '冷冻水回水温度自动调节', level: '提示' },
  { time: '10:11:58', device: '环境监测基站#12', msg: 'PM2.5数值恢复正常范围', level: '正常' },
  { time: '10:08:33', device: '楼宇智能网关4F', msg: '网络延时超过阈值 (120ms)', level: '提示' },
  { time: '10:02:15', device: '数据中枢存储机柜', msg: '磁盘阵列阵冗余校验完成', level: '正常' },
]

const scrollBodyRef = ref<HTMLDivElement | null>(null)
const scrollTop = ref(0)
let scrollTimer: number | null = null
const isPaused = ref(false)

const sourceData = computed(() => {
  if (props.data && props.data.length > 0) return props.data
  return defaultData
})

// 复制一份以便实现无缝循环滚动
const listToRender = computed(() => {
  return [...sourceData.value, ...sourceData.value]
})

function getLevelColor(level: string) {
  switch (level) {
    case '严重':
      return { bg: 'rgba(255, 77, 79, 0.15)', text: '#ff4d4f', border: 'rgba(255, 77, 79, 0.4)' }
    case '警告':
      return { bg: 'rgba(250, 173, 20, 0.15)', text: '#faad14', border: 'rgba(250, 173, 20, 0.4)' }
    case '提示':
      return { bg: 'rgba(0, 240, 255, 0.15)', text: '#00f0ff', border: 'rgba(0, 240, 255, 0.4)' }
    case '正常':
    default:
      return { bg: 'rgba(82, 196, 26, 0.15)', text: '#52c41a', border: 'rgba(82, 196, 26, 0.4)' }
  }
}

const rowHeight = 32
function stepScroll() {
  if (isPaused.value) return
  scrollTop.value += 1
  const totalSingleHeight = sourceData.value.length * rowHeight
  if (scrollTop.value >= totalSingleHeight) {
    scrollTop.value = 0
  }
}

function pauseScroll() {
  isPaused.value = true
}

function resumeScroll() {
  isPaused.value = false
}

onMounted(() => {
  scrollTimer = window.setInterval(stepScroll, 40)
})

onUnmounted(() => {
  if (scrollTimer) clearInterval(scrollTimer)
})
</script>

<style scoped>
.scroll-table-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-size: 12px;
}

.table-header {
  display: flex;
  align-items: center;
  height: 30px;
  background: rgba(0, 240, 255, 0.08);
  border-bottom: 1px solid rgba(0, 240, 255, 0.15);
  color: rgba(255, 255, 255, 0.7);
  font-weight: 600;
  flex-shrink: 0;
  padding: 0 8px;
}

.table-body {
  position: relative;
  flex: 1;
  overflow: hidden;
}

.scroll-list {
  display: flex;
  flex-direction: column;
  will-change: transform;
}

.table-row {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 8px;
  color: rgba(255, 255, 255, 0.85);
  transition: background-color 0.2s;
  box-sizing: border-box;
}
.table-row:hover {
  background-color: rgba(0, 240, 255, 0.12) !important;
}
.table-row.even {
  background-color: rgba(0, 30, 60, 0.25);
}
.table-row.odd {
  background-color: transparent;
}

.col-time {
  width: 70px;
  flex-shrink: 0;
  color: rgba(255, 255, 255, 0.5);
}
.col-device {
  width: 110px;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #76d7ea;
}
.col-msg {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 6px;
}
.col-level {
  width: 48px;
  flex-shrink: 0;
  text-align: center;
}

.level-tag {
  display: inline-block;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 3px;
  border: 1px solid transparent;
  font-weight: 500;
}
</style>
