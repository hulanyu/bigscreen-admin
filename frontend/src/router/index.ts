import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/BasicLayout.vue'),
    redirect: '/screen',
    children: [
      {
        path: 'screen',
        name: 'ScreenList',
        component: () => import('@/views/screen/ScreenList.vue'),
        meta: { title: '大屏管理' },
      },
    ],
  },
  {
    path: '/screen/view/:id?',
    name: 'ScreenView',
    component: () => import('@/views/screen/ScreenView.vue'),
    meta: { title: '大屏全屏展示' },
  },
  {
    path: '/screen/playlist',
    name: 'ScreenPlaylist',
    component: () => import('@/views/screen/ScreenPlaylist.vue'),
    meta: { title: '多大屏智能轮播展示' },
  },
  {
    path: '/screen/designer/:id',
    name: 'ScreenDesigner',
    component: () => import('@/views/screen/ScreenDesigner.vue'),
    meta: { title: '大屏插槽设计工作台' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
