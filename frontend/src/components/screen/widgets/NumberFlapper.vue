<template>
  <div class="number-flapper">
    <div class="cards-grid">
      <div v-for="(item, idx) in displayData" :key="idx" class="metric-card">
        <div class="metric-header">
          <span class="metric-title">{{ item.title }}</span>
          <span v-if="item.badge" class="metric-badge" :style="{ backgroundColor: item.badgeColor || 'rgba(0, 240, 255, 0.2)', color: item.badgeTextColor || '#00f0ff' }">
            {{ item.badge }}
          </span>
        </div>
        <div class="metric-value-row">
          <span v-if="item.prefix" class="metric-prefix">{{ item.prefix }}</span>
          <span class="metric-number" :style="{ color: item.color || '#00f0ff' }">
            {{ formatNumber(item.value) }}
          </span>
          <span v-if="item.unit" class="metric-unit">{{ item.unit }}</span>
        </div>
        <div v-if="item.change !== undefined" class="metric-footer">
          <span class="footer-label">较昨日</span>
          <span :class="['change-tag', item.change >= 0 ? 'up' : 'down']">
            {{ item.change >= 0 ? '▲ +' : '▼ ' }}{{ item.change }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface MetricItem {
  title: string
  value: number | string
  unit?: string
  prefix?: string
  change?: number
  badge?: string
  badgeColor?: string
  badgeTextColor?: string
  color?: string
}

const props = defineProps<{
  data?: MetricItem[]
  config?: Record<string, any>
}>()

const defaultData: MetricItem[] = [
  { title: '今日接入设备数', value: 12860, unit: '台', change: 12.5, badge: '实时', color: '#00f0ff' },
  { title: '数据吞吐总量', value: 98450, unit: 'GB', change: 8.2, badge: '累计', color: '#52c41a' },
  { title: '告警事件总计', value: 24, unit: '次', change: -15.4, badge: '待处理', color: '#faad14' },
  { title: '系统健康指数', value: 99.8, unit: '%', change: 0.5, badge: '优', color: '#722ed1' },
]

const displayData = computed(() => {
  if (props.data && Array.isArray(props.data) && props.data.length > 0) {
    return props.data
  }
  return defaultData
})

function formatNumber(num: number | string) {
  if (typeof num === 'number') {
    return num.toLocaleString()
  }
  return num
}
</script>

<style scoped>
.number-flapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  width: 100%;
  height: 100%;
}

.metric-card {
  background: rgba(0, 180, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  transition: all 0.25s;
}
.metric-card:hover {
  background: rgba(0, 180, 255, 0.1);
  border-color: rgba(0, 240, 255, 0.4);
  transform: translateY(-2px);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.metric-title {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}
.metric-badge {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 10px;
  font-weight: 500;
}

.metric-value-row {
  display: flex;
  align-items: baseline;
  margin: 4px 0;
}
.metric-prefix {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin-right: 2px;
}
.metric-number {
  font-size: 24px;
  font-weight: 800;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  letter-spacing: 0.5px;
  text-shadow: 0 0 10px currentColor;
}
.metric-unit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 4px;
}

.metric-footer {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}
.footer-label {
  color: rgba(255, 255, 255, 0.4);
}
.change-tag.up {
  color: #52c41a;
  font-weight: 600;
}
.change-tag.down {
  color: #ff4d4f;
  font-weight: 600;
}
</style>
