<template>
  <div class="screen-layout-renderer">
    <!-- 1. 经典七插槽 (3-1-3) -->
    <div v-if="layoutData.type === 'classic-3-1-3'" class="layout-container layout-classic-3-1-3">
      <div class="slot-column side-col">
        <div v-for="pos in (['leftTop', 'leftMiddle', 'leftBottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="slot-column center-col">
        <div class="slot-cell center-cell">
          <ScreenCard v-if="resolveWidget('center')" :title="getSlotTitle('center')" @maximize="openSpotlight('center')">
            <component :is="resolveWidget('center')" :data="getSlotData('center')" :config="getSlotConfig('center')" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="slot-column side-col">
        <div v-for="pos in (['rightTop', 'rightMiddle', 'rightBottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
    </div>

    <!-- 2. 双翼中核 (2-1-2) -->
    <div v-else-if="layoutData.type === 'grid-2-1-2'" class="layout-container layout-grid-2-1-2">
      <div class="slot-column side-col-2">
        <div v-for="pos in (['leftTop', 'leftBottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="slot-column center-col-wide">
        <div class="slot-cell center-cell">
          <ScreenCard v-if="resolveWidget('center')" :title="getSlotTitle('center')" @maximize="openSpotlight('center')">
            <component :is="resolveWidget('center')" :data="getSlotData('center')" :config="getSlotConfig('center')" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="slot-column side-col-2">
        <div v-for="pos in (['rightTop', 'rightBottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
    </div>

    <!-- 3. 四等分矩阵 (2x2) -->
    <div v-else-if="layoutData.type === 'grid-2x2'" class="layout-container layout-grid-2x2">
      <div v-for="key in (['grid1', 'grid2', 'grid3', 'grid4'] as const)" :key="key" class="slot-cell">
        <ScreenCard v-if="resolveWidget(key)" :title="getSlotTitle(key)" @maximize="openSpotlight(key)">
          <component :is="resolveWidget(key)" :data="getSlotData(key)" :config="getSlotConfig(key)" />
        </ScreenCard>
        <div v-else class="empty-slot-block"></div>
      </div>
    </div>

    <!-- 4. 六等分矩阵 (3x2) -->
    <div v-else-if="layoutData.type === 'grid-3x2'" class="layout-container layout-grid-3x2">
      <div v-for="key in (['grid1', 'grid2', 'grid3', 'grid4', 'grid5', 'grid6'] as const)" :key="key" class="slot-cell">
        <ScreenCard v-if="resolveWidget(key)" :title="getSlotTitle(key)" @maximize="openSpotlight(key)">
          <component :is="resolveWidget(key)" :data="getSlotData(key)" :config="getSlotConfig(key)" />
        </ScreenCard>
        <div v-else class="empty-slot-block"></div>
      </div>
    </div>

    <!-- 5. 均衡三列 (2-2-2) -->
    <div v-else-if="layoutData.type === 'equal-3col'" class="layout-container layout-equal-3col">
      <div class="slot-column equal-col">
        <div v-for="pos in (['col1Top', 'col1Bottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="slot-column equal-col">
        <div v-for="pos in (['col2Top', 'col2Bottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="slot-column equal-col">
        <div v-for="pos in (['col3Top', 'col3Bottom'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
    </div>

    <!-- 6. 巨幕主核+底栏 (1+4) -->
    <div v-else-if="layoutData.type === 'hero-center-bottom'" class="layout-container layout-hero-bottom">
      <div class="hero-top-row">
        <div class="slot-cell hero-cell">
          <ScreenCard v-if="resolveWidget('heroCenter')" :title="getSlotTitle('heroCenter')" @maximize="openSpotlight('heroCenter')">
            <component :is="resolveWidget('heroCenter')" :data="getSlotData('heroCenter')" :config="getSlotConfig('heroCenter')" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
      <div class="hero-bottom-row">
        <div v-for="pos in (['bottom1', 'bottom2', 'bottom3', 'bottom4'] as const)" :key="pos" class="slot-cell">
          <ScreenCard v-if="resolveWidget(pos)" :title="getSlotTitle(pos)" @maximize="openSpotlight(pos)">
            <component :is="resolveWidget(pos)" :data="getSlotData(pos)" :config="getSlotConfig(pos)" />
          </ScreenCard>
          <div v-else class="empty-slot-block"></div>
        </div>
      </div>
    </div>

    <!-- 7. 九宫格矩阵 (3x3) -->
    <div v-else class="layout-container layout-grid-3x3">
      <div v-for="key in (['grid1', 'grid2', 'grid3', 'grid4', 'grid5', 'grid6', 'grid7', 'grid8', 'grid9'] as const)" :key="key" class="slot-cell">
        <ScreenCard v-if="resolveWidget(key)" :title="getSlotTitle(key)" @maximize="openSpotlight(key)">
          <component :is="resolveWidget(key)" :data="getSlotData(key)" :config="getSlotConfig(key)" />
        </ScreenCard>
        <div v-else class="empty-slot-block"></div>
      </div>
    </div>

    <!-- 全屏放大聚焦灯箱 -->
    <ScreenSpotlight
      v-model:visible="spotlightVisible"
      :title="spotlightTitle"
      @close="spotlightVisible = false"
    >
      <component
        :is="spotlightWidget"
        v-if="spotlightWidget"
        :data="spotlightData"
        :config="spotlightConfig"
      />
    </ScreenSpotlight>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SlotConfig } from '@/types/screen'
import ScreenCard from './ScreenCard.vue'
import ScreenSpotlight from './ScreenSpotlight.vue'
import { widgetRegistry } from './widgets'
import { normalizeLayout, getPresetById } from './layouts/layoutPresets'

const props = defineProps<{
  layout?: any
}>()

const layoutData = computed(() => {
  return normalizeLayout(props.layout)
})

function getSlot(key: string): SlotConfig | null | undefined {
  return layoutData.value.slots[key]
}

function resolveWidget(key: string) {
  const slot = getSlot(key)
  if (!slot?.component) return null
  return widgetRegistry[slot.component]?.component || null
}

function getSlotTitle(key: string): string {
  const slot = getSlot(key)
  if (slot?.props?.title) return slot.props.title
  if (slot?.component && widgetRegistry[slot.component]) {
    return widgetRegistry[slot.component].defaultTitle
  }
  const preset = getPresetById(layoutData.value.type)
  return preset.slotNameMap[key] || '数据监控'
}

function getSlotData(key: string) {
  const slot = getSlot(key)
  return slot?.dataSource?.staticData || undefined
}

function getSlotConfig(key: string) {
  const slot = getSlot(key)
  return slot?.props || {}
}

// --- 放大聚焦 Spotlight 状态 ---
const spotlightVisible = ref(false)
const activeSpotlightSlot = ref<string | null>(null)

const spotlightTitle = computed(() => {
  if (!activeSpotlightSlot.value) return ''
  return getSlotTitle(activeSpotlightSlot.value)
})

const spotlightWidget = computed(() => {
  if (!activeSpotlightSlot.value) return null
  return resolveWidget(activeSpotlightSlot.value)
})

const spotlightData = computed(() => {
  if (!activeSpotlightSlot.value) return undefined
  return getSlotData(activeSpotlightSlot.value)
})

const spotlightConfig = computed(() => {
  if (!activeSpotlightSlot.value) return {}
  return getSlotConfig(activeSpotlightSlot.value)
})

function openSpotlight(key: string) {
  activeSpotlightSlot.value = key
  spotlightVisible.value = true
}
</script>

<style scoped>
.screen-layout-renderer {
  width: 100%;
  height: calc(100% - 80px);
  padding: 14px 18px;
  box-sizing: border-box;
  overflow: hidden;
}

.layout-container {
  width: 100%;
  height: 100%;
  display: flex;
  box-sizing: border-box;
}

.slot-cell {
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: hidden;
}

.empty-slot-block {
  width: 100%;
  height: 100%;
  border-radius: 6px;
  background: transparent;
}

/* 1. 经典七插槽 (3-1-3) */
.layout-classic-3-1-3 {
  gap: 14px;
}
.side-col {
  width: 27.5%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  flex-shrink: 0;
}
.center-col {
  flex: 1;
  width: 45%;
  height: 100%;
}
.center-cell {
  height: 100%;
}

/* 2. 双翼中核 (2-1-2) */
.layout-grid-2-1-2 {
  gap: 14px;
}
.side-col-2 {
  width: 25%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  flex-shrink: 0;
}
.center-col-wide {
  flex: 1;
  width: 50%;
  height: 100%;
}

/* 3. 四等分 (2x2) */
.layout-grid-2x2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 14px;
}

/* 4. 六等分 (3x2) */
.layout-grid-3x2 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 12px;
}

/* 5. 均衡三列 (2-2-2) */
.layout-equal-3col {
  display: flex;
  gap: 14px;
}
.equal-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

/* 6. 巨幕主核+底栏 (1+4) */
.layout-hero-bottom {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.hero-top-row {
  flex: 1.8;
  width: 100%;
  min-height: 0;
}
.hero-bottom-row {
  flex: 1;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  min-height: 0;
}
.hero-cell {
  height: 100%;
}

/* 7. 九宫格 (3x3) */
.layout-grid-3x3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 10px;
}
</style>
