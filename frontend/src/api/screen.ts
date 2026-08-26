import request from './request'
import type { ScreenPage, ScreenQuery, PageResult } from '@/types/screen'

/** 分页查询大屏列表 */
export function getScreenList(params: ScreenQuery): Promise<PageResult<ScreenPage>> {
  return request.get('/screen/list', { params })
}

/** 获取大屏详情 */
export function getScreenDetail(id: number): Promise<ScreenPage> {
  return request.get(`/screen/${id}`)
}

/** 新增大屏 */
export function createScreen(data: Partial<ScreenPage>): Promise<ScreenPage> {
  return request.post('/screen', data)
}

/** 更新大屏 */
export function updateScreen(id: number, data: Partial<ScreenPage>): Promise<ScreenPage> {
  return request.put(`/screen/${id}`, data)
}

/** 删除大屏 */
export function deleteScreen(id: number): Promise<void> {
  return request.delete(`/screen/${id}`)
}

/** 发布大屏 */
export function publishScreen(id: number): Promise<void> {
  return request.post(`/screen/${id}/publish`)
}

/** 下线大屏 */
export function offlineScreen(id: number): Promise<void> {
  return request.post(`/screen/${id}/offline`)
}

/** 复制/克隆大屏 */
export function copyScreen(id: number): Promise<ScreenPage> {
  return request.post(`/screen/${id}/copy`)
}

/** 批量删除大屏 */
export function batchDeleteScreens(ids: number[]): Promise<void> {
  return request.post('/screen/batch-delete', ids)
}
