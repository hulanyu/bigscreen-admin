<template>
  <div class="resource-matrix-wrapper">
    <!-- 队伍执勤态势 -->
    <div class="teams-status-bar">
      <div class="team-chip on-duty">
        <span class="chip-dot"></span>
        <span class="chip-num">{{ resourceData.teamsOnDuty || 12 }}</span>
        <span class="chip-lbl">支在岗执勤</span>
      </div>
      <div class="team-chip on-site">
        <span class="chip-dot"></span>
        <span class="chip-num">{{ resourceData.teamsOnSite || 6 }}</span>
        <span class="chip-lbl">支现场抢险</span>
      </div>
      <div class="team-chip in-transit">
        <span class="chip-dot"></span>
        <span class="chip-num">{{ resourceData.teamsInTransit || 3 }}</span>
        <span class="chip-lbl">支在途机动</span>
      </div>
    </div>

    <!-- 关键抢险装备储备清单 -->
    <div class="section-header">
      <span class="sec-title">🚜 核心防汛抢险装备储备</span>
      <span class="sec-tip">即战力: 88.5%</span>
    </div>
    <div class="equipment-list">
      <div
        v-for="(eq, idx) in resourceData.equipment"
        :key="idx"
        class="equipment-item"
      >
        <div class="eq-info-row">
          <span class="eq-name">{{ eq.name }}</span>
          <span class="eq-ratio">
            <span class="avail">{{ eq.available }}</span>
            <span class="total">/ {{ eq.total }} {{ eq.unit }}</span>
          </span>
        </div>
        <div class="eq-progress-bar">
          <div
            class="eq-progress-fill"
            :style="{ width: `${(eq.available / eq.total) * 100}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- 应急避难场所负荷 -->
    <div class="section-header">
      <span class="sec-title">🏛️ 重点应急避难场所承载</span>
      <span class="sec-tip">已启用: 5 处</span>
    </div>
    <div class="shelter-list">
      <div
        v-for="(sh, idx) in resourceData.shelters"
        :key="idx"
        class="shelter-card"
      >
        <div class="sh-top">
          <span class="sh-name">{{ sh.name }}</span>
          <span class="sh-rate">{{ Math.round((sh.used / sh.capacity) * 100) }}% 占用</span>
        </div>
        <div class="sh-gauge">
          <div
            class="sh-gauge-fill"
            :style="{ width: `${(sh.used / sh.capacity) * 100}%` }"
          ></div>
        </div>
        <div class="sh-bot">
          <span class="sh-used">已容纳 {{ sh.used }} 人</span>
          <span class="sh-remain">余量 {{ sh.remaining }} 人</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface EquipmentItem {
  name: string
  total: number
  available: number
  deployed: number
  unit: string
}

export interface ShelterItem {
  name: string
  capacity: number
  used: number
  remaining: number
}

export interface EmergencyResourceData {
  teamsOnDuty?: number
  teamsOnSite?: number
  teamsInTransit?: number
  equipment: EquipmentItem[]
  shelters: ShelterItem[]
}

const props = defineProps<{
  data?: Partial<EmergencyResourceData>
  config?: Record<string, any>
}>()

const defaultData: EmergencyResourceData = {
  teamsOnDuty: 12,
  teamsOnSite: 6,
  teamsInTransit: 3,
  equipment: [
    { name: '大功率排水泵车', total: 12, available: 8, deployed: 4, unit: '台' },
    { name: '龙吸水特种车', total: 6, available: 4, deployed: 2, unit: '台' },
    { name: '抢险冲锋舟', total: 18, available: 14, deployed: 4, unit: '艘' },
    { name: '防汛沙袋储备', total: 50000, available: 32000, deployed: 18000, unit: '条' },
    { name: '应急发电照明车', total: 36, available: 22, deployed: 14, unit: '台' },
  ],
  shelters: [
    { name: '高新体育中心避难所', capacity: 5000, used: 1200, remaining: 3800 },
    { name: '桂溪公园地下避难区', capacity: 2000, used: 300, remaining: 1700 },
    { name: '中和社区综合服务中心', capacity: 800, used: 120, remaining: 680 },
  ],
}

const resourceData = computed<EmergencyResourceData>(() => {
  return {
    ...defaultData,
    ...props.data,
    equipment: props.data?.equipment || defaultData.equipment,
    shelters: props.data?.shelters || defaultData.shelters,
  }
})
</script>

<style scoped>
.resource-matrix-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  gap: 8px;
  overflow: hidden;
}

/* 队伍状态栏 */
.teams-status-bar {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  flex-shrink: 0;
}

.team-chip {
  flex: 1;
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.chip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.team-chip.on-duty .chip-dot { background: #52c41a; box-shadow: 0 0 5px #52c41a; }
.team-chip.on-site .chip-dot { background: #f5222d; box-shadow: 0 0 5px #f5222d; }
.team-chip.in-transit .chip-dot { background: #fa8c16; box-shadow: 0 0 5px #fa8c16; }

.chip-num {
  font-family: 'DIN Alternate', monospace, sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
}

.chip-lbl {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

/* 小标题 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #fff;
  font-weight: 500;
  margin-top: 2px;
  flex-shrink: 0;
}

.sec-tip {
  font-size: 10px;
  color: rgba(0, 240, 255, 0.8);
  font-family: monospace;
}

/* 装备清单 */
.equipment-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex-shrink: 0;
}

.equipment-item {
  background: rgba(0, 20, 45, 0.45);
  border-radius: 4px;
  padding: 4px 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.eq-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.eq-name {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.85);
}

.eq-ratio {
  font-family: monospace;
  font-size: 10px;
}

.eq-ratio .avail {
  color: #00f0ff;
  font-weight: 700;
}

.eq-ratio .total {
  color: rgba(255, 255, 255, 0.4);
}

.eq-progress-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  overflow: hidden;
}

.eq-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff, #52c41a);
  border-radius: 2px;
  transition: width 0.3s;
}

/* 避难所卡片 */
.shelter-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}

.shelter-list::-webkit-scrollbar {
  width: 3px;
}
.shelter-list::-webkit-scrollbar-thumb {
  background: rgba(0, 240, 255, 0.2);
  border-radius: 2px;
}

.shelter-card {
  background: rgba(7, 24, 48, 0.65);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sh-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sh-name {
  font-size: 11px;
  color: #fff;
  font-weight: 500;
}

.sh-rate {
  font-size: 10px;
  color: #fa8c16;
  font-family: monospace;
  font-weight: 700;
}

.sh-gauge {
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.sh-gauge-fill {
  height: 100%;
  background: linear-gradient(90deg, #00f0ff, #fa8c16);
  border-radius: 2px;
}

.sh-bot {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.5);
  font-family: monospace;
}

.sh-remain {
  color: #52c41a;
}
</style>
