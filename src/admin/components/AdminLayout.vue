<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { HomeFilled, UserFilled, OfficeBuilding, WarningFilled, BellFilled } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const store = useStore()

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 获取用户信息
const userInfo = computed(() => store.getters.getUser)

// 退出登录
const logout = () => {
  console.log('开始退出登录')
  // 调用store的logout action
  store.dispatch('logout')
  // 跳转到登录页面
  setTimeout(() => {
    router.push({ path: '/admin/login' })
    console.log('已跳转到登录页面')
  }, 100)
}
</script>

<template>
  <div class="admin-layout">
    <div class="header">
      <h1>智服暖万家系统平台</h1>
      <div class="user-info">
        <span>欢迎您，{{ userInfo.name || '管理员' }}</span>
        <el-button type="primary" style="background-color: #f56c6c; border-color: #f56c6c; color: #fff;" @click="logout">退出登录</el-button>
      </div>
    </div>
    
    <div class="main-content">
      <div class="sidebar">
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          router
        >
          <el-menu-item index="/admin/dashboard">
            <el-icon><HomeFilled /></el-icon>
            <span>仪表盘</span>
          </el-menu-item>
          <el-menu-item index="/admin/user">
            <el-icon><UserFilled /></el-icon>
            <span >用户管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/community">
            <el-icon><OfficeBuilding /></el-icon>
            <span>社区管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/event">
            <el-icon><WarningFilled /></el-icon>
            <span>事件管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/notice">
            <el-icon><BellFilled /></el-icon>
            <span>公告管理</span>
          </el-menu-item>
        </el-menu>
      </div>
      
      <div class="content">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-layout {
  height: 100vh;
  padding: 0;
  display: flex;
  flex-direction: column;
  background-color: var(--background-dark);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: var(--background-light);
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);
  box-shadow: var(--shadow-light);
}

.header h1 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  font-family: 'Inter', sans-serif;
  color: var(--primary-color);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info span {
  color: var(--text-secondary);
}

.main-content {
  flex: 1;
  display: flex;
  overflow: auto;
  background-color: var(--background-dark);
}

.sidebar {
  width: 200px;
  background-color: var(--background-light);
  height: 100%;
  overflow-y: auto;
  flex-shrink: 0;
  border-right: 1px solid var(--border-color);
  box-shadow: var(--shadow-light);
}

.sidebar-menu {
  border-right: none;
  height: 100%;
  width: 100%;
  background-color: var(--background-light);
}

.sidebar-menu .el-menu-item {
  color: var(--text-primary);
  height: 60px;
  line-height: 60px;
  margin: 0;
  width: 100%;
  background-color: var(--background-light);
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.sidebar-menu .el-menu-item.is-active {
  background-color: #e3f2fd;
  color: var(--primary-color);
  border-left-color: var(--primary-color);
  box-shadow: var(--shadow-light);
}

.sidebar-menu .el-menu-item:hover {
  background-color: #f1f8fe;
  color: var(--primary-color);
  border-left-color: var(--primary-color);
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: var(--background-dark);
  min-width: 1000px;
  max-width: 1200px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

/* 固定内容区域的宽度 */
.content > * {
  width: 100%;
  max-width: 1200px;
  min-width: 1000px;
  box-sizing: border-box;
}

/* 滚动条样式 */
.sidebar::-webkit-scrollbar,
.content::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track,
.content::-webkit-scrollbar-track {
  background: var(--background-light);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb,
.content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover,
.content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>