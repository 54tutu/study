import service from './axios'

// 获取仪表盘统计数据
export const getDashboardStatistics = () => {
  return service.get('/api/dashboard/statistics')
}

// 获取社区分布数据
export const getCommunityDistribution = () => {
  return service.get('/api/dashboard/community-distribution')
}
