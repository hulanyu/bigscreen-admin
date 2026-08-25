<template>
  <div ref="chartRef" class="echarts-container"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  data?: {
    categories?: string[]
    series?: Array<{ name: string; data: number[]; color?: string }>
  }
  config?: Record<string, any>
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const defaultCategories = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
const defaultSeries = [
  {
    name: '访问流量',
    data: [1200, 1800, 4800, 7500, 8900, 6200, 3100],
    color: '#00f0ff',
  },
  {
    name: '处理并发',
    data: [600, 900, 2400, 4200, 5600, 3800, 1900],
    color: '#722ed1',
  },
]

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const categories = props.data?.categories || defaultCategories
  const seriesData = props.data?.series || defaultSeries

  const series = seriesData.map((s) => {
    const isCyan = s.color?.includes('00f0') || !s.color
    const mainColor = s.color || (isCyan ? '#00f0ff' : '#722ed1')
    const gradientTop = isCyan ? 'rgba(0, 240, 255, 0.4)' : 'rgba(114, 46, 209, 0.4)'
    const gradientBottom = isCyan ? 'rgba(0, 240, 255, 0.01)' : 'rgba(114, 46, 209, 0.01)'

    return {
      name: s.name,
      type: 'line' as const,
      smooth: true,
      showSymbol: false,
      symbolSize: 6,
      itemStyle: {
        color: mainColor,
      },
      lineStyle: {
        width: 2.5,
        color: mainColor,
        shadowColor: mainColor,
        shadowBlur: 8,
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: gradientTop },
          { offset: 1, color: gradientBottom },
        ]),
      },
      data: s.data,
    }
  })

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(8, 26, 56, 0.9)',
      borderColor: 'rgba(0, 240, 255, 0.4)',
      textStyle: { color: '#fff', fontSize: 12 },
      axisPointer: {
        lineStyle: {
          color: 'rgba(0, 240, 255, 0.5)',
          type: 'dashed',
        },
      },
    },
    legend: {
      top: 0,
      right: 10,
      textStyle: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11 },
      icon: 'roundRect',
      itemWidth: 12,
      itemHeight: 6,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.15)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 11 },
      splitLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.06)',
          type: 'dashed',
        },
      },
    },
    series,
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
.echarts-container {
  width: 100%;
  height: 100%;
  min-height: 140px;
}
</style>
