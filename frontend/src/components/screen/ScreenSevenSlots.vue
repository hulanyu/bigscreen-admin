<template>
  <div class="seven-slots-container">
    <!-- 左侧 3 插槽列 -->
    <div class="slot-column side-column">
      <div class="slot-item">
        <ScreenCard :title="getSlotTitle('leftTop')" @maximize="openSpotlight('leftTop')">
          <component
            :is="resolveWidget('leftTop')"
            v-if="resolveWidget('leftTop')"
            :data="getSlotData('leftTop')"
            :config="getSlotConfig('leftTop')"
          />
        </ScreenCard>
      </div>
      <div class="slot-item">
        <ScreenCard :title="getSlotTitle('leftMiddle')" @maximize="openSpotlight('leftMiddle')">
          <component
            :is="resolveWidget('leftMiddle')"
            v-if="resolveWidget('leftMiddle')"
            :data="getSlotData('leftMiddle')"
            :config="getSlotConfig('leftMiddle')"
          />
        </ScreenCard>
      </div>
      <div class="slot-item">
        <ScreenCard :title="getSlotTitle('leftBottom')" @maximize="openSpotlight('leftBottom')">
          <component
            :is="resolveWidget('leftBottom')"
            v-if="resolveWidget('leftBottom')"
            :data="getSlotData('leftBottom')"
            :config="getSlotConfig('leftBottom')"
          />
        </ScreenCard>
      </div>
    </div>

    <!-- 中间 1 核心插槽列 -->
    <div class="slot-column center-column">
      <div class="slot-item center-item">
        <ScreenCard :title="getSlotTitle('center')" @maximize="openSpotlight('center')">
          <component
            :is="resolveWidget('center')"
            v-if="resolveWidget('center')"
            :data="getSlotData('center')"
            :config="getSlotConfig('center')"
          />
        </ScreenCard>
      </div>
    </div>

    <!-- 右侧 3 插槽列 -->
    <div class="slot-column side-column">
      <div class="slot-item">
        <ScreenCard :title="getSlotTitle('rightTop')" @maximize="openSpotlight('rightTop')">
          <component
            :is="resolveWidget('rightTop')"
            v-if="resolveWidget('rightTop')"
            :data="getSlotData('rightTop')"
            :config="getSlotConfig('rightTop')"
          />
        </ScreenCard>
      </div>
      <div class="slot-item">
        <ScreenCard :title="getSlotTitle('rightMiddle')" @maximize="openSpotlight('rightMiddle')">
          <component
            :is="resolveWidget('rightMiddle')"
            v-if="resolveWidget('rightMiddle')"
            :data="getSlotData('rightMiddle')"
            :config="getSlotConfig('rightMiddle')"
          />
        </ScreenCard>
      </div>
      <div class="slot-item">
        <ScreenCard :title="getSlotTitle('rightBottom')" @maximize="openSpotlight('rightBottom')">
          <component
            :is="resolveWidget('rightBottom')"
            v-if="resolveWidget('rightBottom')"
            :data="getSlotData('rightBottom')"
            :config="getSlotConfig('rightBottom')"
          />
        </ScreenCard>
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
import type { SlotPosition, SlotConfig } from '@/types/screen'
import ScreenCard from './ScreenCard.vue'
import ScreenSpotlight from './ScreenSpotlight.vue'
import { widgetRegistry, getDefaultSevenSlots } from './widgets'

const props = defineProps<{
  layout?: Record<SlotPosition, SlotConfig | null> | null
}>()

const defaultLayout = getDefaultSevenSlots()

const mergedLayout = computed<Record<SlotPosition, SlotConfig>>(() => {
  const result = { ...defaultLayout }
  if (props.layout && typeof props.layout === 'object') {
    for (const key of Object.keys(defaultLayout) as SlotPosition[]) {
      if (props.layout[key]) {
        result[key] = props.layout[key]!
      }
    }
  }
  return result
})

function getSlot(position: SlotPosition): SlotConfig | undefined {
  return mergedLayout.value[position]
}

function resolveWidget(position: SlotPosition) {
  const slot = getSlot(position)
  if (!slot?.component) return null
  return widgetRegistry[slot.component]?.component || null
}

function getSlotTitle(position: SlotPosition): string {
  const slot = getSlot(position)
  if (slot?.props?.title) return slot.props.title
  if (slot?.component && widgetRegistry[slot.component]) {
    return widgetRegistry[slot.component].defaultTitle
  }
  return defaultLayout[position]?.props?.title || '数据监控'
}

function getSlotData(position: SlotPosition) {
  const slot = getSlot(position)
  return slot?.dataSource?.staticData || undefined
}

function getSlotConfig(position: SlotPosition) {
  const slot = getSlot(position)
  return slot?.props || {}
}

// --- 放大聚焦 Spotlight 状态 ---
const spotlightVisible = ref(false)
const activeSpotlightSlot = ref<SlotPosition | null>(null)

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

function openSpotlight(pos: SlotPosition) {
  activeSpotlightSlot.value = pos
  spotlightVisible.value = true
}
</script>

<style scoped>
.seven-slots-container {
  width: 100%;
  height: calc(100% - 80px);
  padding: 16px 20px;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  overflow: hidden;
}

.slot-column {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  box-sizing: border-box;
}

.side-column {
  width: 27.5%;
  flex-shrink: 0;
}

.center-column {
  flex: 1;
  width: 45%;
}

.slot-item {
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: hidden;
}

.center-item {
  height: 100%;
}
</style>
