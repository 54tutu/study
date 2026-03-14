import axios from 'axios'
import store from '../store'

// 创建 axios 实例
const service = axios.create({
  baseURL: '', // 后端 API 基础路径
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 从 store 中获取 token
    const token = store.getters.getToken
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    // 如果响应中没有success字段，默认认为请求成功
    if (res.success !== undefined) {
      if (res.success) {
        return res
      } else {
        return Promise.reject(new Error(res.message || '请求失败'))
      }
    } else {
      // 为没有success字段的响应添加success字段
      return {
        success: true,
        ...res
      }
    }
  },
  error => {
    console.error('响应错误:', error)
    return Promise.reject(error)
  }
)

export default service
