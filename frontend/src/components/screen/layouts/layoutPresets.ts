import type { LayoutType, SlotConfig } from '@/types/screen'

export interface LayoutSlotDef {
  key: string
  name: string
}

export interface LayoutPreset {
  id: LayoutType
  name: string
  icon: string
  tag: string
  description: string
  slots: LayoutSlotDef[]
  slotNameMap: Record<string, string>
}

export const layoutPresets: LayoutPreset[] = [
  {
    id: 'classic-3-1-3',
    name: '经典七插槽 (3-1-3)',
    icon: '🏛️',
    tag: '指挥态势推荐',
    description: '左3中1右3，中间核心主屏，两侧各3个数据卡片',
    slots: [
      { key: 'leftTop', name: '左上一' },
      { key: 'leftMiddle', name: '左中二' },
      { key: 'leftBottom', name: '左下一' },
      { key: 'center', name: '中间核心区' },
      { key: 'rightTop', name: '右上一' },
      { key: 'rightMiddle', name: '右中二' },
      { key: 'rightBottom', name: '右下一' },
    ],
    slotNameMap: {
      leftTop: '左上一',
      leftMiddle: '左中二',
      leftBottom: '左下一',
      center: '中间核心区',
      rightTop: '右上一',
      rightMiddle: '右中二',
      rightBottom: '右下一',
    },
  },
  {
    id: 'grid-2-1-2',
    name: '双翼中核 (2-1-2)',
    icon: '⚡',
    tag: '大模型/核心居中',
    description: '左2中1右2，中间超大核心展区，两侧各2个扩展卡片',
    slots: [
      { key: 'leftTop', name: '左上区' },
      { key: 'leftBottom', name: '左下区' },
      { key: 'center', name: '中央超大核心区' },
      { key: 'rightTop', name: '右上区' },
      { key: 'rightBottom', name: '右下区' },
    ],
    slotNameMap: {
      leftTop: '左上区',
      leftBottom: '左下区',
      center: '中央超大核心区',
      rightTop: '右上区',
      rightBottom: '右下区',
    },
  },
  {
    id: 'grid-2x2',
    name: '四等分大矩阵 (2×2)',
    icon: '📊',
    tag: '四分屏/象限对比',
    description: '2行2列等分大卡片矩阵，适合重点多维指标并列对比',
    slots: [
      { key: 'grid1', name: '左上象限' },
      { key: 'grid2', name: '右上象限' },
      { key: 'grid3', name: '左下象限' },
      { key: 'grid4', name: '右下象限' },
    ],
    slotNameMap: {
      grid1: '左上象限',
      grid2: '右上象限',
      grid3: '左下象限',
      grid4: '右下象限',
    },
  },
  {
    id: 'grid-3x2',
    name: '六等分矩阵 (3×2)',
    icon: '🗂️',
    tag: '多业务综合看板',
    description: '2行3列等分网格，多部门多业务并列平铺展示',
    slots: [
      { key: 'grid1', name: '第1区 (左上)' },
      { key: 'grid2', name: '第2区 (中上)' },
      { key: 'grid3', name: '第3区 (右上)' },
      { key: 'grid4', name: '第4区 (左下)' },
      { key: 'grid5', name: '第5区 (中下)' },
      { key: 'grid6', name: '第6区 (右下)' },
    ],
    slotNameMap: {
      grid1: '第1区 (左上)',
      grid2: '第2区 (中上)',
      grid3: '第3区 (右上)',
      grid4: '第4区 (左下)',
      grid5: '第5区 (中下)',
      grid6: '第6区 (右下)',
    },
  },
  {
    id: 'equal-3col',
    name: '均衡三列 (2-2-2)',
    icon: '⚖️',
    tag: '三中心并列',
    description: '等宽3列，每列上下2个卡片（共6插槽）',
    slots: [
      { key: 'col1Top', name: '左列上' },
      { key: 'col1Bottom', name: '左列下' },
      { key: 'col2Top', name: '中列上' },
      { key: 'col2Bottom', name: '中列下' },
      { key: 'col3Top', name: '右列上' },
      { key: 'col3Bottom', name: '右列下' },
    ],
    slotNameMap: {
      col1Top: '左列上',
      col1Bottom: '左列下',
      col2Top: '中列上',
      col2Bottom: '中列下',
      col3Top: '右列上',
      col3Bottom: '右列下',
    },
  },
  {
    id: 'hero-center-bottom',
    name: '巨幕主核+底栏 (1+4)',
    icon: '🚀',
    tag: '全景指挥遥测',
    description: '上方65%超大主屏幕，下方4个横向子指标与遥测参数栏',
    slots: [
      { key: 'heroCenter', name: '上方全景主屏幕' },
      { key: 'bottom1', name: '底部指标一' },
      { key: 'bottom2', name: '底部指标二' },
      { key: 'bottom3', name: '底部指标三' },
      { key: 'bottom4', name: '底部指标四' },
    ],
    slotNameMap: {
      heroCenter: '上方全景主屏幕',
      bottom1: '底部指标一',
      bottom2: '底部指标二',
      bottom3: '底部指标三',
      bottom4: '底部指标四',
    },
  },
  {
    id: 'grid-3x3',
    name: '九宫格矩阵 (3×3)',
    icon: '🔮',
    tag: '多路视频巡检',
    description: '3行3列高密矩阵，适合多路视频流或细分微态势监控',
    slots: [
      { key: 'grid1', name: '格位 1' },
      { key: 'grid2', name: '格位 2' },
      { key: 'grid3', name: '格位 3' },
      { key: 'grid4', name: '格位 4' },
      { key: 'grid5', name: '格位 5' },
      { key: 'grid6', name: '格位 6' },
      { key: 'grid7', name: '格位 7' },
      { key: 'grid8', name: '格位 8' },
      { key: 'grid9', name: '格位 9' },
    ],
    slotNameMap: {
      grid1: '格位 1',
      grid2: '格位 2',
      grid3: '格位 3',
      grid4: '格位 4',
      grid5: '格位 5',
      grid6: '格位 6',
      grid7: '格位 7',
      grid8: '格位 8',
      grid9: '格位 9',
    },
  },
]

export function getPresetById(id: string): LayoutPreset {
  return layoutPresets.find((p) => p.id === id) || layoutPresets[0]
}

/** 规范化任意大屏布局数据（向下兼容历史老格式） */
export function normalizeLayout(rawLayout: any): {
  type: LayoutType
  slots: Record<string, SlotConfig | null>
} {
  if (!rawLayout) {
    return getEmptyLayout('classic-3-1-3')
  }

  let parsed = rawLayout
  if (typeof rawLayout === 'string') {
    try {
      parsed = JSON.parse(rawLayout)
    } catch {
      return getEmptyLayout('classic-3-1-3')
    }
  }

  // 1. 如果是新格式结构 { type: '...', slots: { ... } }
  if (parsed && typeof parsed === 'object' && parsed.type && parsed.slots) {
    const preset = getPresetById(parsed.type)
    const normalizedSlots: Record<string, SlotConfig | null> = {}
    for (const s of preset.slots) {
      normalizedSlots[s.key] = parsed.slots[s.key] || null
    }
    return {
      type: preset.id,
      slots: normalizedSlots,
    }
  }

  // 2. 如果是老格式直接字典 { leftTop: ..., center: ... }
  if (parsed && typeof parsed === 'object') {
    // 检查是否符合 classic-3-1-3
    const isClassic = 'center' in parsed || 'leftTop' in parsed
    const layoutType: LayoutType = isClassic ? 'classic-3-1-3' : 'grid-2x2'
    const preset = getPresetById(layoutType)
    const normalizedSlots: Record<string, SlotConfig | null> = {}
    for (const s of preset.slots) {
      normalizedSlots[s.key] = parsed[s.key] || null
    }
    return {
      type: layoutType,
      slots: normalizedSlots,
    }
  }

  return getEmptyLayout('classic-3-1-3')
}

/** 获取指定布局类型的纯净空布局 */
export function getEmptyLayout(type: LayoutType = 'classic-3-1-3'): {
  type: LayoutType
  slots: Record<string, SlotConfig | null>
} {
  const preset = getPresetById(type)
  const slots: Record<string, SlotConfig | null> = {}
  for (const s of preset.slots) {
    slots[s.key] = null
  }
  return {
    type: preset.id,
    slots,
  }
}

/** 布局切换时智能迁移已有组件 */
export function migrateLayoutSlots(
  currentLayout: { type: string; slots: Record<string, SlotConfig | null> },
  newType: LayoutType
): {
  type: LayoutType
  slots: Record<string, SlotConfig | null>
} {
  const newPreset = getPresetById(newType)
  const newSlots: Record<string, SlotConfig | null> = {}

  // 收集旧布局中非空的组件
  const existingComponents: SlotConfig[] = []
  if (currentLayout && currentLayout.slots) {
    for (const key of Object.keys(currentLayout.slots)) {
      if (currentLayout.slots[key]) {
        existingComponents.push(currentLayout.slots[key]!)
      }
    }
  }

  // 按顺序填充到新布局插槽中
  newPreset.slots.forEach((s, idx) => {
    newSlots[s.key] = existingComponents[idx] || null
  })

  return {
    type: newPreset.id,
    slots: newSlots,
  }
}
