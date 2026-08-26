<template>
  <div class="city-lifeline-wrapper">
    <!-- 四大生命线综合指数 -->
    <div class="lifeline-systems-grid">
      <div class="system-item">
        <div class="sys-icon water">🚰</div>
        <div class="sys-info">
          <div class="sys-name">城市供水</div>
          <div class="sys-stat">
            <span class="val">{{ lifelineData.waterHealth || 99.2 }}%</span>
            <span class="status-dot green"></span>
          </div>
        </div>
      </div>

      <div class="system-item">
        <div class="sys-icon power">⚡</div>
        <div class="sys-info">
          <div class="sys-name">电网负荷</div>
          <div class="sys-stat">
            <span class="val">{{ lifelineData.powerHealth || 98.6 }}%</span>
            <span class="status-dot green"></span>
          </div>
        </div>
      </div>

      <div class="system-item">
        <div class="sys-icon gas">🔥</div>
        <div class="sys-info">
          <div class="sys-name">燃气管压</div>
          <div class="sys-stat">
            <span class="val">{{ lifelineData.gasHealth || 99.8 }}%</span>
            <span class="status-dot green"></span>
          </div>
        </div>
      </div>

      <div class="system-item">
        <div class="sys-icon telecom">📡</div>
        <div class="sys-info">
          <div class="sys-name">应急通信</div>
          <div class="sys-stat">
            <span class="val">{{ lifelineData.telecomHealth || 100 }}%</span>
            <span class="status-dot green"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 核心河道水文警戒监测 -->
    <div class="sub-section-title">
      <span class="title-text">🌊 核心河道水文警戒监测</span>
      <span class="title-tip">超警戒: {{ lifelineData.overWarningCount || 0 }} 处</span>
    </div>
    <div class="rivers-water-list">
      <div
        v-for="(r, idx) in lifelineData.rivers"
        :key="idx"
        class="river-row"
      >
        <div class="river-name-col">
          <span class="r-name">{{ r.name }}</span>
          <span :class="['r-status', r.status === '正常' ? 'normal' : 'alert']">{{ r.status }}</span>
        </div>
        <div class="river-gauge-col">
          <div class="gauge-bar-track">
            <div
              class="gauge-bar-fill"
              :style="{ width: `${Math.min(100, (r.currentLevel / (r.guaranteeLevel || 7)) * 100)}%` }"
            ></div>
            <div
              class="warning-mark"
              :style="{ left: `${(r.warningLevel / (r.guaranteeLevel || 7)) * 100}%` }"
              title="警戒水位线"
            ></div>
          </div>
        </div>
        <div class="river-val-col">
          <span class="curr-val">{{ r.currentLevel }}m</span>
          <span class="warn-val">/ 警:{{ r.warningLevel }}m</span>
        </div>
      </div>
    </div>

    <!-- 易涝点积水深度与管网负荷 -->
    <div class="sub-section-title">
      <span class="title-text">🌧️ 重点易涝点动态积水监测</span>
      <span class="title-tip">在测点位: {{ lifelineData.waterloggingPoints?.length || 4 }} 处</span>
    </div>
    <div class="waterlogging-grid">
      <div
        v-for="point in lifelineData.waterloggingPoints"
        :key="point.id"
        :class="['point-card', `depth-${point.depth > 30 ? 'high' : point.depth > 15 ? 'mid' : 'low'}`]"
      >
        <div class="point-top">
          <span class="p-name" :title="point.name">{{ point.name }}</span>
          <span :class="['p-status-pill', point.status === '处置中' ? 'handling' : 'normal']">{{ point.status }}</span>
        </div>
        <div class="point-bot">
          <div class="depth-num-box">
            <span class="depth-val">{{ point.depth }}</span>
            <span class="depth-unit">cm 积水</span>
          </div>
          <span class="p-time">{{ point.time || '实时' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface RiverStation {
  name: string
  currentLevel: number
  warningLevel: number
  guaranteeLevel?: number
  flow?: number
  status: string
}

export interface WaterloggingPoint {
  id: string
  name: string
  depth: number
  status: string
  time?: string
}

export interface CityLifelineData {
  waterHealth?: number
  powerHealth?: number
  gasHealth?: number
  telecomHealth?: number
  overWarningCount?: number
  rivers: RiverStation[]
  waterloggingPoints: WaterloggingPoint[]
}

const props = defineProps<{
  data?: Partial<CityLifelineData>
  config?: Record<string, any>
}>()

const defaultData: CityLifelineData = {
  waterHealth: 99.2,
  powerHealth: 98.6,
  gasHealth: 99.8,
  telecomHealth: 100,
  overWarningCount: 0,
  rivers: [
    { name: '府河高新段', currentLevel: 4.2, warningLevel: 5.0, guaranteeLevel: 6.2, flow: 820, status: '正常' },
    { name: '锦江中和段', currentLevel: 3.8, warningLevel: 4.5, guaranteeLevel: 5.5, flow: 650, status: '正常' },
    { name: '栏杆堰高新段', currentLevel: 2.7, warningLevel: 2.8, guaranteeLevel: 3.5, flow: 180, status: '接近警戒' },
  ],
  waterloggingPoints: [
    { id: 'w1', name: '天府大道与会龙大道口', depth: 45, status: '处置中', time: '09:28' },
    { id: 'w2', name: '天府五街地铁站C口', depth: 32, status: '处置中', time: '09:15' },
    { id: 'w3', name: '剑南大道天府二街口', depth: 18, status: '已封控', time: '09:10' },
    { id: 'w4', name: '锦城大道与益州大道口', depth: 8, status: '已疏通', time: '08:50' },
  ],
}

const lifelineData = computed<CityLifelineData>(() => {
  return {
    ...defaultData,
    ...props.data,
    rivers: props.data?.rivers || defaultData.rivers,
    waterloggingPoints: props.data?.waterloggingPoints || defaultData.waterloggingPoints,
  }
})
</script>

<style scoped>
.city-lifeline-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  gap: 8px;
  overflow: hidden;
}

/* 四大生命线系统网格 */
.lifeline-systems-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  flex-shrink: 0;
}

.system-item {
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 4px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.sys-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.sys-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.sys-name {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.65);
  white-space: nowrap;
}

.sys-stat {
  display: flex;
  align-items: center;
  gap: 4px;
}

.sys-stat .val {
  font-family: 'DIN Alternate', monospace, sans-serif;
  font-size: 12px;
  font-weight: 700;
  color: #00f0ff;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}
.status-dot.green { background: #52c41a; box-shadow: 0 0 5px #52c41a; }
.status-dot.orange { background: #fa8c16; box-shadow: 0 0 5px #fa8c16; }

/* 小标题 */
.sub-section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #fff;
  font-weight: 500;
  margin-top: 2px;
  flex-shrink: 0;
}

.title-tip {
  font-size: 10px;
  color: rgba(0, 240, 255, 0.7);
  font-family: monospace;
}

/* 河流水位列表 */
.rivers-water-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}

.river-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 20, 45, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 4px;
  padding: 4px 8px;
}

.river-name-col {
  width: 90px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex-shrink: 0;
}

.r-name {
  font-size: 11px;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.r-status {
  font-size: 9px;
}
.r-status.normal { color: #52c41a; }
.r-status.alert { color: #fa8c16; font-weight: bold; }

.river-gauge-col {
  flex: 1;
}

.gauge-bar-track {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  position: relative;
  overflow: visible;
}

.gauge-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff, #00f0ff);
  border-radius: 3px;
  transition: width 0.3s;
}

.warning-mark {
  position: absolute;
  top: -3px;
  width: 2px;
  height: 12px;
  background: #ff4d4f;
  box-shadow: 0 0 4px #ff4d4f;
  z-index: 2;
}

.river-val-col {
  font-family: monospace;
  font-size: 10px;
  text-align: right;
  white-space: nowrap;
  flex-shrink: 0;
}

.curr-val {
  color: #00f0ff;
  font-weight: 700;
}

.warn-val {
  color: rgba(255, 255, 255, 0.4);
}

/* 易涝点积水网格 */
.waterlogging-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  overflow-y: auto;
}

.waterlogging-grid::-webkit-scrollbar {
  width: 3px;
}
.waterlogging-grid::-webkit-scrollbar-thumb {
  background: rgba(0, 240, 255, 0.2);
  border-radius: 2px;
}

.point-card {
  background: rgba(7, 24, 48, 0.65);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 4px;
}

.point-card.depth-high {
  border-left: 3px solid #ff4d4f;
  background: rgba(255, 77, 79, 0.06);
}
.point-card.depth-mid {
  border-left: 3px solid #fa8c16;
  background: rgba(250, 140, 22, 0.06);
}
.point-card.depth-low {
  border-left: 3px solid #52c41a;
}

.point-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.p-name {
  font-size: 11px;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.p-status-pill {
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 8px;
  flex-shrink: 0;
}
.p-status-pill.handling { background: rgba(250, 140, 22, 0.2); color: #ffc069; }
.p-status-pill.normal { background: rgba(82, 196, 26, 0.2); color: #95de64; }

.point-bot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.depth-val {
  font-family: 'DIN Alternate', monospace, sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #ff4d4f;
}

.depth-unit {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 2px;
}

.p-time {
  font-size: 9px;
  color: rgba(255, 255, 255, 0.4);
  font-family: monospace;
}
</style>
