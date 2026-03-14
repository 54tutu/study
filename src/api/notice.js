import service from './axios'

// 获取公告列表
export const getNoticeList = (page, size) => {
  return service.get('/api/notice/list', { params: { page, size } })
}

// 添加公告
export const addNotice = (notice) => {
  return service.post('/api/notice/add', notice)
}

// 编辑公告
export const editNotice = (notice) => {
  return service.put('/api/notice/edit', notice)
}

// 删除公告
export const deleteNotice = (id) => {
  return service.delete(`/api/notice/delete/${id}`)
}

// 获取公告详情
export const getNoticeDetail = (id) => {
  return service.get(`/api/notice/detail/${id}`)
}
