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
  { name: '智慧园区设备', value: 4320 },
  { name: '安防监控节点', value: 3210 },
  { name: '能耗传感终端', value: 2450 },
  { name: '车联智能网关', value: 1890 },
  { name: '环境监测探头', value: 980 },
]

const colorPalette = ['#00f0ff', '#13c2c2', '#52c41a', '#faad14', '#722ed1']

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const chartData = props.data && props.data.length > 0 ? props.data : defaultData
  const total = chartData.reduce((acc, curr) => acc + curr.value, 0)

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    color: colorPalette,
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(8, 26, 56, 0.9)',
      borderColor: 'rgba(0, 240, 255, 0.4)',
      textStyle: { color: '#fff', fontSize: 12 },
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '2%',
      top: 'center',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 10,
      textStyle: {
        color: 'rgba(255, 255, 255, 0.75)',
        fontSize: 11,
      },
      formatter: (name) => {
        const item = chartData.find((d) => d.name === name)
        return `${name}  ${item ? item.value : ''}`
      },
    },
    title: {
      text: '{val|' + total.toLocaleString() + '}\n{name|设备总数}',
      top: 'center',
      left: '28%',
      textAlign: 'center',
      textStyle: {
        rich: {
          val: {
            color: '#00f0ff',
            fontSize: 20,
            fontWeight: 'bold',
            lineHeight: 26,
            textShadowColor: '#00f0ff',
            textShadowBlur: 8,
          },
          name: {
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 11,
            lineHeight: 16,
          },
        },
      },
    },
    series: [
      {
        name: '分类占比',
        type: 'pie',
        radius: ['52%', '76%'],
        center: ['30%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: '#0a1a2e',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: false,
          },
          scaleSize: 6,
        },
        data: chartData,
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
