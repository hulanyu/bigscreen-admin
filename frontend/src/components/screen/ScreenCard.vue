<template>
  <div class="screen-card">
    <!-- 四个高科技发光角标 -->
    <div class="corner corner-lt"></div>
    <div class="corner corner-rt"></div>
    <div class="corner corner-lb"></div>
    <div class="corner corner-rb"></div>

    <!-- 卡片标题头（若传入 title 时渲染） -->
    <div v-if="title" class="card-header">
      <div class="header-prefix">
        <span class="prefix-dot"></span>
        <span class="prefix-line"></span>
      </div>
      <span class="card-title">{{ title }}</span>
      <span v-if="subTitle" class="card-subtitle">{{ subTitle }}</span>
      <div class="header-right">
        <slot name="extra" />
        <button
          v-if="allowMaximize !== false"
          class="card-action-btn maximize-btn"
          @click.stop="$emit('maximize')"
          title="放大聚焦此区域"
        >
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
            <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 卡片内容体 -->
    <div class="card-body">
      <div v-if="loading" class="card-loading">
        <div class="spinner"></div>
        <span>加载数据中...</span>
      </div>
      <slot v-else />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    subTitle?: string
    loading?: boolean
    allowMaximize?: boolean
  }>(),
  {
    allowMaximize: true,
  }
)

defineEmits<{
  (e: 'maximize'): void
}>()
</script>

<style scoped>
.screen-card {
  position: relative;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(8, 30, 64, 0.75) 0%, rgba(4, 18, 42, 0.85) 100%);
  border: 1px solid rgba(0, 240, 255, 0.22);
  border-radius: 6px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4), inset 0 0 15px rgba(0, 240, 255, 0.05);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(8px);
  overflow: hidden;
  transition: all 0.3s;
}

.screen-card:hover {
  border-color: rgba(0, 240, 255, 0.45);
  box-shadow: 0 6px 24px rgba(0, 240, 255, 0.15), inset 0 0 20px rgba(0, 240, 255, 0.08);
}

/* 四个科技发光角标 */
.corner {
  position: absolute;
  width: 8px;
  height: 8px;
  pointer-events: none;
  z-index: 2;
}
.corner-lt {
  top: -1px;
  left: -1px;
  border-top: 2px solid #00f0ff;
  border-left: 2px solid #00f0ff;
}
.corner-rt {
  top: -1px;
  right: -1px;
  border-top: 2px solid #00f0ff;
  border-right: 2px solid #00f0ff;
}
.corner-lb {
  bottom: -1px;
  left: -1px;
  border-bottom: 2px solid #00f0ff;
  border-left: 2px solid #00f0ff;
}
.corner-rb {
  bottom: -1px;
  right: -1px;
  border-bottom: 2px solid #00f0ff;
  border-right: 2px solid #00f0ff;
}

/* 标题头 */
.card-header {
  position: relative;
  display: flex;
  align-items: center;
  height: 38px;
  padding: 0 14px;
  background: linear-gradient(90deg, rgba(0, 240, 255, 0.12) 0%, rgba(0, 240, 255, 0.02) 60%, transparent 100%);
  border-bottom: 1px solid rgba(0, 240, 255, 0.12);
  flex-shrink: 0;
}

.header-prefix {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-right: 8px;
}
.prefix-dot {
  width: 4px;
  height: 4px;
  background: #00f0ff;
  border-radius: 50%;
  box-shadow: 0 0 6px #00f0ff;
}
.prefix-line {
  width: 12px;
  height: 3px;
  background: linear-gradient(90deg, #00f0ff, transparent);
  border-radius: 2px;
}

.card-title {
  color: #e6f7ff;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
}

.card-subtitle {
  margin-left: 8px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
}

.header-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-action-btn {
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  color: rgba(0, 240, 255, 0.85);
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.card-action-btn:hover {
  background: #00f0ff;
  color: #000;
  border-color: #00f0ff;
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.6);
  transform: scale(1.05);
}

/* 内容体 */
.card-body {
  position: relative;
  flex: 1;
  width: 100%;
  height: 100%;
  padding: 12px;
  box-sizing: border-box;
  overflow: hidden;
}

.card-loading {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  color: #00f0ff;
  font-size: 13px;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(0, 240, 255, 0.2);
  border-top-color: #00f0ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
