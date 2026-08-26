import type { Component } from 'vue'
import NumberFlapper from './NumberFlapper.vue'
import TrendLineChart from './TrendLineChart.vue'
import RankBarChart from './RankBarChart.vue'
import CategoryPieChart from './CategoryPieChart.vue'
import ScrollTable from './ScrollTable.vue'
import CenterOverview from './CenterOverview.vue'
import MapGeoFly from './MapGeoFly.vue'
import VideoMonitor from './VideoMonitor.vue'
import GaugeDashboard from './GaugeDashboard.vue'
import WeatherEnvCard from './WeatherEnvCard.vue'
import EmergencyEventCard from './EmergencyEventCard.vue'
import CityLifelineCard from './CityLifelineCard.vue'
import EmergencyResourceMatrix from './EmergencyResourceMatrix.vue'
import PublicOpinionRadar from './PublicOpinionRadar.vue'
import AiPatrolMonitor from './AiPatrolMonitor.vue'
import type { SlotPosition, SlotConfig, WidgetCategory } from '@/types/screen'

export interface WidgetMeta {
  type: string
  name: string
  category: WidgetCategory
  description: string
  component: Component
  defaultTitle: string
}

export const widgetRegistry: Record<string, WidgetMeta> = {
  MapGeoFly: {
    type: 'MapGeoFly',
    name: '空间态势地图',
    category: 'map',
    description: '全域网格空间拓扑、动态粒子飞线、水波纹发光点与应急图层',
    component: MapGeoFly,
    defaultTitle: '全域空间网络态势感知',
  },
  EmergencyEventCard: {
    type: 'EmergencyEventCard',
    name: '突发事件调度看板',
    category: 'emergency',
    description: 'Ⅰ~Ⅳ级事件分级分类统计、流转处置进度、提级与一键催办',
    component: EmergencyEventCard,
    defaultTitle: '突发事件调度与工单进展',
  },
  CityLifelineCard: {
    type: 'CityLifelineCard',
    name: '城市生命线监测',
    category: 'emergency',
    description: '水电气网四维生命线健康度、河流水情警戒线与易涝积水深度',
    component: CityLifelineCard,
    defaultTitle: '城市生命线与管网水文监测',
  },
  EmergencyResourceMatrix: {
    type: 'EmergencyResourceMatrix',
    name: '应急队伍与物资装备',
    category: 'emergency',
    description: '救援抢险队伍执勤态势、抽水泵车与防汛物资储备、避难所负荷',
    component: EmergencyResourceMatrix,
    defaultTitle: '应急队伍与物资装备矩阵',
  },
  PublicOpinionRadar: {
    type: 'PublicOpinionRadar',
    name: '舆情社情与民意热点',
    category: 'metric',
    description: '24小时舆情声量趋势、情绪分析、热搜排行榜与群众求助流转',
    component: PublicOpinionRadar,
    defaultTitle: '舆情社情与民意热点分析',
  },
  AiPatrolMonitor: {
    type: 'AiPatrolMonitor',
    name: 'AI视频巡视与物联遥测',
    category: 'ai',
    description: '边缘视频AI隐患识别抓拍、置信度标注与市政IoT传感器网格',
    component: AiPatrolMonitor,
    defaultTitle: 'AI智能巡视与多维物联感知',
  },
  VideoMonitor: {
    type: 'VideoMonitor',
    name: '视频监控流',
    category: 'media',
    description: '多路分屏视频监控、REC红灯、毫秒时间水印与AI识别框',
    component: VideoMonitor,
    defaultTitle: '安防与园区实时监控',
  },
  GaugeDashboard: {
    type: 'GaugeDashboard',
    name: '科技风仪表盘',
    category: 'chart',
    description: '发光多段刻度圆环、安全阈值与实时负荷规',
    component: GaugeDashboard,
    defaultTitle: '算力与核心能效负荷',
  },
  WeatherEnvCard: {
    type: 'WeatherEnvCard',
    name: '气象环境感知',
    category: 'metric',
    description: '温湿度、AQI空气质量、风力风向与未来气温时段预报',
    component: WeatherEnvCard,
    defaultTitle: '园区微环境与实时气象',
  },
  NumberFlapper: {
    type: 'NumberFlapper',
    name: '核心指标卡',
    category: 'metric',
    description: '展示关键业务数据、增长率与单位',
    component: NumberFlapper,
    defaultTitle: '实时核心指标',
  },
  TrendLineChart: {
    type: 'TrendLineChart',
    name: '趋势折线图',
    category: 'chart',
    description: '双轴渐变平滑折线流量与并发趋势',
    component: TrendLineChart,
    defaultTitle: '24小时流量并发走势',
  },
  RankBarChart: {
    type: 'RankBarChart',
    name: '排名柱状图',
    category: 'chart',
    description: '横向胶囊柱状图与排名高亮',
    component: RankBarChart,
    defaultTitle: '各节点业务负荷排名',
  },
  CategoryPieChart: {
    type: 'CategoryPieChart',
    name: '分类环形图',
    category: 'chart',
    description: '3D质感分类占比环形与总数展示',
    component: CategoryPieChart,
    defaultTitle: '全网智能设备类型分布',
  },
  ScrollTable: {
    type: 'ScrollTable',
    name: '轮播滚动列表',
    category: 'table',
    description: '无缝平滑自动滚动的实时告警列表',
    component: ScrollTable,
    defaultTitle: '实时告警与事件监控',
  },
  CenterOverview: {
    type: 'CenterOverview',
    name: '态势总览中心',
    category: 'metric',
    description: '核心矩阵指标群与多维雷达感知',
    component: CenterOverview,
    defaultTitle: '智能综合态势总览',
  },
}

/** 获取默认的七插槽高质量预设布局（以地图为核心） */
export function getDefaultSevenSlots(): Record<SlotPosition, SlotConfig> {
  return {
    leftTop: {
      component: 'NumberFlapper',
      props: { title: '实时运营指标' },
      dataSource: { type: 'static' },
    },
    leftMiddle: {
      component: 'TrendLineChart',
      props: { title: '网络流量并发趋势' },
      dataSource: { type: 'static' },
    },
    leftBottom: {
      component: 'RankBarChart',
      props: { title: '各运营中心效能排名' },
      dataSource: { type: 'static' },
    },
    center: {
      component: 'MapGeoFly',
      props: { title: '全域空间网络态势感知' },
      dataSource: { type: 'static' },
    },
    rightTop: {
      component: 'VideoMonitor',
      props: { title: '安防与园区实时监控' },
      dataSource: { type: 'static' },
    },
    rightMiddle: {
      component: 'ScrollTable',
      props: { title: '实时告警事件预警' },
      dataSource: { type: 'static' },
    },
    rightBottom: {
      component: 'GaugeDashboard',
      props: { title: '算力核心能效负荷' },
      dataSource: { type: 'static' },
    },
  }
}

/** 获取纯净的七插槽空白自定义布局（所有插槽初始为 null） */
export function getEmptySevenSlots(): Record<SlotPosition, SlotConfig | null> {
  return {
    leftTop: null,
    leftMiddle: null,
    leftBottom: null,
    center: null,
    rightTop: null,
    rightMiddle: null,
    rightBottom: null,
  }
}

