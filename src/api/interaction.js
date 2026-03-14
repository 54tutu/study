import service from './axios'

// 获取互动列表
export const getInteractionList = (page, size, keyword) => {
  return service.get('/api/interaction/list', { params: { page, size, keyword } })
}

// 添加互动
export const addInteraction = (interaction) => {
  return service.post('/api/interaction/add', interaction)
}

// 获取互动详情
export const getInteractionDetail = (id) => {
  return service.get(`/api/interaction/detail/${id}`)
}

// 点赞互动
export const likeInteraction = (id) => {
  return service.put(`/api/interaction/like/${id}`)
}

// 添加评论
export const addComment = (comment) => {
  return service.post('/api/interaction/comment/add', comment)
}

// 获取评论列表
export const getCommentList = (interactionId) => {
  return service.get(`/api/interaction/comment/list/${interactionId}`)
}
