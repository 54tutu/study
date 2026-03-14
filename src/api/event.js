import service from './axios'

// 获取事件列表
export const getEventList = (page, size, status, type) => {
  return service.get('/api/event/list', { params: { page, size, status, type } })
}

// 添加事件
export const addEvent = (event) => {
  return service.post('/api/event/add', event)
}

// 编辑事件
export const editEvent = (event) => {
  return service.put('/api/event/edit', event)
}

// 删除事件
export const deleteEvent = (id) => {
  return service.delete(`/api/event/delete/${id}`)
}

// 获取事件详情
export const getEventDetail = (id) => {
  return service.get(`/api/event/detail/${id}`)
}

// 审核事件
export const auditEvent = (id, status) => {
  return service.put('/api/event/audit', { id, status })
}

// 处理事件
export const handleEvent = (id, handleUserId, handleContent, status) => {
  return service.put('/api/event/handle', { id, handleUserId, handleContent, status })
}

// 获取事件类型分布
export const getEventTypeDistribution = () => {
  return service.get('/api/event/type-distribution')
}

// 获取事件状态分布
export const getEventStatusDistribution = () => {
  return service.get('/api/event/status-distribution')
}
