import service from './axios'

// 获取社区列表
export const getCommunityList = (page, size, keyword, province, city) => {
  return service.get('/api/community/list', { params: { page, size, keyword, province, city } })
}

// 添加社区
export const addCommunity = (community) => {
  return service.post('/api/community/add', community)
}

// 编辑社区
export const editCommunity = (community) => {
  return service.put('/api/community/edit', community)
}

// 删除社区
export const deleteCommunity = (id) => {
  return service.delete(`/api/community/delete/${id}`)
}

// 获取社区详情
export const getCommunityDetail = (id) => {
  return service.get(`/api/community/detail/${id}`)
}

// 获取楼栋列表
export const getBuildingList = (communityId) => {
  return service.get('/api/building/list', { params: { communityId } })
}
