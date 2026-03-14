<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getNoticeList } from '../../api/notice'
import Navbar from '../../components/Navbar.vue'

const store = useStore()
const router = useRouter()

// 跳转到首页
const goToHome = () => {
  router.push('/user/home')
}

// 退出登录
const handleLogout = () => {
  store.dispatch('logout')
  showToast('退出成功')
  router.push('/user/login')
}

// 通知列表
const notifications = ref([])

// 加载通知列表
const loadNotifications = () => {
  getNoticeList(1, 10)
    .then(response => {
      console.log('获取公告列表成功:', response)
      // 转换公告数据为前端需要的格式
      notifications.value = (response.noticeList || []).map(notice => ({
        id: notice.id,
        title: notice.title,
        content: notice.content,
        type: 1, // 默认为公告类型
        publishTime: notice.createTime,
        expireTime: null
      }))
    })
    .catch(error => {
      console.error('获取公告列表失败:', error)
      showToast('获取公告列表失败')
      notifications.value = []
    })
}

// 获取通知类型名称
const getNotificationType = (type) => {
  const types = {
    1: '公告',
    2: '活动',
    3: '预警',
    4: '其他'
  }
  return types[type] || '未知'
}

// 获取通知类型样式
const getNotificationTypeClass = (type) => {
  const classes = {
    1: 'type-announcement',
    2: 'type-activity',
    3: 'type-warning',
    4: 'type-other'
  }
  return classes[type] || 'type-other'
}

onMounted(() => {
  // 检查登录状态
  if (!store.getters.getLoggedIn) {
    showToast('请先登录')
    router.push('/user/login')
    return
  }
  // 加载通知列表
  loadNotifications()
})
</script>

<template>
  <div class="notification-container">
    <!-- 顶部导航栏 -->
    <Navbar title="通知公告" :showHomeBtn="true" />

    
    <div class="content">
      <!-- 通知列表 -->
      <div class="notification-list">
        <div class="notification-item" v-for="notification in notifications" :key="notification.id">
          <div class="notification-header">
            <h3>{{ notification.title }}</h3>
            <span :class="['notification-type', getNotificationTypeClass(notification.type)]">{{ getNotificationType(notification.type) }}</span>
          </div>
          <p class="notification-content">{{ notification.content }}</p>
          <div class="notification-footer">
            <span class="publish-time">发布时间: {{ notification.publishTime }}</span>
            <span v-if="notification.expireTime" class="expire-time">过期时间: {{ notification.expireTime }}</span>
          </div>
        </div>
        <div v-if="notifications.length === 0" class="empty">
          暂无通知
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notification-container {
  min-height: 100vh;
  background-color: var(--background-light);
  padding-bottom: 20px;
  width: 100%;
  box-sizing: border-box;
}

/* 确保导航栏与内容区域宽度一致 */
.notification-container .navbar {
  max-width: 800px;
  margin: 0 auto;
}

.content {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}



.notification-list {
  padding: 0;
}

.notification-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(255, 122, 69, 0.1);
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.notification-header h3 {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
  font-family: var(--font-family);
}

.notification-type {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  font-family: var(--font-family);
}

.type-announcement {
  background-color: rgba(255, 122, 69, 0.1);
  color: var(--primary-color);
}

.type-activity {
  background-color: rgba(82, 196, 26, 0.1);
  color: var(--success-color);
}

.type-warning {
  background-color: rgba(250, 173, 20, 0.1);
  color: var(--warning-color);
}

.type-other {
  background-color: rgba(255, 217, 179, 0.3);
  color: var(--text-muted);
}

.notification-content {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
  line-height: 1.4;
  font-family: var(--font-family);
}

.notification-footer {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.publish-time,
.expire-time {
  font-size: 12px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.empty {
  text-align: center;
  padding: 40px 0;
  color: var(--text-muted);
  font-size: 14px;
  font-family: var(--font-family);
}
</style>