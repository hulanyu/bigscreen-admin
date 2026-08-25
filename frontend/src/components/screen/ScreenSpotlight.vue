<template>
  <Teleport to="body">
    <Transition name="spotlight-fade">
      <div v-if="visible" class="screen-spotlight-backdrop" @click.self="handleClose">
        <div class="spotlight-card">
          <!-- 四角高科技发光角标 -->
          <div class="corner corner-lt"></div>
          <div class="corner corner-rt"></div>
          <div class="corner corner-lb"></div>
          <div class="corner corner-rb"></div>

          <!-- 聚焦卡片头部 -->
          <div class="spotlight-header">
            <div class="header-left">
              <div class="spotlight-badge">
                <span class="pulse-dot"></span>
                <span>FOCUS MODE · 区域独立放大聚焦</span>
              </div>
              <span class="spotlight-title">{{ title || '组件详细视图' }}</span>
              <span v-if="subTitle" class="spotlight-subtitle">{{ subTitle }}</span>
            </div>

            <div class="header-right">
              <span class="esc-tip">按 ESC 或点击空白处退出</span>
              <button class="close-btn" @click="handleClose" title="缩小还原 (ESC)">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-14v3h3v2h-5V5h2z"/>
                </svg>
                <span>缩小还原</span>
              </button>
            </div>
          </div>

          <!-- 聚焦内容展示区 -->
          <div class="spotlight-body">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  visible: boolean
  title?: string
  subTitle?: string
}>()

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
  (e: 'close'): void
}>()

function handleClose() {
  emit('update:visible', false)
  emit('close')
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.visible) {
    handleClose()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.screen-spotlight-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(4, 12, 28, 0.88);
  backdrop-filter: blur(14px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 30px;
  user-select: none;
}

.spotlight-card {
  position: relative;
  width: 88vw;
  height: 86vh;
  max-width: 1700px;
  max-height: 980px;
  background: linear-gradient(135deg, rgba(8, 30, 68, 0.95) 0%, rgba(3, 14, 36, 0.98) 100%);
  border: 1px solid rgba(0, 240, 255, 0.45);
  border-radius: 8px;
  box-shadow: 0 10px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 240, 255, 0.25), inset 0 0 25px rgba(0, 240, 255, 0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

/* 四角科技发光角标 */
.corner {
  position: absolute;
  width: 12px;
  height: 12px;
  pointer-events: none;
  z-index: 2;
}
.corner-lt {
  top: -1px;
  left: -1px;
  border-top: 3px solid #00f0ff;
  border-left: 3px solid #00f0ff;
}
.corner-rt {
  top: -1px;
  right: -1px;
  border-top: 3px solid #00f0ff;
  border-right: 3px solid #00f0ff;
}
.corner-lb {
  bottom: -1px;
  left: -1px;
  border-bottom: 3px solid #00f0ff;
  border-left: 3px solid #00f0ff;
}
.corner-rb {
  bottom: -1px;
  right: -1px;
  border-bottom: 3px solid #00f0ff;
  border-right: 3px solid #00f0ff;
}

/* 头部 */
.spotlight-header {
  height: 52px;
  padding: 0 20px;
  background: linear-gradient(90deg, rgba(0, 240, 255, 0.18) 0%, rgba(0, 240, 255, 0.03) 70%, transparent 100%);
  border-bottom: 1px solid rgba(0, 240, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.spotlight-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 240, 255, 0.12);
  border: 1px solid rgba(0, 240, 255, 0.35);
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  color: #00f0ff;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  background: #00ff88;
  border-radius: 50%;
  box-shadow: 0 0 8px #00ff88;
}

.spotlight-title {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 0 0 12px rgba(0, 240, 255, 0.5);
}

.spotlight-subtitle {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.esc-tip {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
}

.close-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.4);
  color: #00f0ff;
  font-size: 12px;
  padding: 5px 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}
.close-btn:hover {
  background: #00f0ff;
  color: #000;
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.6);
  transform: translateY(-1px);
}

/* 内容体 */
.spotlight-body {
  flex: 1;
  width: 100%;
  height: calc(100% - 52px);
  padding: 16px;
  box-sizing: border-box;
  overflow: hidden;
}

/* 动效 */
.spotlight-fade-enter-active,
.spotlight-fade-leave-active {
  transition: all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.spotlight-fade-enter-from,
.spotlight-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
