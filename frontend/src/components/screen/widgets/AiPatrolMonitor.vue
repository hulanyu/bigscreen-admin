<template>
  <div class="ai-patrol-wrapper">
    <!-- 顶部巡视 KPI -->
    <div class="ai-kpi-row">
      <div class="kpi-box">
        <span class="kpi-val total">{{ patrolData.patrolRounds || 24 }}</span>
        <span class="kpi-name">巡视轮次</span>
      </div>
      <div class="kpi-box">
        <span class="kpi-val alert">{{ patrolData.detectedAlerts || 18 }}</span>
        <span class="kpi-name">AI识别隐患</span>
      </div>
      <div class="kpi-box">
        <span class="kpi-val pending">{{ patrolData.pendingVerify || 3 }}</span>
        <span class="kpi-name">待核实</span>
      </div>
      <div class="kpi-box">
        <span class="kpi-val accuracy">{{ patrolData.accuracy || '98.5%' }}</span>
        <span class="kpi-name">算法准确度</span>
      </div>
    </div>

    <!-- AI 识别记录抓拍流 -->
    <div class="section-title-bar">
      <span class="sec-title">🎯 边缘 AI 视觉隐患识别抓拍</span>
      <span class="sec-tag live">LIVE 实时</span>
    </div>
    <div class="ai-snapshots-list">
      <div
        v-for="item in patrolData.snapshots"
        :key="item.id"
        :class="['snapshot-card', item.status]"
      >
        <div class="snap-preview-box">
          <div class="ai-bbox">
            <span class="bbox-label">{{ item.tag }} {{ item.confidence }}%</span>
          </div>
          <span class="snap-camera-tag">{{ item.camera }}</span>
        </div>
        <div class="snap-meta">
          <div class="snap-title-row">
            <span class="snap-title">{{ item.title }}</span>
            <span :class="['verify-badge', item.status]">{{ item.statusText }}</span>
          </div>
          <div class="snap-info-row">
            <span class="snap-loc">📍 {{ item.location }}</span>
            <span class="snap-time">{{ item.time }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 物联网遥测传感器矩阵 -->
    <div class="section-title-bar">
      <span class="sec-title">🌐 核心水利/市政 IoT 传感器矩阵</span>
      <span class="sec-tag">在线率 99.1%</span>
    </div>
    <div class="iot-sensors-grid">
      <div
        v-for="(sensor, idx) in patrolData.iotSensors"
        :key="idx"
        class="sensor-node"
      >
        <div class="sensor-top">
          <span class="s-name" :title="sensor.name">{{ sensor.name }}</span>
          <span :class="['s-dot', sensor.online ? 'online' : 'offline']"></span>
        </div>
        <div class="sensor-val-line">
          <span class="s-val">{{ sensor.value }}</span>
          <span class="s-unit">{{ sensor.unit }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface AiSnapshotItem {
  id: string
  title: string
  tag: string
  confidence: number
  camera: string
  location: string
  status: 'pending' | 'verified' | 'dispatched'
  statusText: string
  time: string
}

export interface IotSensorItem {
  name: string
  value: number | string
  unit: string
  online: boolean
}

export interface AiPatrolData {
  patrolRounds?: number
  detectedAlerts?: number
  pendingVerify?: number
  accuracy?: string
  snapshots: AiSnapshotItem[]
  iotSensors: IotSensorItem[]
}

const props = defineProps<{
  data?: Partial<AiPatrolData>
  config?: Record<string, any>
}>()

const defaultData: AiPatrolData = {
  patrolRounds: 24,
  detectedAlerts: 18,
  pendingVerify: 3,
  accuracy: '98.5%',
  snapshots: [
    {
      id: 's1',
      title: '路面大面积积水检测预警',
      tag: '占道积水',
      confidence: 96,
      camera: '枪机-042',
      location: '天府大道中和立交辅道',
      status: 'pending',
      statusText: '待核实',
      time: '09:28:30',
    },
    {
      id: 's2',
      title: '防汛应急车道车辆违停阻占',
      tag: '车道占用',
      confidence: 93,
      camera: '球机-108',
      location: '剑南大道天府五街路口',
      status: 'dispatched',
      statusText: '已派单',
      time: '09:16:12',
    },
    {
      id: 's3',
      title: '地下雨水管井异常溢水',
      tag: '管网溢流',
      confidence: 98,
      camera: '微卡口-015',
      location: '中柏路朝阳路口',
      status: 'verified',
      statusText: '已确认',
      time: '09:05:40',
    },
  ],
  iotSensors: [
    { name: '中和雨水泵站', value: '4.2', unit: 'm³/s 流量', online: true },
    { name: '府河高新闸门', value: '85', unit: '% 开度', online: true },
    { name: '中和调蓄池', value: '3.2', unit: 'm 水位', online: true },
    { name: '新川排水管压', value: '0.42', unit: 'MPa 管压', online: true },
  ],
}

const patrolData = computed<AiPatrolData>(() => {
  return {
    ...defaultData,
    ...props.data,
    snapshots: props.data?.snapshots || defaultData.snapshots,
    iotSensors: props.data?.iotSensors || defaultData.iotSensors,
  }
})
</script>

<style scoped>
.ai-patrol-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  gap: 8px;
  overflow: hidden;
}

/* 顶部 KPI */
.ai-kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  flex-shrink: 0;
}

.kpi-box {
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 3px;
  text-align: center;
  display: flex;
  flex-direction: column;
}

.kpi-val {
  font-family: 'DIN Alternate', monospace, sans-serif;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
}

.kpi-val.total { color: #00f0ff; }
.kpi-val.alert { color: #ff4d4f; }
.kpi-val.pending { color: #fa8c16; }
.kpi-val.accuracy { color: #52c41a; }

.kpi-name {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 2px;
}

/* 小标题 */
.section-title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #fff;
  font-weight: 500;
  margin-top: 2px;
  flex-shrink: 0;
}

.sec-tag {
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 2px;
  background: rgba(0, 240, 255, 0.1);
  color: #00f0ff;
  border: 1px solid rgba(0, 240, 255, 0.25);
}

.sec-tag.live {
  background: rgba(255, 77, 79, 0.15);
  color: #ff7875;
  border-color: rgba(255, 77, 79, 0.35);
  animation: pulse-live 1.5s infinite;
}

@keyframes pulse-live {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

/* 抓拍流列表 */
.ai-snapshots-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}

.ai-snapshots-list::-webkit-scrollbar {
  width: 3px;
}
.ai-snapshots-list::-webkit-scrollbar-thumb {
  background: rgba(0, 240, 255, 0.2);
  border-radius: 2px;
}

.snapshot-card {
  background: rgba(7, 24, 48, 0.65);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 8px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.snapshot-card.pending {
  border-left: 3px solid #fa8c16;
}
.snapshot-card.verified {
  border-left: 3px solid #52c41a;
}
.snapshot-card.dispatched {
  border-left: 3px solid #1890ff;
}

.snap-preview-box {
  width: 60px;
  height: 42px;
  background: rgba(0, 10, 25, 0.8);
  border: 1px dashed rgba(0, 240, 255, 0.3);
  border-radius: 3px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 3px;
  box-sizing: border-box;
  position: relative;
  flex-shrink: 0;
}

.ai-bbox {
  border: 1px solid #ff4d4f;
  background: rgba(255, 77, 79, 0.15);
  border-radius: 2px;
  padding: 1px 2px;
}

.bbox-label {
  font-size: 8px;
  color: #ff7875;
  font-family: monospace;
  white-space: nowrap;
}

.snap-camera-tag {
  font-size: 8px;
  color: rgba(255, 255, 255, 0.5);
  font-family: monospace;
}

.snap-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.snap-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4px;
}

.snap-title {
  font-size: 11px;
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.verify-badge {
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 6px;
  flex-shrink: 0;
}
.verify-badge.pending { background: rgba(250, 140, 22, 0.2); color: #ffc069; }
.verify-badge.verified { background: rgba(82, 196, 26, 0.2); color: #95de64; }
.verify-badge.dispatched { background: rgba(24, 144, 255, 0.2); color: #69c0ff; }

.snap-info-row {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.5);
}

.snap-loc {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.snap-time {
  color: rgba(0, 240, 255, 0.8);
  font-family: monospace;
  flex-shrink: 0;
  margin-left: 4px;
}

/* 传感器网格 */
.iot-sensors-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  flex-shrink: 0;
}

.sensor-node {
  background: rgba(0, 20, 45, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 3px;
  padding: 4px 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sensor-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.s-name {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.s-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}
.s-dot.online { background: #52c41a; box-shadow: 0 0 4px #52c41a; }
.s-dot.offline { background: #8c8c8c; }

.sensor-val-line {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.s-val {
  font-family: 'DIN Alternate', monospace, sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #00f0ff;
}

.s-unit {
  font-size: 9px;
  color: rgba(255, 255, 255, 0.45);
}
</style>
