<template>
  <div class="map-geo-fly-wrapper">
    <!-- 顶部状态小标签 -->
    <div class="map-top-bar">
      <div class="hub-pill">
        <span class="hub-dot"></span>
        <span>中枢主节点: 北京超算核心区</span>
      </div>
      <div class="flow-pill">
        <span class="flow-num">{{ activeHubCount }}</span>
        <span>个直连骨干节点实时互通</span>
      </div>
    </div>

    <!-- ECharts 地图网络画布 -->
    <div ref="chartRef" class="echarts-map-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import type { MapPointData, MapFlyLineData } from '@/types/screen'

const props = defineProps<{
  data?: {
    centerHub?: string
    points?: MapPointData[]
    lines?: MapFlyLineData[]
  }
  config?: Record<string, any>
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

// 核心中国主要枢纽城市地理坐标字典 [经度, 纬度]
const geoCoordMap: Record<string, [number, number]> = {
  北京: [116.4074, 39.9042],
  上海: [121.4737, 31.2304],
  深圳: [114.0579, 22.5431],
  广州: [113.2644, 23.1291],
  成都: [104.0665, 30.5723],
  武汉: [114.3055, 30.5928],
  西安: [108.9402, 34.3416],
  杭州: [120.1551, 30.2741],
  重庆: [106.5516, 29.563],
  南京: [118.7969, 32.0603],
  沈阳: [123.4315, 41.8057],
  乌鲁木齐: [87.6168, 43.8256],
  昆明: [102.8329, 24.8801],
}

const defaultPoints: MapPointData[] = [
  { name: '北京', coord: geoCoordMap['北京'], value: 9800, throughput: '1.2 TB/s', status: 'normal' },
  { name: '上海', coord: geoCoordMap['上海'], value: 8900, throughput: '980 GB/s', status: 'normal' },
  { name: '深圳', coord: geoCoordMap['深圳'], value: 8400, throughput: '860 GB/s', status: 'normal' },
  { name: '广州', coord: geoCoordMap['广州'], value: 7200, throughput: '720 GB/s', status: 'normal' },
  { name: '成都', coord: geoCoordMap['成都'], value: 6800, throughput: '640 GB/s', status: 'normal' },
  { name: '武汉', coord: geoCoordMap['武汉'], value: 6100, throughput: '580 GB/s', status: 'normal' },
  { name: '西安', coord: geoCoordMap['西安'], value: 5900, throughput: '510 GB/s', status: 'normal' },
  { name: '杭州', coord: geoCoordMap['杭州'], value: 7600, throughput: '790 GB/s', status: 'normal' },
  { name: '重庆', coord: geoCoordMap['重庆'], value: 5400, throughput: '490 GB/s', status: 'normal' },
  { name: '南京', coord: geoCoordMap['南京'], value: 6300, throughput: '610 GB/s', status: 'normal' },
  { name: '沈阳', coord: geoCoordMap['沈阳'], value: 4200, throughput: '360 GB/s', status: 'normal' },
  { name: '乌鲁木齐', coord: geoCoordMap['乌鲁木齐'], value: 3800, throughput: '280 GB/s', status: 'normal' },
  { name: '昆明', coord: geoCoordMap['昆明'], value: 4600, throughput: '410 GB/s', status: 'normal' },
]

const activeHubCount = computed(() => {
  return (props.data?.points || defaultPoints).length
})

function convertFlyLineData(points: MapPointData[], center = '北京') {
  const centerCoord = geoCoordMap[center] || geoCoordMap['北京']
  const lines: any[] = []

  points.forEach((pt) => {
    if (pt.name !== center && pt.coord) {
      lines.push({
        fromName: center,
        toName: pt.name,
        coords: [centerCoord, pt.coord],
        value: pt.value,
        throughput: pt.throughput,
      })
    }
  })
  return lines
}

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const points = props.data?.points || defaultPoints
  const center = props.data?.centerHub || '北京'
  const flyLines = convertFlyLineData(points, center)

  // 整理散点数据
  const scatterData = points.map((pt) => ({
    name: pt.name,
    value: [...pt.coord, pt.value],
    throughput: pt.throughput,
  }))

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(8, 26, 56, 0.92)',
      borderColor: 'rgba(0, 240, 255, 0.5)',
      textStyle: { color: '#fff', fontSize: 12 },
      formatter: (params: any) => {
        if (params.seriesType === 'lines') {
          return `<div style="font-weight: bold; color: #00f0ff">${params.data.fromName} ➔ ${params.data.toName}</div>
                  <div style="font-size: 11px; color: #aaa">实时吞吐: <span style="color:#52c41a">${params.data.throughput || '650 MB/s'}</span></div>`
        }
        if (params.seriesType === 'effectScatter' || params.seriesType === 'scatter') {
          const val = params.data.value
          return `<div style="font-weight: bold; color: #00f0ff">📍 ${params.name} 节点</div>
                  <div style="font-size: 11px; color: #eee">算力指数: <span style="color:#faad14">${val[2]}</span></div>
                  <div style="font-size: 11px; color: #aaa">吞吐带宽: <span style="color:#52c41a">${params.data.throughput || '-'}</span></div>`
        }
        return params.name
      },
    },
    // 利用直角坐标系/平面投影渲染空间拓扑网络
    xAxis: {
      type: 'value',
      min: 78,
      max: 135,
      show: false,
    },
    yAxis: {
      type: 'value',
      min: 18,
      max: 52,
      show: false,
    },
    grid: {
      left: '4%',
      right: '4%',
      top: '5%',
      bottom: '5%',
    },
    series: [
      // 1. 动态粒子飞线 (流光特效)
      {
        name: '飞线流通',
        type: 'lines',
        coordinateSystem: 'cartesian2d',
        zlevel: 2,
        effect: {
          show: true,
          period: 4,
          trailLength: 0.6,
          symbol: 'arrow',
          symbolSize: 6,
          color: '#00ffff',
        },
        lineStyle: {
          color: '#00f0ff',
          width: 1.5,
          opacity: 0.6,
          curveness: 0.25,
        },
        data: flyLines,
      },
      // 2. 底层暗色流光拓扑连线
      {
        name: '骨干拓扑',
        type: 'lines',
        coordinateSystem: 'cartesian2d',
        zlevel: 1,
        silent: true,
        lineStyle: {
          color: 'rgba(0, 240, 255, 0.15)',
          width: 1,
          type: 'dashed',
          curveness: 0.25,
        },
        data: flyLines,
      },
      // 3. 水波纹涟漪发光节点 (核心枢纽)
      {
        name: '枢纽节点',
        type: 'effectScatter',
        coordinateSystem: 'cartesian2d',
        zlevel: 3,
        rippleEffect: {
          brushType: 'stroke',
          scale: 4.5,
          period: 3,
        },
        showEffectOn: 'render',
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          color: '#e6f7ff',
          fontSize: 11,
          fontWeight: 600,
          textShadowColor: '#00f0ff',
          textShadowBlur: 6,
        },
        symbolSize: (val) => {
          return val[2] > 8000 ? 12 : 8
        },
        itemStyle: {
          color: (params) => {
            if (params.name === center) return '#ff4d4f'
            return '#00f0ff'
          },
          shadowBlur: 10,
          shadowColor: '#00f0ff',
        },
        data: scatterData,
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
.map-geo-fly-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 240px;
  display: flex;
  flex-direction: column;
}

.map-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  font-size: 11px;
  z-index: 10;
}

.hub-pill,
.flow-pill {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  padding: 3px 8px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  gap: 5px;
}

.hub-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff4d4f;
  box-shadow: 0 0 6px #ff4d4f;
}

.flow-num {
  color: #00f0ff;
  font-weight: 700;
}

.echarts-map-container {
  flex: 1;
  width: 100%;
  height: 100%;
}
</style>
