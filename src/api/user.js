import service from './axios'

// 用户登录
export const login = (username, password) => {
  console.log('发送登录请求到:', '/api/auth/login');
  console.log('登录参数:', { username, password });
  
  return service.post('/api/auth/login', { username, password })
    .then(response => {
      console.log('登录请求成功，响应:', response);
      return response;
    })
    .catch(error => {
      console.error('登录请求失败:', error);
      console.error('错误详情:', error.response);
      throw error;
    });
}

// 获取用户列表
export const getUserList = (page, size, keyword) => {
  return service.get('/api/user/list', { params: { page, size, keyword } })
}

// 添加用户
export const addUser = (user) => {
  return service.post('/api/user/add', user)
}

// 编辑用户
export const editUser = (user) => {
  return service.put('/api/user/edit', user)
}

// 删除用户
export const deleteUser = (id) => {
  return service.delete(`/api/user/delete/${id}`)
}

// 获取用户详情
export const getUserDetail = (id) => {
  return service.get(`/api/user/detail/${id}`)
}

// 获取用户社区信息
export const getCommunityInfo = (userId) => {
  return service.get('/api/user/community-info', { params: { userId } })
}

// 用户注册
export const register = (userData) => {
  return service.post('/api/auth/register', userData)
    .then(response => {
      console.log('注册请求成功，响应:', response);
      return response;
    })
    .catch(error => {
      console.error('注册请求失败:', error);
      console.error('错误详情:', error.response);
      throw error;
    });
}
