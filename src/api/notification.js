import service from './axios'

// 获取通知列表
export const getNotificationList = (page, size, keyword, type) => {
  return service.get('/api/notification/list', { params: { page, size, keyword, type } })
}

// 添加通知
export const addNotification = (notification) => {
  return service.post('/api/notification/add', notification)
}

// 编辑通知
export const editNotification = (notification) => {
  return service.put('/api/notification/edit', notification)
}

// 删除通知
export const deleteNotification = (id) => {
  return service.delete(`/api/notification/delete/${id}`)
}

// 获取通知详情
export const getNotificationDetail = (id) => {
  return service.get(`/api/notification/detail/${id}`)
}
