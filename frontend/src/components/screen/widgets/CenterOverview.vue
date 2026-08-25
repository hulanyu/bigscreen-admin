<template>
  <div class="center-overview">
    <!-- 顶部核心三大主指标 -->
    <div class="main-metrics-row">
      <div class="main-metric-card" v-for="(metric, idx) in mainMetrics" :key="idx">
        <div class="metric-label">{{ metric.label }}</div>
        <div class="metric-val-box">
          <span class="metric-val" :style="{ color: metric.color || '#00f0ff' }">
            {{ formatNumber(metric.value) }}
          </span>
          <span class="metric-unit">{{ metric.unit }}</span>
        </div>
        <div class="metric-bar">
          <div
            class="metric-progress"
            :style="{ width: `${metric.percent || 75}%`, background: `linear-gradient(90deg, transparent, ${metric.color || '#00f0ff'})` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- 中间：核心雷达态势感知区 + 脉冲光环 -->
    <div class="radar-center-box">
      <!-- 科技光环与扫描线 -->
      <div class="pulse-ring ring-outer"></div>
      <div class="pulse-ring ring-middle"></div>
      <div class="pulse-ring ring-inner"></div>
      <div class="radar-scanner"></div>

      <!-- 中心 ECharts 雷达多维评估图 -->
      <div ref="radarChartRef" class="radar-chart-container"></div>
    </div>

    <!-- 底部状态快讯条 -->
    <div class="bottom-quick-stats">
      <div class="stat-pill" v-for="(pill, idx) in bottomPills" :key="idx">
        <span class="pill-dot" :style="{ background: pill.color }"></span>
        <span class="pill-name">{{ pill.name }}</span>
        <span class="pill-val" :style="{ color: pill.color }">{{ pill.val }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  data?: any
  config?: Record<string, any>
}>()

const mainMetrics = ref([
  { label: '系统累计吞吐总量', value: 3892400, unit: '条/秒', percent: 88, color: '#00f0ff' },
  { label: '今日综合运营能效', value: 98.6, unit: '%', percent: 96, color: '#52c41a' },
  { label: '边缘计算算力占用', value: 64.2, unit: 'TFLOPS', percent: 64, color: '#faad14' },
])

const bottomPills = ref([
  { name: '集群在线率', val: '99.98%', color: '#00ff88' },
  { name: '平均网络时延', val: '14.2 ms', color: '#00f0ff' },
  { name: '安全防护等级', val: 'Level-A', color: '#722ed1' },
  { name: '容灾节点就绪', val: '12 / 12', color: '#13c2c2' },
])

const radarChartRef = ref<HTMLDivElement | null>(null)
let radarInstance: echarts.ECharts | null = null

function formatNumber(num: number | string) {
  if (typeof num === 'number') {
    return num.toLocaleString()
  }
  return num
}

function initRadarChart() {
  if (!radarChartRef.value) return
  if (!radarInstance) {
    radarInstance = echarts.init(radarChartRef.value)
  }

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: 'rgba(8, 26, 56, 0.9)',
      borderColor: 'rgba(0, 240, 255, 0.4)',
      textStyle: { color: '#fff', fontSize: 12 },
    },
    radar: {
      indicator: [
        { name: '数据安全', max: 100 },
        { name: '系统可用性', max: 100 },
        { name: '算力响应', max: 100 },
        { name: '网络通畅', max: 100 },
        { name: '能耗管控', max: 100 },
        { name: '告警收敛', max: 100 },
      ],
      center: ['50%', '50%'],
      radius: '68%',
      splitNumber: 4,
      axisName: {
        color: 'rgba(0, 240, 255, 0.8)',
        fontSize: 12,
        fontWeight: 'bold',
      },
      splitLine: {
        lineStyle: {
          color: [
            'rgba(0, 240, 255, 0.1)',
            'rgba(0, 240, 255, 0.2)',
            'rgba(0, 240, 255, 0.3)',
            'rgba(0, 240, 255, 0.5)',
          ],
        },
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: [
            'rgba(0, 240, 255, 0.02)',
            'rgba(0, 240, 255, 0.05)',
            'rgba(0, 240, 255, 0.08)',
            'rgba(0, 240, 255, 0.12)',
          ],
        },
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 240, 255, 0.3)',
        },
      },
    },
    series: [
      {
        name: '态势多维指标',
        type: 'radar',
        data: [
          {
            value: [92, 98, 88, 95, 86, 94],
            name: '当前实时评估',
            symbol: 'circle',
            symbolSize: 5,
            itemStyle: {
              color: '#00f0ff',
            },
            lineStyle: {
              width: 2,
              color: '#00f0ff',
              shadowColor: '#00f0ff',
              shadowBlur: 10,
            },
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { offset: 0, color: 'rgba(0, 240, 255, 0.5)' },
                { offset: 1, color: 'rgba(114, 46, 209, 0.15)' },
              ]),
            },
          },
        ],
      },
    ],
  }

  radarInstance.setOption(option)
}

function handleResize() {
  radarInstance?.resize()
}

onMounted(() => {
  initRadarChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  radarInstance?.dispose()
  radarInstance = null
})
</script>

<style scoped>
.center-overview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  padding: 6px 4px;
}

/* 顶部三项关键数字指标 */
.main-metrics-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.main-metric-card {
  background: linear-gradient(180deg, rgba(0, 240, 255, 0.08) 0%, rgba(0, 20, 50, 0.4) 100%);
  border: 1px solid rgba(0, 240, 255, 0.25);
  border-radius: 4px;
  padding: 8px 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.metric-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.metric-val-box {
  display: flex;
  align-items: baseline;
  margin: 4px 0 6px;
}

.metric-val {
  font-size: 26px;
  font-weight: 800;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  letter-spacing: 1px;
  text-shadow: 0 0 12px currentColor;
}

.metric-unit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 6px;
}

.metric-bar {
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}
.metric-progress {
  height: 100%;
  border-radius: 2px;
  transition: width 0.5s ease-out;
}

/* 中间雷达态势区 */
.radar-center-box {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 8px 0;
  overflow: hidden;
}

.pulse-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(0, 240, 255, 0.2);
  pointer-events: none;
}
.ring-outer {
  width: 320px;
  height: 320px;
  border-style: dashed;
  animation: rotateCW 30s linear infinite;
}
.ring-middle {
  width: 240px;
  height: 240px;
  border-color: rgba(0, 240, 255, 0.35);
  animation: rotateCCW 20s linear infinite;
}
.ring-inner {
  width: 160px;
  height: 160px;
  border-color: rgba(0, 240, 255, 0.5);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.2);
}

.radar-scanner {
  position: absolute;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, rgba(0, 240, 255, 0.25) 0deg, transparent 60deg, transparent 360deg);
  animation: rotateCW 4s linear infinite;
  pointer-events: none;
}

.radar-chart-container {
  width: 100%;
  height: 100%;
  z-index: 2;
}

@keyframes rotateCW {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes rotateCCW {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

/* 底部状态快讯条 */
.bottom-quick-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.stat-pill {
  background: rgba(0, 240, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 20px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
}

.pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  box-shadow: 0 0 6px currentColor;
}
.pill-name {
  color: rgba(255, 255, 255, 0.6);
}
.pill-val {
  font-weight: 700;
}
</style>
