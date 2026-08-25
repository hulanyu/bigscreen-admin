<template>
  <a-layout style="min-height: 100vh">
    <a-layout-header class="header">
      <div class="logo">
        <span class="logo-title">大屏管理平台</span>
      </div>
    </a-layout-header>
    <a-layout>
      <a-layout-sider v-model:collapsed="collapsed" collapsible :width="200">
        <a-menu
          v-model:selectedKeys="selectedKeys"
          theme="dark"
          mode="inline"
          @click="onMenuClick"
        >
          <a-menu-item key="screen">
            <template #icon><DesktopOutlined /></template>
            <span>大屏管理</span>
          </a-menu-item>
        </a-menu>
      </a-layout-sider>
      <a-layout-content class="content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { DesktopOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const collapsed = ref(false)
const selectedKeys = ref<string[]>(['screen'])

const onMenuClick = ({ key }: { key: string }) => {
  router.push(`/${key}`)
}

watch(
  () => route.path,
  (path) => {
    const key = path.split('/')[1] || 'screen'
    selectedKeys.value = [key]
  },
)
</script>

<style scoped>
.header {
  background: #001529;
  padding: 0 24px;
  display: flex;
  align-items: center;
}
.logo-title {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}
.content {
  margin: 16px;
  padding: 24px;
  background: #fff;
  border-radius: 6px;
  min-height: 280px;
}
</style>
