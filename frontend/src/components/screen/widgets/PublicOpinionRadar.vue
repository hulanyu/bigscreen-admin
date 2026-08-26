<template>
  <div class="opinion-radar-wrapper">
    <!-- 舆情总体态势指标 -->
    <div class="opinion-kpi-row">
      <div class="kpi-cell">
        <span class="kpi-num total">{{ opinionData.totalVolume || '1.25' }}<small>万</small></span>
        <span class="kpi-lbl">24h舆情总量</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-num positive">{{ opinionData.positiveRate || 76.5 }}%</span>
        <span class="kpi-lbl">正面平稳率</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-num sensitive">{{ opinionData.sensitiveCount || 18 }}</span>
        <span class="kpi-lbl">敏感线索</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-num response">{{ opinionData.responseRate || 96.2 }}%</span>
        <span class="kpi-lbl">快速响应率</span>
      </div>
    </div>

    <!-- 热点关键词排行榜 -->
    <div class="section-title-bar">
      <span class="sec-title">🔥 群众关切与热搜排行</span>
      <span class="sec-tag">即时榜单</span>
    </div>
    <div class="hot-topics-list">
      <div
        v-for="(item, idx) in opinionData.hotTopics"
        :key="idx"
        class="topic-item"
      >
        <span :class="['rank-badge', `top-${idx + 1}`]">{{ idx + 1 }}</span>
        <span class="topic-title" :title="item.title">{{ item.title }}</span>
        <span class="topic-heat">🔥 {{ item.heat }}</span>
      </div>
    </div>

    <!-- 群众实时求助与社情民意流转 -->
    <div class="section-title-bar">
      <span class="sec-title">📢 群众求助与网民诉求流转</span>
      <span class="sec-tag">工单闭环</span>
    </div>
    <div class="appeals-scroll-list">
      <div
        v-for="appeal in opinionData.appeals"
        :key="appeal.id"
        class="appeal-card"
      >
        <div class="appeal-top">
          <span class="appeal-user">{{ appeal.user }}</span>
          <span :class="['appeal-status', appeal.status === '已转办' ? 'done' : 'handling']">
            {{ appeal.status }}
          </span>
        </div>
        <div class="appeal-content" :title="appeal.content">{{ appeal.content }}</div>
        <div class="appeal-bot">
          <span class="appeal-loc">📍 {{ appeal.location }}</span>
          <span class="appeal-time">{{ appeal.time }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface HotTopic {
  title: string
  heat: string | number
}

export interface AppealItem {
  id: string
  user: string
  content: string
  location: string
  status: string
  time: string
}

export interface PublicOpinionData {
  totalVolume?: string
  positiveRate?: number
  sensitiveCount?: number
  responseRate?: number
  hotTopics: HotTopic[]
  appeals: AppealItem[]
}

const props = defineProps<{
  data?: Partial<PublicOpinionData>
  config?: Record<string, any>
}>()

const defaultData: PublicOpinionData = {
  totalVolume: '1.25',
  positiveRate: 76.5,
  sensitiveCount: 18,
  responseRate: 96.2,
  hotTopics: [
    { title: '天府大道暴雨积水应急抢险进度', heat: '8.9w' },
    { title: '高新区地铁与公交临时运行调整公告', heat: '6.4w' },
    { title: '中和街道排水泵站紧急抽排作业', heat: '4.8w' },
    { title: '气象台发布暴雨橙色预警信号', heat: '3.9w' },
  ],
  appeals: [
    {
      id: 'a1',
      user: '市民*女士 (138****1234)',
      content: '天府二街剑南大道交汇处路面积水已过膝盖，车辆涉水熄火求助',
      location: '桂溪街道天府二街',
      status: '处置中',
      time: '09:25',
    },
    {
      id: 'a2',
      user: '网民*先生 (139****8899)',
      content: '小区地下车库入口沙袋不足，请求支援移动抽水泵',
      location: '中和街道中柏路某小区',
      status: '已转办',
      time: '09:12',
    },
  ],
}

const opinionData = computed<PublicOpinionData>(() => {
  return {
    ...defaultData,
    ...props.data,
    hotTopics: props.data?.hotTopics || defaultData.hotTopics,
    appeals: props.data?.appeals || defaultData.appeals,
  }
})
</script>

<style scoped>
.opinion-radar-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  gap: 8px;
  overflow: hidden;
}

/* 舆情 KPI */
.opinion-kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  flex-shrink: 0;
}

.kpi-cell {
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 3px;
  text-align: center;
  display: flex;
  flex-direction: column;
}

.kpi-num {
  font-family: 'DIN Alternate', monospace, sans-serif;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
}

.kpi-num small {
  font-size: 10px;
  font-weight: normal;
  margin-left: 2px;
}

.kpi-num.total { color: #00f0ff; }
.kpi-num.positive { color: #52c41a; }
.kpi-num.sensitive { color: #ff4d4f; }
.kpi-num.response { color: #fa8c16; }

.kpi-lbl {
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

/* 热点话题列表 */
.hot-topics-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
}

.topic-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 20, 45, 0.45);
  border-radius: 3px;
  padding: 3px 6px;
}

.rank-badge {
  font-family: monospace;
  font-size: 10px;
  font-weight: 700;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  flex-shrink: 0;
}

.rank-badge.top-1 { background: #ff4d4f; color: #fff; box-shadow: 0 0 4px #ff4d4f; }
.rank-badge.top-2 { background: #fa8c16; color: #fff; }
.rank-badge.top-3 { background: #fadb14; color: #000; }

.topic-title {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topic-heat {
  font-size: 10px;
  color: #fa8c16;
  font-family: monospace;
  flex-shrink: 0;
}

/* 诉求列表 */
.appeals-scroll-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}

.appeals-scroll-list::-webkit-scrollbar {
  width: 3px;
}
.appeals-scroll-list::-webkit-scrollbar-thumb {
  background: rgba(0, 240, 255, 0.2);
  border-radius: 2px;
}

.appeal-card {
  background: rgba(7, 24, 48, 0.65);
  border: 1px solid rgba(0, 240, 255, 0.15);
  border-radius: 4px;
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.appeal-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.appeal-user {
  font-size: 10px;
  color: #00f0ff;
  font-weight: 500;
}

.appeal-status {
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 6px;
}
.appeal-status.done { background: rgba(82, 196, 26, 0.2); color: #95de64; }
.appeal-status.handling { background: rgba(250, 140, 22, 0.2); color: #ffc069; }

.appeal-content {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.appeal-bot {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.45);
  margin-top: 2px;
}
</style>
