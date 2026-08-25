<template>
  <div
    ref="wrapperRef"
    class="scale-box-wrapper"
    :style="{ backgroundColor: bgColor }"
  >
    <div
      ref="scaleContentRef"
      class="scale-box-content"
      :style="contentStyle"
    >
      <slot :scale="scale" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    width?: number
    height?: number
    mode?: 'contain' | 'cover' | 'full'
    bgColor?: string
  }>(),
  {
    width: 1920,
    height: 1080,
    mode: 'contain',
    bgColor: '#0a1a2e',
  }
)

const wrapperRef = ref<HTMLDivElement | null>(null)
const scaleContentRef = ref<HTMLDivElement | null>(null)
const scale = ref(1)
const scaleX = ref(1)
const scaleY = ref(1)

function updateScale() {
  if (!wrapperRef.value) return
  const clientWidth = window.innerWidth
  const clientHeight = window.innerHeight

  const wRatio = clientWidth / props.width
  const hRatio = clientHeight / props.height

  if (props.mode === 'contain') {
    // 保持比例居中
    const s = Math.min(wRatio, hRatio)
    scale.value = s
    scaleX.value = s
    scaleY.value = s
  } else if (props.mode === 'cover') {
    // 铺满视口
    const s = Math.max(wRatio, hRatio)
    scale.value = s
    scaleX.value = s
    scaleY.value = s
  } else {
    // 强制拉伸
    scaleX.value = wRatio
    scaleY.value = hRatio
    scale.value = (wRatio + hRatio) / 2
  }
}

const contentStyle = computed(() => {
  if (props.mode === 'full') {
    return {
      width: `${props.width}px`,
      height: `${props.height}px`,
      transform: `scale(${scaleX.value}, ${scaleY.value}) translate(-50%, -50%)`,
      transformOrigin: '0 0',
      left: '50%',
      top: '50%',
    }
  }

  return {
    width: `${props.width}px`,
    height: `${props.height}px`,
    transform: `scale(${scale.value}) translate(-50%, -50%)`,
    transformOrigin: '0 0',
    left: '50%',
    top: '50%',
  }
})

function handleResize() {
  updateScale()
}

onMounted(() => {
  updateScale()
  window.addEventListener('resize', handleResize)
  window.addEventListener('orientationchange', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('orientationchange', handleResize)
})

defineExpose({
  scale,
  updateScale,
})
</script>

<style scoped>
.scale-box-wrapper {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  user-select: none;
}

.scale-box-content {
  position: absolute;
  transition: transform 0.15s ease-out;
  overflow: hidden;
  box-sizing: border-box;
}
</style>
