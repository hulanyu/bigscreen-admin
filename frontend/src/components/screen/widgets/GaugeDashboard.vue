<template>
  <div class="gauge-dashboard-wrapper">
    <div ref="chartRef" class="echarts-gauge-container"></div>
    <!-- 底部状态对比栏 -->
    <div class="gauge-footer-stats">
      <div class="stat-item">
        <span class="stat-lbl">预警阈值</span>
        <span class="stat-num warn">85%</span>
      </div>
      <div class="stat-item">
        <span class="stat-lbl">历史峰值</span>
        <span class="stat-num">94.2%</span>
      </div>
      <div class="stat-item">
        <span class="stat-lbl">健康状态</span>
        <span class="stat-num success">良好</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import type { GaugeData } from '@/types/screen'

const props = defineProps<{
  data?: GaugeData
  config?: Record<string, any>
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const defaultGauge: GaugeData = {
  value: 78.4,
  min: 0,
  max: 100,
  unit: '%',
  title: '算力综合负荷率',
}

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const val = props.data?.value ?? defaultGauge.value
  const min = props.data?.min ?? 0
  const max = props.data?.max ?? 100
  const unit = props.data?.unit ?? '%'
  const title = props.data?.title ?? '算力负荷率'

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    series: [
      {
        name: title,
        type: 'gauge',
        min,
        max,
        radius: '88%',
        center: ['50%', '55%'],
        startAngle: 210,
        endAngle: -30,
        splitNumber: 5,
        axisLine: {
          lineStyle: {
            width: 14,
            color: [
              [0.3, '#00f0ff'],
              [0.7, '#52c41a'],
              [0.85, '#faad14'],
              [1, '#ff4d4f'],
            ],
          },
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 10,
          offsetCenter: [0, '-58%'],
          itemStyle: {
            color: 'auto',
            shadowColor: 'rgba(0, 240, 255, 0.5)',
            shadowBlur: 8,
          },
        },
        axisTick: {
          distance: -20,
          length: 5,
          lineStyle: {
            color: '#fff',
            width: 1,
          },
        },
        splitLine: {
          distance: -24,
          length: 10,
          lineStyle: {
            color: '#fff',
            width: 2,
          },
        },
        axisLabel: {
          color: 'rgba(255, 255, 255, 0.6)',
          distance: -14,
          fontSize: 10,
        },
        detail: {
          valueAnimation: true,
          formatter: '{value}' + unit,
          color: '#00f0ff',
          fontSize: 22,
          fontWeight: 'bold',
          offsetCenter: [0, '25%'],
          textShadowColor: '#00f0ff',
          textShadowBlur: 10,
        },
        title: {
          offsetCenter: [0, '60%'],
          fontSize: 12,
          color: 'rgba(255, 255, 255, 0.7)',
        },
        data: [
          {
            value: val,
            name: title,
          },
        ],
      },
    ],
  }

  chartInstance.setOption(option)
}

function handleResize() {
  chartInstance?.resize()
}

watch(() => props.data, renderChart, { deep: true })

onMounted(() => {
  renderChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<style scoped>
.gauge-dashboard-wrapper {
  width: 100%;
  height: 100%;
  min-height: 150px;
  display: flex;
  flex-direction: column;
}

.echarts-gauge-container {
  flex: 1;
  width: 100%;
  height: 100%;
}

.gauge-footer-stats {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 4px 10px;
  background: rgba(0, 240, 255, 0.04);
  border-top: 1px solid rgba(0, 240, 255, 0.12);
  border-radius: 4px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.stat-lbl {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.45);
}
.stat-num {
  font-size: 12px;
  font-weight: bold;
  color: #00f0ff;
}
.stat-num.warn {
  color: #faad14;
}
.stat-num.success {
  color: #52c41a;
}
</style>
