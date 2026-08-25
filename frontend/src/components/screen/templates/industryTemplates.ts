import type { SlotPosition, SlotConfig } from '@/types/screen'

export interface IndustryTemplate {
  id: string
  name: string
  tag: string
  icon: string
  color: string
  description: string
  bgColor: string
  width: number
  height: number
  layout: Record<SlotPosition, SlotConfig>
}

export const industryTemplates: IndustryTemplate[] = [
  {
    id: 'traffic-command',
    name: '智慧交通指挥调度中枢',
    tag: '智慧交通',
    icon: '🚗',
    color: '#00f0ff',
    description: '城市路网空间拓扑、路口AI监控抓拍、早晚高峰流量走势与干道拥堵排名',
    bgColor: '#08162f',
    width: 1920,
    height: 1080,
    layout: {
      leftTop: {
        component: 'NumberFlapper',
        props: { title: '路网通行核心指数' },
        dataSource: {
          type: 'static',
          staticData: {
            total: '92.4%',
            label: '城市路网平均畅通率',
            unit: '',
            grow: 3.2,
            metrics: [
              { label: '在途车辆', value: '18.4', unit: '万辆' },
              { label: '平均时速', value: '42.6', unit: 'km/h' },
              { label: '拥堵延时', value: '1.28', unit: '指数' },
            ],
          },
        },
      },
      leftMiddle: {
        component: 'TrendLineChart',
        props: { title: '24小时早晚高峰车流量走势' },
        dataSource: {
          type: 'static',
          staticData: {
            categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '18:00', '20:00', '24:00'],
            series: [
              { name: '主干道进城流量', data: [800, 450, 6800, 4200, 5600, 7800, 5100, 1900], color: '#00f0ff' },
              { name: '快速路出城流量', data: [600, 320, 4900, 3800, 6200, 8200, 4600, 1500], color: '#faad14' },
            ],
          },
        },
      },
      leftBottom: {
        component: 'RankBarChart',
        props: { title: '核心拥堵干道与交叉口排名' },
        dataSource: {
          type: 'static',
          staticData: [
            { name: '深南大道·华强北立交', value: 92, percentage: 92 },
            { name: '滨海大道·科技园路段', value: 86, percentage: 86 },
            { name: '北环大道·彩田立交', value: 78, percentage: 78 },
            { name: '月亮湾大道·港口段', value: 71, percentage: 71 },
            { name: '侨香路·侨城东路口', value: 65, percentage: 65 },
          ],
        },
      },
      center: {
        component: 'MapGeoFly',
        props: { title: '全域智慧交通空间骨干路网拓扑' },
        dataSource: { type: 'static' },
      },
      rightTop: {
        component: 'VideoMonitor',
        props: { title: '重点路口多路交通视频监控' },
        dataSource: {
          type: 'static',
          staticData: {
            channels: [
              { id: 'TRAF-01', name: '深南大道路口抓拍', location: '华强北十字路口', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'TRAF-02', name: '滨海快速高空球机', location: '后海立交北侧', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'TRAF-03', name: '北环高速卡口', location: '彩田收费站', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'TRAF-04', name: '隧道出入口监控', location: '塘朗山隧道东口', status: 'online', resolution: '4K', fps: 60 },
            ],
          },
        },
      },
      rightMiddle: {
        component: 'ScrollTable',
        props: { title: '突发交通事故与拥堵警情流水' },
        dataSource: {
          type: 'static',
          staticData: [
            { time: '11:15:20', device: '深南科技立交', msg: '追尾事故占道，交警已出发处置', level: '严重' },
            { time: '11:12:05', device: '滨河大道东行', msg: '车流量激增，建议外围绕行', level: '警告' },
            { time: '11:08:44', device: '北环彩田立交', msg: '信号灯绿波带智能调优已下发', level: '提示' },
            { time: '11:01:10', device: '沙河西路南段', msg: '道路施工完成，已恢复双向通行', level: '正常' },
          ],
        },
      },
      rightBottom: {
        component: 'GaugeDashboard',
        props: { title: '全市主干道路平均车速' },
        dataSource: {
          type: 'static',
          staticData: { value: 46.8, min: 0, max: 100, unit: 'km/h', title: '主干道车速' },
        },
      },
    },
  },
  {
    id: 'dcim-monitor',
    name: '数字机房动环监控大屏',
    tag: '机房动环',
    icon: '🖥️',
    color: '#722ed1',
    description: 'IDC数据中心算力态势、精密空调微生态、动力UPS用电与温湿度越限告警',
    bgColor: '#061124',
    width: 1920,
    height: 1080,
    layout: {
      leftTop: {
        component: 'NumberFlapper',
        props: { title: 'IDC 能效与运行指标' },
        dataSource: {
          type: 'static',
          staticData: {
            total: '1.18',
            label: '数据中心实时 PUE 指数',
            unit: '',
            grow: -1.8,
            metrics: [
              { label: '机房总功率', value: '4280', unit: 'kW' },
              { label: 'UPS后备', value: '98.5', unit: '%' },
              { label: '在线机柜', value: '840', unit: '架' },
            ],
          },
        },
      },
      leftMiddle: {
        component: 'TrendLineChart',
        props: { title: '主路配电三相用电功率走势' },
        dataSource: {
          type: 'static',
          staticData: {
            categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
            series: [
              { name: 'A路动力母线 (kW)', data: [2100, 2050, 2800, 3600, 3900, 3200, 2400], color: '#722ed1' },
              { name: 'B路冗余母线 (kW)', data: [1950, 1900, 2600, 3400, 3700, 3050, 2200], color: '#00f0ff' },
            ],
          },
        },
      },
      leftBottom: {
        component: 'RankBarChart',
        props: { title: '高密机柜列排热负荷排名' },
        dataSource: {
          type: 'static',
          staticData: [
            { name: 'AI训练集群A区-08', value: 94, percentage: 94 },
            { name: 'GPU云算力B区-03', value: 89, percentage: 89 },
            { name: '高性能存储C区-12', value: 76, percentage: 76 },
            { name: '核心交换机机柜-01', value: 68, percentage: 68 },
            { name: '虚拟化机房D区-06', value: 55, percentage: 55 },
          ],
        },
      },
      center: {
        component: 'CenterOverview',
        props: { title: 'IDC 全域算力与动力态势感知' },
        dataSource: { type: 'static' },
      },
      rightTop: {
        component: 'VideoMonitor',
        props: { title: 'IDC 配电间与冷通道巡检监控' },
        dataSource: {
          type: 'static',
          staticData: {
            channels: [
              { id: 'DC-01', name: 'A栋冷通道高清枪机', location: '主楼2F A区冷通道', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'DC-02', name: '高压配电房球机', location: '主楼B1层高压配电室', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'DC-03', name: 'UPS电池舱巡检', location: '东侧动力机房2号舱', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'DC-04', name: '柴油发电机组房', location: '后勤动力中心', status: 'online', resolution: '1080P', fps: 30 },
            ],
          },
        },
      },
      rightMiddle: {
        component: 'ScrollTable',
        props: { title: '机房温湿度与断路器事件流水' },
        dataSource: {
          type: 'static',
          staticData: [
            { time: '11:18:02', device: '冷通道A-04', msg: '精密空调设定回风温度下调至 22°C', level: '提示' },
            { time: '11:15:30', device: 'UPS-2B 主机', msg: '自检完成，电池组充放电正常', level: '正常' },
            { time: '11:09:12', device: '水冷冷水机组#1', msg: '冷冻水供水温度恒定在 7.2°C', level: '正常' },
            { time: '10:55:04', device: '配电母线监测仪', msg: 'A相电压波动微调已补偿', level: '提示' },
          ],
        },
      },
      rightBottom: {
        component: 'GaugeDashboard',
        props: { title: 'IDC 综合用电负荷率' },
        dataSource: {
          type: 'static',
          staticData: { value: 74.2, min: 0, max: 100, unit: '%', title: '用电负荷率' },
        },
      },
    },
  },
  {
    id: 'smart-water',
    name: '智慧水务水网调度总览',
    tag: '智慧水务',
    icon: '💧',
    color: '#13c2c2',
    description: '全流域水网管线拓扑、水厂供水流量与水压、水质达标监测与泵站安防监控',
    bgColor: '#051b2c',
    width: 1920,
    height: 1080,
    layout: {
      leftTop: {
        component: 'NumberFlapper',
        props: { title: '全市供排水核心指标' },
        dataSource: {
          type: 'static',
          staticData: {
            total: '168.5',
            label: '今日供水总量 (万m³)',
            unit: '',
            grow: 2.4,
            metrics: [
              { label: '管网漏损率', value: '7.8', unit: '%' },
              { label: '出厂水质', value: '100', unit: '%' },
              { label: '在运行泵站', value: '38', unit: '座' },
            ],
          },
        },
      },
      leftMiddle: {
        component: 'TrendLineChart',
        props: { title: '各大自来水厂出水流量与水压' },
        dataSource: {
          type: 'static',
          staticData: {
            categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
            series: [
              { name: '第一水厂流量 (m³/h)', data: [1200, 950, 4800, 3600, 4200, 5600, 2100], color: '#00f0ff' },
              { name: '东部新区水厂 (m³/h)', data: [900, 700, 3900, 2900, 3600, 4800, 1800], color: '#52c41a' },
            ],
          },
        },
      },
      leftBottom: {
        component: 'RankBarChart',
        props: { title: '各供水片区瞬时用水量排名' },
        dataSource: {
          type: 'static',
          staticData: [
            { name: '高新科技园区', value: 92, percentage: 92 },
            { name: '核心商业商务区', value: 84, percentage: 84 },
            { name: '大型居住社区A区', value: 77, percentage: 77 },
            { name: '滨海工业物流区', value: 65, percentage: 65 },
            { name: '生态文旅示范区', value: 48, percentage: 48 },
          ],
        },
      },
      center: {
        component: 'MapGeoFly',
        props: { title: '全流域供排水管网拓扑调度总览' },
        dataSource: { type: 'static' },
      },
      rightTop: {
        component: 'VideoMonitor',
        props: { title: '水源地水库与加压泵站实时监控' },
        dataSource: {
          type: 'static',
          staticData: {
            channels: [
              { id: 'WAT-01', name: '水库主坝高空全景', location: '中心水库坝首', status: 'online', resolution: '4K', fps: 30 },
              { id: 'WAT-02', name: '深南加压泵站机组', location: '1号加压泵房', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'WAT-03', name: '取水口水质监测点', location: '东江取水泵站', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'WAT-04', name: '污水净化出水口', location: '生态净水厂排放渠', status: 'online', resolution: '1080P', fps: 30 },
            ],
          },
        },
      },
      rightMiddle: {
        component: 'ScrollTable',
        props: { title: '水质异动与管网巡检事件' },
        dataSource: {
          type: 'static',
          staticData: [
            { time: '11:20:10', device: '科技南路节点', msg: '末端管网水压稳定在 0.35 MPa', level: '正常' },
            { time: '11:16:40', device: '中心水库监测站', msg: '余氯及浊度指标均优于国家标准', level: '正常' },
            { time: '11:05:18', device: '滨海大道管线', msg: '智能听音仪完成地下管网无损巡检', level: '提示' },
            { time: '10:48:22', device: '加压泵组#2', msg: '变频调速自动下发响应晚高峰', level: '提示' },
          ],
        },
      },
      rightBottom: {
        component: 'CategoryPieChart',
        props: { title: '城市水资源用水用途分类占比' },
        dataSource: {
          type: 'static',
          staticData: [
            { name: '居民生活用水', value: 48 },
            { name: '工业生产用水', value: 26 },
            { name: '商业及服务业', value: 18 },
            { name: '市政绿化环卫', value: 8 },
          ],
        },
      },
    },
  },
  {
    id: 'clean-energy',
    name: '绿色低碳源网荷储中枢',
    tag: '新能源',
    icon: '⚡',
    color: '#52c41a',
    description: '园区气象日光辐射环境、分布式光伏发电、储能SOC充放电与绿电消纳渗透率',
    bgColor: '#071f28',
    width: 1920,
    height: 1080,
    layout: {
      leftTop: {
        component: 'NumberFlapper',
        props: { title: '绿电发电与减碳核心指标' },
        dataSource: {
          type: 'static',
          staticData: {
            total: '382.6',
            label: '今日绿电总发电量 (MWh)',
            unit: '',
            grow: 8.5,
            metrics: [
              { label: '等效减碳', value: '312', unit: '吨' },
              { label: '储能SOC', value: '82.4', unit: '%' },
              { label: '绿电渗透', value: '45.8', unit: '%' },
            ],
          },
        },
      },
      leftMiddle: {
        component: 'TrendLineChart',
        props: { title: '源网荷储实时功率平衡走势' },
        dataSource: {
          type: 'static',
          staticData: {
            categories: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
            series: [
              { name: '光伏实时出力 (MW)', data: [2.5, 12.8, 38.4, 48.2, 45.1, 28.6, 8.2, 0], color: '#faad14' },
              { name: '园区总负荷需求 (MW)', data: [18.2, 28.5, 36.4, 42.1, 41.2, 38.4, 32.1, 24.5], color: '#00f0ff' },
            ],
          },
        },
      },
      leftBottom: {
        component: 'RankBarChart',
        props: { title: '各园区屋顶分布式光伏排行' },
        dataSource: {
          type: 'static',
          staticData: [
            { name: '智能制造A区屋顶光伏', value: 95, percentage: 95 },
            { name: '研发总部大厦B座BIPV', value: 88, percentage: 88 },
            { name: '智慧立体仓储光伏阵列', value: 82, percentage: 82 },
            { name: '光储充一体化示范站', value: 74, percentage: 74 },
            { name: '生态停车场光伏车棚', value: 62, percentage: 62 },
          ],
        },
      },
      center: {
        component: 'WeatherEnvCard',
        props: { title: '园区微环境与太阳辐照气象感知' },
        dataSource: {
          type: 'static',
          staticData: {
            city: '清洁能源生态示范区',
            temperature: 28,
            weather: '晴朗微风',
            humidity: 52,
            aqi: 18,
            aqiLevel: '优',
            windSpeed: '南风 2级 (辐照度 880 W/㎡)',
          },
        },
      },
      rightTop: {
        component: 'VideoMonitor',
        props: { title: '光伏电站与储能舱高空巡检监控' },
        dataSource: {
          type: 'static',
          staticData: {
            channels: [
              { id: 'SOLAR-01', name: '屋顶光伏阵列全景鹰眼', location: '研发大厦楼顶', status: 'online', resolution: '4K', fps: 60 },
              { id: 'SOLAR-02', name: '储能电池集装箱监控', location: '储能电站1号舱', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'SOLAR-03', name: '逆变升压一体机舱', location: '配电中心东侧', status: 'online', resolution: '1080P', fps: 30 },
              { id: 'SOLAR-04', name: '超充充电桩车位', location: '1号超级充电站', status: 'online', resolution: '1080P', fps: 30 },
            ],
          },
        },
      },
      rightMiddle: {
        component: 'ScrollTable',
        props: { title: '电网调频与设备健康告警流水' },
        dataSource: {
          type: 'static',
          staticData: [
            { time: '11:22:15', device: '储能逆变器#4', msg: '自动执行调频指令，瞬时响应 1.2MW', level: '提示' },
            { time: '11:18:04', device: '光伏组串监测仪', msg: '汇流箱防雷器状态正常', level: '正常' },
            { time: '11:10:50', device: '储能电池BMS', msg: '电芯温差保持在 1.5°C 极佳范围', level: '正常' },
            { time: '10:58:33', device: '双向变流器PCS', msg: '削峰填谷策略已自动执行完成', level: '提示' },
          ],
        },
      },
      rightBottom: {
        component: 'GaugeDashboard',
        props: { title: '园区绿电消纳渗透率' },
        dataSource: {
          type: 'static',
          staticData: { value: 68.4, min: 0, max: 100, unit: '%', title: '绿电消纳率' },
        },
      },
    },
  },
]

export function getTemplateById(id: string): IndustryTemplate | undefined {
  return industryTemplates.find((t) => t.id === id)
}
