import { createStore } from 'vuex'

const store = createStore({
  state: {
    // 用户信息
    user: {
      id: '',
      username: '',
      name: '',
      phone: '',
      email: '',
      role: 0,
      status: 0
    },
    // 登录状态
    isLoggedIn: false,
    // Token
    token: '',
    // 侧边栏展开状态
    sidebarOpened: true,
    // 当前路由
    currentRoute: ''
  },
  mutations: {
    // 设置用户信息
    setUser(state, user) {
      state.user = user
    },
    // 设置登录状态
    setLoggedIn(state, isLoggedIn) {
      state.isLoggedIn = isLoggedIn
    },
    // 设置Token
    setToken(state, token) {
      state.token = token
    },
    // 设置侧边栏展开状态
    setSidebarOpened(state, sidebarOpened) {
      state.sidebarOpened = sidebarOpened
    },
    // 设置当前路由
    setCurrentRoute(state, currentRoute) {
      state.currentRoute = currentRoute
    }
  },
  actions: {
    // 登录
    login({ commit }, { user, token }) {
      commit('setUser', user)
      commit('setLoggedIn', true)
      commit('setToken', token)
      // 存储到本地存储
      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('token', token)
    },
    // 登出
    logout({ commit }) {
      commit('setUser', {})
      commit('setLoggedIn', false)
      commit('setToken', '')
      // 清除本地存储
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    },
    // 初始化用户信息
    initUser({ commit }) {
      const user = localStorage.getItem('user')
      const token = localStorage.getItem('token')
      if (user && token) {
        commit('setUser', JSON.parse(user))
        commit('setLoggedIn', true)
        commit('setToken', token)
      }
    }
  },
  getters: {
    // 获取用户信息
    getUser: state => state.user,
    // 获取登录状态
    getLoggedIn: state => state.isLoggedIn,
    // 获取Token
    getToken: state => state.token,
    // 获取侧边栏展开状态
    getSidebarOpened: state => state.sidebarOpened,
    // 获取当前路由
    getCurrentRoute: state => state.currentRoute
  }
})

export default store