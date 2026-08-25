import axios from 'axios'
import { message } from 'ant-design-vue'
import type { ApiResult } from '@/types/screen'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 响应拦截
request.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResult<any>
    if (res.code !== 0) {
      message.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message))
    }
    return res.data
  },
  (error) => {
    message.error(error.message || '网络错误')
    return Promise.reject(error)
  },
)

export default request
