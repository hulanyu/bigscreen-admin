<template>
  <ScreenLayoutRenderer :layout="layout" />
</template>

<script setup lang="ts">
import ScreenLayoutRenderer from './ScreenLayoutRenderer.vue'

defineProps<{
  layout?: any
}>()
</script>
