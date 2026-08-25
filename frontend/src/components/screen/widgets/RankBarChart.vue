<template>
  <div ref="chartRef" class="echarts-container"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  data?: Array<{ name: string; value: number }>
  config?: Record<string, any>
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const defaultData = [
  { name: '北京核心运营中心', value: 9240 },
  { name: '上海数智中枢大厦', value: 8560 },
  { name: '深圳创新物联港', value: 7890 },
  { name: '广州智慧交通枢纽', value: 6540 },
  { name: '杭州工业互联网区', value: 5210 },
]

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const rawData = props.data && props.data.length > 0 ? props.data : defaultData
  // 倒序以便柱状图从上至下由大到小排序
  const sorted = [...rawData].sort((a, b) => a.value - b.value)
  const categories = sorted.map((d) => d.name)
  const values = sorted.map((d) => d.value)
  const maxVal = Math.max(...values) * 1.15

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(8, 26, 56, 0.9)',
      borderColor: 'rgba(0, 240, 255, 0.4)',
      textStyle: { color: '#fff', fontSize: 12 },
      formatter: '{b}: {c}',
    },
    grid: {
      left: '3%',
      right: '12%',
      bottom: '2%',
      top: '5%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      max: maxVal,
      show: false,
    },
    yAxis: {
      type: 'category',
      data: categories,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 12,
      },
    },
    series: [
      // 背景槽
      {
        name: '背景槽',
        type: 'bar',
        barWidth: 10,
        barGap: '-100%',
        data: sorted.map(() => maxVal),
        itemStyle: {
          color: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 5,
        },
        tooltip: { show: false },
        silent: true,
      },
      // 实际数据柱子
      {
        name: '数值',
        type: 'bar',
        barWidth: 10,
        data: values,
        label: {
          show: true,
          position: 'right',
          color: '#00f0ff',
          fontSize: 12,
          fontWeight: 'bold',
          formatter: '{c}',
        },
        itemStyle: {
          borderRadius: 5,
          color: (params) => {
            // 前三名特殊高亮
            const rankIndex = sorted.length - 1 - params.dataIndex
            if (rankIndex === 0) {
              return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: '#ff7875' },
                { offset: 1, color: '#ff4d4f' },
              ])
            }
            if (rankIndex === 1) {
              return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: '#ffd666' },
                { offset: 1, color: '#faad14' },
              ])
            }
            return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: 'rgba(0, 240, 255, 0.2)' },
              { offset: 1, color: '#00f0ff' },
            ])
          },
        },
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
.echarts-container {
  width: 100%;
  height: 100%;
  min-height: 140px;
}
</style>
