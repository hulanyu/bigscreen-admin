<template>
  <div class="emergency-events-wrapper">
    <!-- 顶部四项核心指标概览 -->
    <div class="event-stats-bar">
      <div class="stat-cell total">
        <span class="num">{{ currentData.totalCount }}</span>
        <span class="lbl">今日事件</span>
      </div>
      <div class="stat-cell pending">
        <span class="num">{{ currentData.pendingCount }}</span>
        <span class="lbl">待派发</span>
      </div>
      <div class="stat-cell handling">
        <span class="num">{{ currentData.handlingCount }}</span>
        <span class="lbl">处置中</span>
      </div>
      <div class="stat-cell done">
        <span class="num">{{ currentData.doneCount }}</span>
        <span class="lbl">已结案</span>
      </div>
    </div>

    <!-- 事件等级分类状态栏 -->
    <div class="level-badges-row">
      <div class="level-badge l1">
        <span class="dot"></span>
        <span>Ⅰ级红色 {{ currentData.levelCounts?.l1 || 1 }}</span>
      </div>
      <div class="level-badge l2">
        <span class="dot"></span>
        <span>Ⅱ级橙色 {{ currentData.levelCounts?.l2 || 2 }}</span>
      </div>
      <div class="level-badge l3">
        <span class="dot"></span>
        <span>Ⅲ级黄色 {{ currentData.levelCounts?.l3 || 4 }}</span>
      </div>
      <div class="level-badge l4">
        <span class="dot"></span>
        <span>Ⅳ级蓝色 {{ currentData.levelCounts?.l4 || 8 }}</span>
      </div>
    </div>

    <!-- 滚动事件流列表 -->
    <div class="events-scroll-list">
      <div
        v-for="item in currentData.events"
        :key="item.id"
        :class="['event-item-card', `level-${item.level}`]"
      >
        <div class="event-header-row">
          <span :class="['level-tag', `level-${item.level}`]">{{ item.levelName }}</span>
          <span class="event-name" :title="item.title">{{ item.title }}</span>
          <span :class="['status-chip', item.status]">{{ item.statusText }}</span>
        </div>

        <div class="event-meta-row">
          <span class="meta-item"><i class="icon">📍</i> {{ item.location }}</span>
          <span class="meta-item"><i class="icon">👤</i> 指挥长: {{ item.commander }}</span>
          <span class="meta-item time">{{ item.time }}</span>
        </div>

        <!-- 处置阶段进度条 -->
        <div class="event-progress-wrap">
          <div class="progress-track">
            <div class="progress-bar" :style="{ width: `${item.progress}%` }"></div>
          </div>
          <span class="progress-text">{{ item.progress }}%</span>
        </div>

        <!-- 快捷操作栏 -->
        <div class="event-actions">
          <button class="action-btn" @click="handleAction('dispatch', item)" title="派单督办">
            📋 派发
          </button>
          <button class="action-btn" @click="handleAction('upgrade', item)" title="提级应急处置">
            ⚡ 提级
          </button>
          <button class="action-btn" @click="handleAction('call', item)" title="一键呼叫现场">
            📞 呼叫
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { message } from 'ant-design-vue'

export interface EmergencyEventItem {
  id: string | number
  title: string
  level: 1 | 2 | 3 | 4
  levelName: string
  location: string
  commander: string
  time: string
  status: 'pending' | 'handling' | 'done'
  statusText: string
  progress: number
}

export interface EmergencyEventData {
  totalCount: number
  pendingCount: number
  handlingCount: number
  doneCount: number
  levelCounts?: { l1?: number; l2?: number; l3?: number; l4?: number }
  events: EmergencyEventItem[]
}

const props = defineProps<{
  data?: Partial<EmergencyEventData>
  config?: Record<string, any>
}>()

const defaultData: EmergencyEventData = {
  totalCount: 15,
  pendingCount: 2,
  handlingCount: 5,
  doneCount: 8,
  levelCounts: { l1: 1, l2: 2, l3: 4, l4: 8 },
  events: [
    {
      id: 'e1',
      title: '天府大道与会龙大道交汇处突发严重积水险情',
      level: 1,
      levelName: 'Ⅰ级红色',
      location: '高新区中和街道天府大道南',
      commander: '王建国 (区应急局)',
      time: '09:28:15',
      status: 'handling',
      statusText: '处置中',
      progress: 65,
    },
    {
      id: 'e2',
      title: '天府五街地铁站C口周边管网溢流预警',
      level: 2,
      levelName: 'Ⅱ级橙色',
      location: '高新区桂溪街道天府五街',
      commander: '李强 (区防汛办)',
      time: '09:15:40',
      status: 'handling',
      statusText: '处置中',
      progress: 40,
    },
    {
      id: 'e3',
      title: '剑南大道次干道电缆沟水浸告警',
      level: 3,
      levelName: 'Ⅲ级黄色',
      location: '剑南大道中段辅道',
      commander: '张伟 (电力抢修队)',
      time: '08:50:22',
      status: 'pending',
      statusText: '待派发',
      progress: 15,
    },
    {
      id: 'e4',
      title: '锦城大道与益州大道交叉口信号灯故障',
      level: 4,
      levelName: 'Ⅳ级蓝色',
      location: '石羊街道锦城大道',
      commander: '刘洋 (交警铁骑)',
      time: '08:30:10',
      status: 'done',
      statusText: '已结案',
      progress: 100,
    },
  ],
}

const currentData = computed<EmergencyEventData>(() => {
  return {
    ...defaultData,
    ...props.data,
    levelCounts: { ...defaultData.levelCounts, ...(props.data?.levelCounts || {}) },
    events: props.data?.events || defaultData.events,
  }
})

function handleAction(type: string, item: EmergencyEventItem) {
  if (type === 'dispatch') {
    message.success(`已向责任单位下发【${item.title}】加急调度令！`)
  } else if (type === 'upgrade') {
    message.warning(`已将事件【${item.title}】提级为上一级应急管控响应！`)
  } else if (type === 'call') {
    message.info(`正在建立与现场指挥长【${item.commander}】的音视频即时连线...`)
  }
}
</script>

<style scoped>
.emergency-events-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  gap: 8px;
  overflow: hidden;
}

/* 顶部指标 */
.event-stats-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  flex-shrink: 0;
}

.stat-cell {
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 4px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-cell .num {
  font-family: 'DIN Alternate', 'Roboto', monospace, sans-serif;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.2;
}

.stat-cell.total .num { color: #00f0ff; text-shadow: 0 0 8px rgba(0, 240, 255, 0.4); }
.stat-cell.pending .num { color: #fa8c16; text-shadow: 0 0 8px rgba(250, 140, 22, 0.4); }
.stat-cell.handling .num { color: #f5222d; text-shadow: 0 0 8px rgba(245, 34, 45, 0.4); }
.stat-cell.done .num { color: #52c41a; text-shadow: 0 0 8px rgba(82, 196, 26, 0.4); }

.stat-cell .lbl {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 2px;
}

/* 等级胶囊 */
.level-badges-row {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  flex-shrink: 0;
}

.level-badge {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 10px;
  padding: 3px 2px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.level-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.level-badge.l1 { color: #ff4d4f; border-color: rgba(255, 77, 79, 0.3); }
.level-badge.l1 .dot { background: #ff4d4f; box-shadow: 0 0 6px #ff4d4f; }
.level-badge.l2 { color: #fa8c16; border-color: rgba(250, 140, 22, 0.3); }
.level-badge.l2 .dot { background: #fa8c16; box-shadow: 0 0 6px #fa8c16; }
.level-badge.l3 { color: #fadb14; border-color: rgba(250, 219, 20, 0.3); }
.level-badge.l3 .dot { background: #fadb14; }
.level-badge.l4 { color: #1890ff; border-color: rgba(24, 144, 255, 0.3); }
.level-badge.l4 .dot { background: #1890ff; }

/* 滚动列表 */
.events-scroll-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 4px;
}

.events-scroll-list::-webkit-scrollbar {
  width: 3px;
}
.events-scroll-list::-webkit-scrollbar-thumb {
  background: rgba(0, 240, 255, 0.2);
  border-radius: 2px;
}

.event-item-card {
  background: rgba(7, 24, 48, 0.65);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 5px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: all 0.25s ease;
  position: relative;
}

.event-item-card:hover {
  background: rgba(0, 240, 255, 0.08);
  border-color: rgba(0, 240, 255, 0.45);
  transform: translateX(2px);
}

.event-item-card.level-1 {
  border-left: 3px solid #ff4d4f;
}
.event-item-card.level-2 {
  border-left: 3px solid #fa8c16;
}
.event-item-card.level-3 {
  border-left: 3px solid #fadb14;
}
.event-item-card.level-4 {
  border-left: 3px solid #1890ff;
}

.event-header-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.level-tag {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 3px;
  flex-shrink: 0;
}

.level-tag.level-1 { background: rgba(255, 77, 79, 0.2); color: #ff7875; border: 1px solid rgba(255, 77, 79, 0.4); }
.level-tag.level-2 { background: rgba(250, 140, 22, 0.2); color: #ffc069; border: 1px solid rgba(250, 140, 22, 0.4); }
.level-tag.level-3 { background: rgba(250, 219, 20, 0.2); color: #fffb8f; border: 1px solid rgba(250, 219, 20, 0.4); }
.level-tag.level-4 { background: rgba(24, 144, 255, 0.2); color: #69c0ff; border: 1px solid rgba(24, 144, 255, 0.4); }

.event-name {
  font-size: 12px;
  color: #fff;
  font-weight: 500;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-chip {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 10px;
  flex-shrink: 0;
}
.status-chip.handling { background: rgba(245, 34, 45, 0.2); color: #ff7875; border: 1px solid rgba(245, 34, 45, 0.4); }
.status-chip.pending { background: rgba(250, 140, 22, 0.2); color: #ffc069; border: 1px solid rgba(250, 140, 22, 0.4); }
.status-chip.done { background: rgba(82, 196, 26, 0.2); color: #95de64; border: 1px solid rgba(82, 196, 26, 0.4); }

.event-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.65);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 3px;
}

.meta-item.time {
  margin-left: auto;
  color: rgba(0, 240, 255, 0.8);
  font-family: monospace;
}

.event-progress-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-track {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #00f0ff, #52c41a);
  border-radius: 2px;
  transition: width 0.4s ease;
}

.progress-text {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
  font-family: monospace;
  width: 28px;
  text-align: right;
}

.event-actions {
  display: flex;
  gap: 6px;
  margin-top: 2px;
}

.action-btn {
  flex: 1;
  padding: 3px 0;
  font-size: 10px;
  color: #00f0ff;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(0, 240, 255, 0.2);
  color: #fff;
  border-color: #00f0ff;
  box-shadow: 0 0 6px rgba(0, 240, 255, 0.3);
}
</style>
