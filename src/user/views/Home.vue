<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getNoticeList } from '../../api/notice'
import { getCommunityInfo } from '../../api/user'
import Navbar from '../../components/Navbar.vue'

const store = useStore()
const router = useRouter()

// 退出登录
const handleLogout = () => {
  store.dispatch('logout')
  showToast('退出成功')
  router.push('/user/login')
}

// 社区信息
const communityInfo = ref({
  name: '阳光社区',
  address: '北京市朝阳区阳光大街1号',
  description: '现代化社区，环境优美，邻里友好',
  buildingName: '1号楼',
  householdInfo: '1单元1001室'
})

// 公告通知
const notifications = ref([])
// 是否显示所有公告
const showAllNotifications = ref(false)
// 加载公告列表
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
        publishTime: notice.createTime
      }))
    })
    .catch(error => {
      console.error('获取公告列表失败:', error)
      showToast('获取公告列表失败')
      notifications.value = []
    })
}
// 切换显示所有公告
const toggleShowAllNotifications = () => {
  showAllNotifications.value = !showAllNotifications.value
}
// 查看更多公告
const viewMoreNotifications = () => {
  router.push('/user/notification')
}

// 加载社区信息
const loadCommunityInfo = () => {
  const userId = store.getters.getUser.id
  if (!userId) {
    console.error('用户ID不存在')
    return
  }
  
  getCommunityInfo(userId)
    .then(response => {
      console.log('获取社区信息成功:', response)
      if (response.success) {
        communityInfo.value = response
      }
    })
    .catch(error => {
      console.error('获取社区信息失败:', error)
      showToast('获取社区信息失败')
    })
}

// 快捷功能
const quickActions = [
  {
    id: 1,
    name: '事件上报',
    icon: '📝',
    path: '/user/event'
  },
  {
    id: 2,
    name: '通知公告',
    icon: '📢',
    path: '/user/notification'
  },
  {
    id: 3,
    name: '个人中心',
    icon: '👤',
    path: '/user/profile'
  },
  {
    id: 4,
    name: '社区互动',
    icon: '🤝',
    path: '/user/interaction'
  }
]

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

// 跳转到对应页面
const navigateTo = (path) => {
  router.push(path)
}

onMounted(() => {
  console.log('Home.vue onMounted')
  console.log('Login status:', store.getters.getLoggedIn)
  console.log('User info:', store.getters.getUser)
  console.log('Community info:', communityInfo.value)
  console.log('Notifications:', notifications.value)
  console.log('Quick actions:', quickActions)
  
  // 检查登录状态
  if (!store.getters.getLoggedIn) {
    showToast('请先登录')
    router.push('/user/login')
    return
  }
  
  // 加载社区信息
  loadCommunityInfo()
  // 加载公告列表
  loadNotifications()
})
</script>

<template>
  <div class="home-container">
    <!-- 顶部导航栏 -->
    <Navbar title="智服暖万家系统平台" />
    
    <div class="content">
      <!-- 社区信息卡片 -->
      <div class="community-card">
        <h2>{{ communityInfo.name }}</h2>
        <p class="address">{{ communityInfo.address }}</p>
        <p class="description">{{ communityInfo.description }}</p>
        <div class="community-info">
          <div class="info-item">
            <span class="info-label">楼栋信息：</span>
            <span class="info-value">{{ communityInfo.buildingName }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">住户信息：</span>
            <span class="info-value">{{ communityInfo.householdInfo }}</span>
          </div>
        </div>
      </div>
      
      <!-- 快捷功能 -->
      <div class="quick-actions">
        <div class="action-item" v-for="action in quickActions" :key="action.id" @click="navigateTo(action.path)">
          <div class="action-icon">{{ action.icon }}</div>
          <div class="action-name">{{ action.name }}</div>
        </div>
      </div>
      
      <!-- 公告通知 -->
      <div class="notifications">
        <h3>公告通知</h3>
        <div class="notification-list">
          <div class="notification-item" v-for="notification in notifications.slice(0, showAllNotifications ? notifications.length : 3)" :key="notification.id">
            <div class="notification-header">
              <h4>{{ notification.title }}</h4>
              <span class="notification-type">{{ getNotificationType(notification.type) }}</span>
            </div>
            <p class="notification-content">{{ notification.content }}</p>
            <span class="notification-time">{{ notification.publishTime }}</span>
          </div>
          <div v-if="notifications.length > 3" class="notification-more">
            <button class="more-btn" @click="notifications.length > 3 ? (showAllNotifications ? viewMoreNotifications() : toggleShowAllNotifications()) : viewMoreNotifications()">
              {{ showAllNotifications ? '查看更多' : '显示全部' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  min-height: 100vh;
  background-color: var(--background-dark);
  padding-bottom: 20px;
  width: 100%;
  box-sizing: border-box;
}

/* 确保导航栏与内容区域宽度一致 */
.home-container .navbar {
  max-width: 800px;
  margin: 0 auto;
}

.content {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}

.community-card {
  background-color: var(--background-light);
  border-radius: 12px;
  padding: 16px;
  margin: 0 0 16px 0;
  box-shadow: var(--shadow-medium);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.community-card:hover {
  box-shadow: var(--shadow-heavy);
  transform: translateY(-2px);
}

.community-card h2 {
  font-size: 18px;
  margin-bottom: 8px;
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-weight: 600;
}

.address {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.description {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.community-info {
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.info-item {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
}

.info-label {
  font-size: 14px;
  color: var(--text-secondary);
  margin-right: 8px;
  width: 80px;
}

.info-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 0;
  margin-bottom: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: var(--background-light);
  border-radius: 12px;
  padding: 16px;
  box-shadow: var(--shadow-medium);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid var(--border-color);
}

.action-item:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-heavy);
  border-color: var(--primary-color);
}

.action-icon {
  font-size: 24px;
  margin-bottom: 8px;
  color: var(--primary-color);
}

.action-name {
  font-size: 12px;
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-weight: 500;
}

.notifications {
  background-color: var(--background-light);
  border-radius: 12px;
  padding: 16px;
  margin: 0;
  box-shadow: var(--shadow-medium);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.notifications:hover {
  box-shadow: var(--shadow-heavy);
  transform: translateY(-2px);
}

.notifications h3 {
  font-size: 16px;
  margin-bottom: 16px;
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-weight: 600;
}

.notification-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.notification-header h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.notification-type {
  font-size: 12px;
  color: var(--primary-color);
  background-color: #e3f2fd;
  padding: 2px 8px;
  border-radius: 16px;
  font-weight: 500;
}

.notification-content {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 8px;
  line-height: 1.4;
}

.notification-time {
  font-size: 12px;
  color: var(--text-secondary);
}

.notification-more {
  text-align: center;
  padding: 12px 0;
}

.more-btn {
  padding: 6px 16px;
  background-color: var(--primary-color);
  color: white;
  border: 1px solid var(--primary-color);
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.more-btn:hover {
  background-color: var(--primary-hover);
  border-color: var(--primary-hover);
  box-shadow: var(--shadow-medium);
  transform: translateY(-1px);
}
</style>