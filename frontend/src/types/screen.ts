/**
 * 大屏管理 - 核心类型定义
 */

// 大屏状态
export type ScreenStatus = 'draft' | 'published' | 'offline'

// 七个插槽位置
export type SlotPosition =
  | 'leftTop'
  | 'leftMiddle'
  | 'leftBottom'
  | 'center'
  | 'rightTop'
  | 'rightMiddle'
  | 'rightBottom'

// 物料组件分类
export type WidgetCategory = 'chart' | 'map' | 'media' | 'metric' | 'table' | 'emergency' | 'ai' | 'iot'

// 地图点位与飞线数据结构
export interface MapPointData {
  name: string
  coord: [number, number] // [经度, 纬度]
  value: number
  throughput?: string     // 吞吐量
  status?: 'normal' | 'warning' | 'critical'
}

export interface MapFlyLineData {
  from: string
  to: string
  coords: [[number, number], [number, number]]
  value?: number
}

// 视频监控通道配置
export interface CameraChannel {
  id: string
  name: string
  location: string
  streamUrl?: string
  status: 'online' | 'offline' | 'alert'
  resolution?: string
  fps?: number
}

// 仪表盘数据结构
export interface GaugeData {
  value: number
  min?: number
  max?: number
  unit?: string
  title?: string
  thresholds?: Array<{ value: number; color: string }>
}

// 气象与环境微态势数据
export interface WeatherData {
  city: string
  temperature: number
  weather: string
  humidity: number
  aqi: number
  aqiLevel: string
  windSpeed: string
  trend?: Array<{ time: string; temp: number }>
}

// 插槽配置
export interface SlotConfig {
  component: string           // 组件类型标识
  props: Record<string, any>  // 组件属性（标题、颜色等）
  dataSource: DataSourceConfig // 数据源配置
}

// 数据源配置
export interface DataSourceConfig {
  type: 'static' | 'api'      // 数据来源类型
  url?: string                // API 地址
  method?: string             // 请求方法
  params?: Record<string, any>// 请求参数
  interval?: number           // 刷新间隔（秒）
  staticData?: any            // 静态数据
}

// 网格排版布局类型
export type LayoutType =
  | 'classic-3-1-3'
  | 'grid-2-1-2'
  | 'grid-2x2'
  | 'grid-3x2'
  | 'equal-3col'
  | 'hero-center-bottom'
  | 'grid-3x3'

// 结构化大屏布局配置
export interface ScreenLayoutConfig {
  type?: LayoutType | string
  slots: Record<string, SlotConfig | null>
}

// 大屏页面
export interface ScreenPage {
  id?: number
  name: string                // 大屏名称
  description?: string        // 描述
  status: ScreenStatus        // 状态
  width: number               // 画布宽度
  height: number              // 画布高度
  bgColor: string             // 背景色
  layout: ScreenLayoutConfig | Record<string, SlotConfig | null> | any  // 插槽布局配置
  version: number             // 版本号（发布时+1）
  createTime?: string
  updateTime?: string
}

// 列表查询参数
export interface ScreenQuery {
  name?: string
  status?: ScreenStatus
  pageNum: number
  pageSize: number
}

// 分页响应
export interface PageResult<T> {
  records: T[]
  total: number
  pageNum: number
  pageSize: number
}

// API 通用响应
export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

